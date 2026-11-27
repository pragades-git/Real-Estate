import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  let filePath = path.join(distDir, reqPath);
  if (!fs.existsSync(filePath)) filePath = path.join(rootDir, 'public', reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200);
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(3456, async () => {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9228',
    'about:blank'
  ]);
  await new Promise((r) => setTimeout(r, 1200));
  const list = await (await fetch('http://127.0.0.1:9228/json/list')).json();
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

  for (const w of [360, 390, 430]) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: w,
      height: 840,
      deviceScaleFactor: 2,
      mobile: true
    });
    await send('Page.navigate', { url: 'http://127.0.0.1:3456/?scroll=1' });
    await new Promise((r) => setTimeout(r, 1500));

    await send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('#about');
        if (el) {
          el.classList.add('is-revealed');
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      `
    });
    await new Promise((r) => setTimeout(r, 1200));

    const check = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const c = document.querySelector('.about-container')?.getBoundingClientRect();
          const eyebrow = document.querySelector('.about-eyebrow')?.getBoundingClientRect();
          const heading = document.querySelector('.about-heading')?.getBoundingClientRect();
          const desc = document.querySelector('.about-description')?.getBoundingClientRect();
          const frame = document.querySelector('.about-image-frame')?.getBoundingClientRect();
          const img = document.querySelector('.about-image')?.getBoundingClientRect();
          const border = document.querySelector('.about-image-accent-border')?.getBoundingClientRect();

          if (!c || !frame || !img) {
            return { error: 'Elements not found', c: !!c, frame: !!frame, img: !!img };
          }

          return {
            viewportWidth: window.innerWidth,
            container: { left: Math.round(c.left), right: Math.round(c.right), width: Math.round(c.width) },
            eyebrowLeft: eyebrow ? Math.round(eyebrow.left) : null,
            headingLeft: heading ? Math.round(heading.left) : null,
            desc: desc ? { left: Math.round(desc.left), right: Math.round(desc.right), width: Math.round(desc.width) } : null,
            frame: { left: Math.round(frame.left), right: Math.round(frame.right), width: Math.round(frame.width) },
            img: { left: Math.round(img.left), right: Math.round(img.right), width: Math.round(img.width) },
            accentBorderRight: border ? Math.round(border.right) : null,
            gutterLeft: Math.round(c.left),
            gutterRight: Math.round(window.innerWidth - c.right)
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`=== Viewport ${w}px ===`, check.result?.value || check);
  }

  chrome.kill();
  server.close();
  process.exit(0);
});
