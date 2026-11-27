import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';

  let filePath = path.join(distDir, reqPath);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(rootDir, 'public', reqPath);
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not found: ' + reqPath);
  }
});

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.callbacks.has(msg.id)) {
          const { resolve, reject } = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message));
          else resolve(msg.result);
        }
      };
    });
  }

  async send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.ws.close();
  }
}

server.listen(3355, async () => {
  console.log('Server started on http://127.0.0.1:3355');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9222',
    'about:blank'
  ]);

  // wait for chrome to start
  await new Promise((r) => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json/list');
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page');
    if (!pageTarget) throw new Error('No page target found');

    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('DOM.enable');

    const outDir = path.join(rootDir, 'test-screenshots');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    // 1. Desktop Test (1440x900)
    console.log('--- Testing Desktop Viewport (1440x900) ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    await client.send('Page.navigate', { url: 'http://127.0.0.1:3355/' });
    await new Promise((r) => setTimeout(r, 1200));

    // Scroll directly to statistics section
    await client.send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('#about');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      `
    });

    // Wait ~1.0s to capture mid-animation
    await new Promise((r) => setTimeout(r, 1000));
    const midScreenshot = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'cdp-desktop-stats-mid.png'), Buffer.from(midScreenshot.data, 'base64'));
    console.log('Saved: cdp-desktop-stats-mid.png');

    // Wait remaining ~1.8s for counter animation to fully settle (total > 2.5s)
    await new Promise((r) => setTimeout(r, 1800));
    const completeScreenshot = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'cdp-desktop-stats-complete.png'), Buffer.from(completeScreenshot.data, 'base64'));
    console.log('Saved: cdp-desktop-stats-complete.png');

    // Check counter values in DOM
    const evalRes = await client.send('Runtime.evaluate', {
      expression: `
        Array.from(document.querySelectorAll('.stat-number')).map(el => el.textContent.trim())
      `,
      returnByValue: true
    });
    console.log('Desktop Counter Final Values:', evalRes.result.value);

    // 2. Mobile Viewports: 430px, 390px, 360px
    const mobileViewports = [
      { name: '430', width: 430, height: 932 },
      { name: '390', width: 390, height: 844 },
      { name: '360', width: 360, height: 740 }
    ];

    for (const vp of mobileViewports) {
      console.log(`--- Testing Mobile Viewport (${vp.name}px) ---`);
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: true
      });

      await client.send('Page.navigate', { url: 'http://127.0.0.1:3355/' });
      await new Promise((r) => setTimeout(r, 1000));

      await client.send('Runtime.evaluate', {
        expression: `
          const el = document.querySelector('#about');
          if (el) el.scrollIntoView({ behavior: 'auto' });
        `
      });

      // Wait 2.5s for complete count
      await new Promise((r) => setTimeout(r, 2600));

      const screenshot = await client.send('Page.captureScreenshot', { format: 'png' });
      const imgPath = path.join(outDir, `cdp-mobile-${vp.name}-stats-complete.png`);
      fs.writeFileSync(imgPath, Buffer.from(screenshot.data, 'base64'));
      console.log(`Saved: cdp-mobile-${vp.name}-stats-complete.png`);
    }

    client.close();
  } catch (err) {
    console.error('CDP error:', err);
  } finally {
    chrome.kill();
    server.close();
    console.log('All tests completed.');
  }
});
