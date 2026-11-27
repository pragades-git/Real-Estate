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
    '--remote-debugging-port=9227',
    'about:blank'
  ]);
  await new Promise((r) => setTimeout(r, 1200));
  const list = await (await fetch('http://127.0.0.1:9227/json/list')).json();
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
    { name: '360', width: 360, height: 740 },
    { name: '390', width: 390, height: 844 },
    { name: '430', width: 430, height: 932 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1920', width: 1920, height: 1080 }
  ];

  for (const vp of viewports) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.width < 500 ? 2 : 1,
      mobile: vp.width < 500
    });
    await send('Page.navigate', { url: 'http://127.0.0.1:3399/?scroll=1' });
    await new Promise((r) => setTimeout(r, 800));

    // First: Verify section hierarchy and order
    const sectionCheck = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const main = document.querySelector('main#home');
          const children = Array.from(main.children).map(c => c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + (c.className ? '.' + c.className.split(' ')[0] : ''));
          const hasOverflow = document.documentElement.scrollWidth > window.innerWidth;
          return { sectionOrder: children, hasOverflow };
        })()
      `,
      returnByValue: true
    });
    console.log(`[Viewport ${vp.name}px] Section Order & Overflow:`, sectionCheck.result.value);

    // Capture & Measure About Us Section
    await send('Runtime.evaluate', {
      expression: `
        const about = document.querySelector('#about');
        if (about) {
          about.classList.add('is-revealed');
          about.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      `
    });
    await new Promise((r) => setTimeout(r, 1000));

    const aboutCheck = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const container = document.querySelector('.about-container')?.getBoundingClientRect();
          const content = document.querySelector('.about-content-column')?.getBoundingClientRect();
          const frame = document.querySelector('.about-image-frame')?.getBoundingClientRect();
          const img = document.querySelector('.about-image')?.getBoundingClientRect();

          const cLeft = Math.round(container.left);
          const cRight = Math.round(container.right);
          const iLeft = Math.round(frame.left);
          const iRight = Math.round(frame.right);
          const leftGutter = iLeft;
          const rightGutter = Math.round(window.innerWidth - iRight);

          return {
            viewportWidth: window.innerWidth,
            container: { left: cLeft, right: cRight, width: Math.round(container.width) },
            image: { left: iLeft, right: iRight, width: Math.round(frame.width) },
            gutters: { left: leftGutter, right: rightGutter },
            equalGutters: Math.abs(leftGutter - rightGutter) <= 1,
            alignedWithContainerLeft: iLeft === cLeft,
            alignedWithContainerRight: iRight === cRight
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`[Viewport ${vp.name}px] About Us Image Alignment:`, aboutCheck.result.value);

    const aboutSnap = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      path.join(rootDir, 'test-portfolio-screenshots', `about-${vp.name}.png`),
      Buffer.from(aboutSnap.data, 'base64')
    );

    // Scroll to and reveal Portfolio Section
    await send('Runtime.evaluate', {
      expression: `
        const sec = document.querySelector('.portfolio-editorial');
        if (sec) {
          sec.classList.add('is-revealed');
        }
        const frame = document.querySelector('.signature-image-frame');
        if (frame) {
          frame.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        window.scrollBy({ top: -30, behavior: 'auto' });
      `
    });
    await new Promise((r) => setTimeout(r, 1400));

    const check = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const frame = document.querySelector('.signature-image-frame');
          const block = document.querySelector('.signature-headline-block');
          const meta = document.querySelector('.info-meta-bar');
          const title = document.querySelector('.info-property-name');
          const desc = document.querySelector('.info-property-desc');
          const link = document.querySelector('.info-discovery-link');

          const fLeft = Math.round(frame.getBoundingClientRect().left);
          const mLeft = Math.round(meta.getBoundingClientRect().left);
          const titLeft = Math.round(title.getBoundingClientRect().left);
          const dLeft = Math.round(desc.getBoundingClientRect().left);
          const lLeft = Math.round(link.getBoundingClientRect().left);

          return {
            overlayTextExists: !!block,
            imageFrameFound: !!frame,
            imageLeft: fLeft,
            metadata: mLeft,
            propertyTitle: titLeft,
            description: dLeft,
            discoveryLink: lLeft,
            allMatchImageLeft: (
              mLeft === fLeft &&
              titLeft === fLeft &&
              dLeft === fLeft &&
              lLeft === fLeft
            )
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`[Viewport ${vp.name}px] Clean Portfolio Analysis:`, check.result.value);

    const snap = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      path.join(rootDir, 'test-portfolio-screenshots', `portfolio-${vp.name}.png`),
      Buffer.from(snap.data, 'base64')
    );

    // Scroll to and reveal Google Reviews Section
    await send('Runtime.evaluate', {
      expression: `
        const rev = document.querySelector('#reviews');
        if (rev) {
          rev.classList.add('is-revealed');
          rev.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      `
    });
    await new Promise((r) => setTimeout(r, 1000));

    const reviewsCheck = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const sec = document.querySelector('.google-reviews-section');
          const cards = Array.from(document.querySelectorAll('.review-card'));
          const wordmark = document.querySelector('.google-wordmark');
          const letters = Array.from(wordmark ? wordmark.children : []).map(l => ({
            letter: l.innerText,
            color: getComputedStyle(l).color
          }));
          const cardStyles = cards.map(c => ({
            bg: getComputedStyle(c).backgroundColor,
            isTransparent: getComputedStyle(c).backgroundColor === 'rgba(0, 0, 0, 0)' || getComputedStyle(c).backgroundColor === 'transparent',
            hasWhiteBg: getComputedStyle(c).backgroundColor.includes('255, 255, 255')
          }));

          return {
            sectionFound: !!sec,
            cardCount: cards.length,
            letters,
            allCardsTransparent: cardStyles.every(c => c.isTransparent && !c.hasWhiteBg),
            secBg: sec ? getComputedStyle(sec).backgroundColor : null
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`[Viewport ${vp.name}px] Google Reviews Analysis:`, reviewsCheck.result.value);

    const revSnap = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      path.join(rootDir, 'test-portfolio-screenshots', `reviews-${vp.name}.png`),
      Buffer.from(revSnap.data, 'base64')
    );
  }

  chrome.kill();
  server.close();
  process.exit(0);
});
