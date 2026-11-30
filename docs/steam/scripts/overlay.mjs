import puppeteer from '/home/user/Rat-Quest/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
for (const [file, text] of [['disclaimer.png', 'Captured from an early build. The final game may be different.']]) {
  await page.setContent(`<html><body style="margin:0;background:transparent;width:1920px;height:1080px;position:relative">
  <div style="position:absolute;right:28px;bottom:22px;font:600 21px 'Trebuchet MS',Arial,sans-serif;letter-spacing:0.4px;color:#fff;
  text-shadow:0 0 3px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.6)">${text}</div></body></html>`);
  await page.screenshot({ path: file, omitBackground: true });
}
await browser.close();
