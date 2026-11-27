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

server.listen(3366, async () => {
  console.log('Test server started on http://127.0.0.1:3366');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9223',
    'about:blank'
  ]);

  await new Promise((r) => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9223/json/list');
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page');
    if (!pageTarget) throw new Error('No page target found');

    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('DOM.enable');

    const outDir = path.join(rootDir, 'test-reveal-screenshots');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    // 1. Mobile Reveal Sequence (390x844)
    console.log('--- Capturing Mobile Brand Reveal Sequence (390x844) ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    // Capture Stage 3/4 during reveal (~1.1s)
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3366/' });
    await new Promise((r) => setTimeout(r, 1100));
    let snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-reveal-mid.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-reveal-mid.png');

    // Wait until full completion (> 2.3s)
    await new Promise((r) => setTimeout(r, 1400));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-reveal-complete.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-reveal-complete.png');

    // 2. Desktop Reveal Sequence (1440x900)
    console.log('--- Capturing Desktop Brand Reveal Sequence (1440x900) ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    // Navigate fresh and capture at ~1.1s
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3366/' });
    await new Promise((r) => setTimeout(r, 1100));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'desktop-reveal-mid.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: desktop-reveal-mid.png');

    // Wait until completion (> 2.3s)
    await new Promise((r) => setTimeout(r, 1400));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'desktop-reveal-complete.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: desktop-reveal-complete.png');

    // 3. Compact Mobile (360x740)
    console.log('--- Capturing 360px Mobile Reveal ---');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 360,
      height: 740,
      deviceScaleFactor: 2,
      mobile: true
    });
    await client.send('Page.navigate', { url: 'http://127.0.0.1:3366/' });
    await new Promise((r) => setTimeout(r, 1150));
    snap = await client.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-360-reveal.png'), Buffer.from(snap.data, 'base64'));
    console.log('Saved: mobile-360-reveal.png');

    client.close();
  } catch (err) {
    console.error('CDP Error:', err);
  } finally {
    chrome.kill();
    server.close();
    console.log('All brand reveal tests finished.');
  }
});
