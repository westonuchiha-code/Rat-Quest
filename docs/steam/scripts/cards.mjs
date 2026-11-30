import puppeteer from '/home/user/Rat-Quest/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const css = `body{margin:0;background:transparent;font-weight:900;font-family:Impact,'Arial Black','Trebuchet MS',sans-serif}
.gold span,.gold{background:linear-gradient(#fff6b0 0%,#ffc233 42%,#ee6a12 62%,#b8340a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap{filter:drop-shadow(0 0.012em 0 #3a1000) drop-shadow(0 0.03em 0 #3a1000) drop-shadow(0 0.055em 0 #1a0600) drop-shadow(0 0.1em 0.04em #000c) drop-shadow(0.018em 0 0 #1a0600) drop-shadow(-0.018em 0 0 #1a0600) drop-shadow(0 -0.018em 0 #1a0600)}
.tag{font-weight:700;letter-spacing:0.46em;color:#e7e0bd;text-shadow:0 0.08em 0 #000,0 0 0.4em #000;white-space:nowrap;font-family:Impact,'Arial Black','Trebuchet MS',sans-serif}
.rule{height:6px;border-radius:6px;background:linear-gradient(90deg,#ee6a1200,#ffd24a 30%,#ffd24a 70%,#ee6a1200)}`;
const logoHtml = (px) => `<div style="display:inline-flex;flex-direction:column;align-items:center;padding:${px*0.25}px ${px*0.3}px">
 <div class="wrap" style="font-size:${px}px;line-height:1;letter-spacing:0.02em;white-space:nowrap"><div class="gold">RATQUEST</div></div>
 <div class="tag" style="font-size:${px*0.2}px;margin-top:${px*0.2}px;padding-left:0.46em">THE KINGDOM BELOW</div></div>`;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
async function shoot(file, w, h, body, crop = false) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.setContent(`<html><head><style>${css}</style></head><body style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;flex-direction:column">${body}</body></html>`);
  if (crop) { const el = await page.$('body > div'); await el.screenshot({ path: file, omitBackground: true }); }
  else await page.screenshot({ path: file, omitBackground: true });
}
await shoot('cards/logo-big.png', 2600, 900, logoHtml(360), true);
const card = (lines, sub = '') => `<div class="wrap" style="font-size:118px;line-height:1.08;text-align:center;letter-spacing:0.04em">${lines.map((l) => `<div class="gold">${l}</div>`).join('')}</div>${sub ? `<div class="tag" style="font-size:34px;margin-top:26px;padding-left:0.46em">${sub}</div>` : ''}`;
await shoot('cards/c-sword.png', 1920, 1080, card(['HALF A SWORD.', 'NO SHIELD.']));
await shoot('cards/c-lock.png', 1920, 1080, card(['LOCK ON.', 'GUARD. STRIKE.']));
await shoot('cards/c-dream.png', 1920, 1080, card(['RIDE THE DREAM.']));
await shoot('cards/c-face.png', 1920, 1080, card(['FACE WHAT', 'LIVES BELOW.']));
await shoot('cards/c-end.png', 1920, 1080, `${logoHtml(250)}<div class="rule" style="width:760px;margin:22px 0 30px"></div><div class="tag" style="font-size:46px;padding-left:0.3em;letter-spacing:0.3em;color:#fff2a8">WISHLIST NOW ON STEAM</div>`);
await browser.close();
