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

server.listen(3377, async () => {
  console.log('Portfolio test server on http://127.0.0.1:3377');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9224',
    'about:blank'
  ]);

  await new Promise((r) => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9224/json/list');
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page');
    if (!pageTarget) throw new Error('No page target found');

    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('DOM.enable');

    const outDir = path.join(rootDir, 'test-portfolio-screenshots');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    // 1. Mobile 390px Viewport (iPhone 12/13/14/15/16)
    console.log('--- Testing Mobile 390px ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    // Pass scroll param so brand reveal is bypassed directly to portfolio
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3377/?scroll=1' });
    await new Promise((r) => setTimeout(r, 800));

    // Scroll into portfolio section
    await client.send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('#properties');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      `
    });

    await new Promise((r) => setTimeout(r, 1200));

    let snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-390-portfolio.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-390-portfolio.png');

    // Scroll slightly down to capture the overlapping title and bronze ground
    await client.send('Runtime.evaluate', {
      expression: `
        window.scrollBy({ top: 350, behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 600));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-390-portfolio-overlap.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-390-portfolio-overlap.png');

    // 2. Mobile 360px Viewport (Compact)
    console.log('--- Testing Mobile 360px ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 360,
      height: 740,
      deviceScaleFactor: 2,
      mobile: true
    });
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3377/?scroll=1' });
    await new Promise((r) => setTimeout(r, 800));
    await client.send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('#properties');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 1200));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-360-portfolio.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-360-portfolio.png');

    // 2.5. Mobile 430px Viewport (iPhone Pro Max)
    console.log('--- Testing Mobile 430px ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 430,
      height: 932,
      deviceScaleFactor: 2,
      mobile: true
    });
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3377/?scroll=1' });
    await new Promise((r) => setTimeout(r, 800));
    await client.send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('#properties');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 1200));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-430-portfolio.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-430-portfolio.png');

    // Scroll down on 430px to capture overlap
    await client.send('Runtime.evaluate', {
      expression: `
        window.scrollBy({ top: 380, behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 600));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-430-portfolio-overlap.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-430-portfolio-overlap.png');

    // 3. Desktop 1440px Viewport
    console.log('--- Testing Desktop 1440px ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3377/?scroll=1' });
    await new Promise((r) => setTimeout(r, 800));
    await client.send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('#properties');
        if (el) el.scrollIntoView({ behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 1200));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'desktop-1440-portfolio.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: desktop-1440-portfolio.png');

    // Scroll down on desktop to capture the overlap and info panel
    await client.send('Runtime.evaluate', {
      expression: `
        window.scrollBy({ top: 480, behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 600));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'desktop-1440-portfolio-scrolled.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: desktop-1440-portfolio-scrolled.png');

    // Check overflow
    const overflowCheck = await client.send('Runtime.evaluate', {
      expression: `
        ({
          bodyScrollWidth: document.body.scrollWidth,
          windowInnerWidth: window.innerWidth,
          hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth
        })
      `,
      returnByValue: true
    });
    console.log('Overflow check:', overflowCheck.result.value);

    client.close();
  } catch (err) {
    console.error('CDP Portfolio Error:', err);
  } finally {
    chrome.kill();
    server.close();
    console.log('Portfolio capture finished.');
  }
});
