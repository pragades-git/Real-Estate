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
    '--remote-debugging-port=9234',
    'about:blank'
  ]);
  await new Promise((r) => setTimeout(r, 1200));
  const list = await (await fetch('http://127.0.0.1:9234/json/list')).json();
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
    { name: '360', width: 360, height: 740 }
  ];

  for (const vp of viewports) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.width < 600 ? 2 : 1,
      mobile: vp.width < 600
    });
    await send('Page.navigate', { url: 'http://127.0.0.1:3399/?scroll=1' });

    // Wait for Reviews section to mount
    for (let i = 0; i < 30; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `!!document.querySelector('.google-reviews-section')`,
        returnByValue: true
      });
      if (check.result.value) break;
      await new Promise(r => setTimeout(r, 100));
    }

    // Scroll into view & hide fixed nav
    await send('Runtime.evaluate', {
      expression: `
        const header = document.querySelector('.estate-header');
        if (header) header.style.display = 'none';
        const brandReveal = document.querySelector('.brand-reveal-overlay');
        if (brandReveal) brandReveal.remove();
        const reviews = document.querySelector('.google-reviews-section');
        if (reviews) {
          reviews.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      `
    });

    await new Promise((r) => setTimeout(r, 800));

    // Measure colors and overflow
    const metrics = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const section = document.querySelector('.google-reviews-section');
          const heading = document.querySelector('.reviews-heading');
          const author = document.querySelector('.review-author-name');
          const text = document.querySelector('.review-text');
          const star = document.querySelector('.gold-star');
          const card = document.querySelector('.review-card');
          const overflow = document.documentElement.scrollWidth > window.innerWidth;
          return {
            sectionBg: section ? window.getComputedStyle(section).backgroundColor : null,
            headingColor: heading ? window.getComputedStyle(heading).color : null,
            authorColor: author ? window.getComputedStyle(author).color : null,
            textColor: text ? window.getComputedStyle(text).color : null,
            starColor: star ? window.getComputedStyle(star).color : null,
            cardBg: card ? window.getComputedStyle(card).backgroundColor : null,
            cardBorder: card ? window.getComputedStyle(card).borderTopWidth : null,
            overflow
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`[Viewport ${vp.name}px metrics]:`, metrics.result.value);

    // Capture screenshot of Reviews section including the transition to footer
    const evalRes = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const el = document.querySelector('.google-reviews-section');
          if (!el) return null;
          const r = el.getBoundingClientRect();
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
    const screenshot = await send('Page.captureScreenshot', {
      format: 'png',
      clip: bounds ? { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height, scale: 1 } : undefined,
      captureBeyondViewport: true
    });

    const outPath = path.join(rootDir, `screenshot-reviews-walnut-${vp.name}.png`);
    fs.writeFileSync(outPath, Buffer.from(screenshot.data, 'base64'));
    console.log(`Saved screenshot: ${outPath}`);
  }

  // Also capture a screenshot showing the transition between walnut reviews and dark charcoal footer
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  const transitionBounds = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const reviews = document.querySelector('.google-reviews-section');
        const footer = document.querySelector('.maison-footer');
        if (!reviews || !footer) return null;
        const rRect = reviews.getBoundingClientRect();
        const fRect = footer.getBoundingClientRect();
        return {
          x: 0,
          y: rRect.y + window.scrollY + rRect.height - 200,
          width: 1440,
          height: 400
        };
      })()
    `,
    returnByValue: true
  });
  if (transitionBounds.result.value) {
    const tShot = await send('Page.captureScreenshot', {
      format: 'png',
      clip: transitionBounds.result.value,
      captureBeyondViewport: true
    });
    fs.writeFileSync(path.join(rootDir, 'screenshot-reviews-footer-transition.png'), Buffer.from(tShot.data, 'base64'));
    console.log('Saved transition screenshot: screenshot-reviews-footer-transition.png');
  }

  ws.close();
  chrome.kill();
  server.close();
  process.exit(0);
});
