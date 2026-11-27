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
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  let filePath = path.join(distDir, reqPath);
  if (!fs.existsSync(filePath)) filePath = path.join(rootDir, 'public', reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(3388, async () => {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9225',
    'about:blank'
  ]);
  await new Promise((r) => setTimeout(r, 1200));
  const list = await (await fetch('http://127.0.0.1:9225/json/list')).json();
  const ws = new WebSocket(list[0].webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 1;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const curId = id++;
      const handler = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === curId) {
          ws.removeEventListener('message', handler);
          resolve(msg.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: curId, method, params }));
    });

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:3388/?scroll=1' });
  await new Promise((r) => setTimeout(r, 1500));

  const info = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const title = document.querySelector('.signature-overlap-title');
        const top = document.querySelector('.overlap-word-top');
        const bottom = document.querySelector('.overlap-word-bottom');
        const frame = document.querySelector('.signature-image-frame');
        return {
          titleRect: title ? title.getBoundingClientRect() : null,
          topRect: top ? top.getBoundingClientRect() : null,
          bottomRect: bottom ? bottom.getBoundingClientRect() : null,
          frameRect: frame ? frame.getBoundingClientRect() : null,
          gap: bottom && top ? (bottom.getBoundingClientRect().top - top.getBoundingClientRect().bottom) : null,
          topStyles: top ? {
            fontSize: window.getComputedStyle(top).fontSize,
            lineHeight: window.getComputedStyle(top).lineHeight,
            transform: window.getComputedStyle(top).transform,
          } : null,
          bottomStyles: bottom ? {
            fontSize: window.getComputedStyle(bottom).fontSize,
            lineHeight: window.getComputedStyle(bottom).lineHeight,
            transform: window.getComputedStyle(bottom).transform,
          } : null
        };
      })()
    `,
    returnByValue: true
  });
  console.log('DOM metrics:', JSON.stringify(info.result.value, null, 2));
  chrome.kill();
  server.close();
  process.exit(0);
});
