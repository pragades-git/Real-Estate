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

server.listen(3399, async () => {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9230',
    'about:blank'
  ]);
  await new Promise((r) => setTimeout(r, 1200));
  const list = await (await fetch('http://127.0.0.1:9230/json/list')).json();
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

  const viewports = [
    { name: '1440', width: 1440, height: 900 },
    { name: '1024', width: 1024, height: 800 },
    { name: '768', width: 768, height: 1024 },
    { name: '390', width: 390, height: 844 },
    { name: '360', width: 360, height: 740 },
  ];

  for (const vp of viewports) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.width < 600 ? 2 : 1,
      mobile: vp.width < 600
    });
    await send('Page.navigate', { url: 'http://127.0.0.1:3399/?scroll=1' });

    // Wait for footer to mount
    let hasFooter = false;
    for (let i = 0; i < 30; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `!!document.querySelector('.maison-footer')`,
        returnByValue: true
      });
      if (check.result.value) {
        hasFooter = true;
        break;
      }
      await new Promise(r => setTimeout(r, 100));
    }

    // Scroll to footer and hide fixed nav
    await send('Runtime.evaluate', {
      expression: `
        const header = document.querySelector('.estate-header');
        if (header) header.style.display = 'none';
        const brandReveal = document.querySelector('.brand-reveal-overlay');
        if (brandReveal) brandReveal.remove();
        const footer = document.querySelector('.maison-footer');
        if (footer) {
          footer.scrollIntoView({ behavior: 'instant', block: 'end' });
        }
      `
    });
    await new Promise((r) => setTimeout(r, 300));

    // Get metrics & check overflow
    const res = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const footer = document.querySelector('.maison-footer');
          const grid = document.querySelector('.maison-footer-grid');
          const bodyOverflow = document.documentElement.scrollWidth > window.innerWidth;
          const cols = grid ? window.getComputedStyle(grid).getPropertyValue('grid-template-columns') : '';
          return {
            hasFooter: !!footer,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            bodyOverflow,
            gridColumns: cols
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`[Viewport ${vp.name}px]:`, res.result.value);

    // Capture screenshot of footer
    const evalRes = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const footer = document.querySelector('.maison-footer');
          if (!footer) return null;
          const r = footer.getBoundingClientRect();
          return {
            x: r.x + window.scrollX,
            y: r.y + window.scrollY,
            width: r.width,
            height: r.height
          };
        })()
      `,
      returnByValue: true
    });

    const bounds = evalRes.result.value;
    let clip = null;
    if (bounds) {
      clip = {
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        scale: 1
      };
    }

    const screenshot = await send('Page.captureScreenshot', {
      format: 'png',
      clip: clip || undefined,
      captureBeyondViewport: true
    });

    const outPath = path.join(rootDir, `screenshot-footer-${vp.name}.png`);
    fs.writeFileSync(outPath, Buffer.from(screenshot.data, 'base64'));
    console.log(`Saved screenshot: ${outPath}`);
  }

  ws.close();
  chrome.kill();
  server.close();
  process.exit(0);
});
