// node still.mjs out.png W H "hash" [waitms]
import puppeteer from '/home/user/Rat-Quest/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const [out, W, H, hash, wait] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: Number(W), height: Number(H), deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto(`http://localhost:5198/#${hash}&nostory&nosound`);
await new Promise((r) => setTimeout(r, Number(wait ?? 9000)));
await page.addStyleTag({ content: 'body *{visibility:hidden !important} canvas{visibility:visible !important}' });
await new Promise((r) => setTimeout(r, 600));
await page.screenshot({ path: out });
await browser.close();
