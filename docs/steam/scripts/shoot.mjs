// node shoot.mjs <out> <frames> "<hash>" [skip] [keys]   env W,H (default 1920x1080), HUD=1 keeps the HUD, EVERY=n saves every n-th
// keys: "frame:down:KeyL;frame:up:KeyL;frame:tap:KeyJ;frame:eval:js"
import puppeteer from '/home/user/Rat-Quest/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';
const [out, frames, hash, skipArg, keysArg] = process.argv.slice(2);
const W = Number(process.env.W ?? 1920), H = Number(process.env.H ?? 1080), every = Number(process.env.EVERY ?? 1);
const skip = Number(skipArg ?? 20);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const keys = {};
for (const k of (keysArg ?? '').split(';').filter(Boolean)) { const [f, act, ...rest] = k.split(':'); (keys[f] ??= []).push([act, rest.join(':')]); }
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto(`http://localhost:5198/#${hash}&film=${process.env.FILM ?? 2}&nostory&nosound`);
const t0 = Date.now();
let hid = false, n = 0;
for (let i = -skip; i < Number(frames); i++) {
  await page.waitForFunction(() => window.__filmReady === true, { timeout: 180000, polling: 30 });
  if (!hid && !process.env.HUD) { await page.addStyleTag({ content: 'body *{visibility:hidden !important} canvas{visibility:visible !important}' }); hid = true; }
  for (const [act, arg] of keys[String(i)] ?? []) {
    if (act === 'down') await page.keyboard.down(arg);
    else if (act === 'up') await page.keyboard.up(arg);
    else if (act === 'tap') { await page.keyboard.down(arg); await page.evaluate(() => window.__filmGo()); await page.waitForFunction(() => window.__filmReady === true, { timeout: 180000, polling: 30 }); await page.keyboard.up(arg); }
    else if (act === 'eval') await page.evaluate(arg);
  }
  if (i >= 0 && i % every === 0) await page.screenshot({ path: `${out}/f-${String(n++).padStart(4, '0')}.png` });
  await page.evaluate(() => window.__filmGo());
}
console.log(out, 'done', n, 'in', Math.round((Date.now() - t0) / 1000), 's');
await browser.close();
