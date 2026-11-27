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
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9222',
    'about:blank'
  ]);

  await new Promise((r) => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json/list');
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page');
    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('DOM.enable');

    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    await client.send('Page.navigate', { url: 'http://127.0.0.1:3377/' });
    await new Promise((r) => setTimeout(r, 1500));

    await client.send('Runtime.evaluate', {
      expression: `
        document.querySelector('#about').scrollIntoView({ behavior: 'auto' });
      `
    });

    await new Promise((r) => setTimeout(r, 500));

    const info = await client.send('Runtime.evaluate', {
      expression: `
        (() => {
          const stats = document.querySelector('.stats-section');
          const curated = document.querySelector('.curated-preview');
          const hero = document.querySelector('.hero-section');
          
          function getStyles(el) {
            if (!el) return null;
            const cs = window.getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            return {
              tag: el.tagName,
              class: el.className,
              rect: { top: rect.top, bottom: rect.bottom, height: rect.height },
              bg: cs.backgroundColor,
              bgImage: cs.backgroundImage,
              boxShadow: cs.boxShadow,
              filter: cs.filter,
              opacity: cs.opacity,
              zIndex: cs.zIndex,
              position: cs.position
            };
          }

          // Check all elements in document that have box-shadow or gradient or fixed/absolute
          const suspicious = [];
          document.querySelectorAll('*').forEach(el => {
            const cs = window.getComputedStyle(el);
            if (cs.boxShadow && cs.boxShadow !== 'none') {
              suspicious.push({ el: el.className || el.tagName, boxShadow: cs.boxShadow });
            }
            if (cs.backgroundImage && cs.backgroundImage !== 'none') {
              suspicious.push({ el: el.className || el.tagName, bgImage: cs.backgroundImage });
            }
          });

          return {
            stats: getStyles(stats),
            curated: getStyles(curated),
            hero: getStyles(hero),
            suspicious,
            scrollY: window.scrollY
          };
        })()
      `,
      returnByValue: true
    });

    console.log('DOM Inspection Result:', JSON.stringify(info.result.value, null, 2));

    client.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
    server.close();
  }
});
