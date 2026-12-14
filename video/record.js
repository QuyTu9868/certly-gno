// Records the Certly demo from the live testnet pages, then writes subtitles.srt with scene timings.
const { chromium } = require('D:/hoc_lap_trinh/Trustfall/frontend/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const [OUT, LEARNER, SUNSET] = process.argv.slice(2); // output folder, learner wallet, second school wallet
const HOST = process.env.CERTLY_HOST || 'https://onyx.testnets.gno.land'; // set to http://127.0.0.1:8888 to record from gnodev
const LOCAL = HOST.includes('127.0.0.1'); // a local recording must not claim to be the testnet
const BASE = HOST + '/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3';
const ME = 'g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7';
const HASH = 'FD02540E72D57CCF405E0AB281E80469A1F24AAB527C5D5E01D3F3C36649D06A'; // samples/grb-2026-001.pdf
const FAKE = 'A7CF2DBB1649AC2DC4A894F7B4BA4AFCE8AAE3E8495463D1CA719B1BC9F86681'; // samples/grb-2026-001-tampered.pdf
const DOOR = HOST + '/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/door/v1';
const SAMPLES = path.join(__dirname, '..', 'samples');

const card = (big, small = '') => `<html><body style="margin:0;background:#0f1115;color:#f2f2f2;font-family:Segoe UI,Arial;display:flex;flex-direction:column;justify-content:center;align-items:center;height:100vh;text-align:center">
<div style="font-size:64px;font-weight:600;max-width:1500px;line-height:1.2">${big}</div><div style="font-size:30px;color:#9aa4b2;margin-top:36px;line-height:1.6">${small}</div></body></html>`;

const term = (title, lines) => `<html><body style="margin:0;background:#1e1e1e;color:#d4d4d4;font-family:Consolas,monospace;font-size:28px;padding:70px;box-sizing:border-box;height:100vh">
<div style="color:#8a8a8a;font-size:22px;margin-bottom:30px">${title}</div>${lines.map(l => `<div style="white-space:pre-wrap;word-break:break-all;margin:6px 0">${l}</div>`).join('')}</body></html>`;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-2400,0'] }); // real Chrome, for its PDF viewer
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: OUT, size: { width: 1920, height: 1080 } } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const cues = [];
  const scene = (text) => cues.push({ start: (Date.now() - t0) / 1000, text });
  const wait = (ms) => page.waitForTimeout(ms);
  const zoom = () => page.evaluate(() => { document.body.style.zoom = '1.25'; });
  const scrollTo = (y, ms) => page.evaluate(([y, ms]) => new Promise(r => { const s = window.scrollY, t = performance.now(); const f = n => { const p = Math.min(1, (n - t) / ms); window.scrollTo(0, s + (y - s) * (1 - Math.pow(1 - p, 3))); p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [y, ms]);
  const pdf = async (file) => { await page.goto('file:///' + path.join(SAMPLES, file).replace(/\\/g, '/')); await wait(2500); };
  const hashCard = (file, h) => term('Windows PowerShell', ['PS C:\\certly\\samples> (Get-FileHash .\\' + file + ').Hash', '', '<span style="color:#e8a317">' + h + '</span>']);
  const go = async (url) => { await page.goto(url, { waitUntil: 'networkidle' }); await zoom(); };
  const mark = (re) => page.evaluate((re) => { const el = [...document.querySelectorAll('tr,blockquote,.gno-alert,div')].reverse().find(e => new RegExp(re).test(e.textContent) && e.offsetHeight < 400); if (el) { el.style.outline = '4px solid #e8a317'; el.style.outlineOffset = '4px'; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, re);

  // 1
  await page.goto('about:blank'); await page.setContent(card('A certificate PDF takes two minutes to fake.')); scene('A certificate PDF takes two minutes to fake. Checking a real one usually takes an email and a few days.'); await wait(8000);
  // 2
  await go(BASE); scene("Certly puts certificates on Gno.land. Each one is signed by the issuer's wallet, and anyone can check it from a link."); await wait(4000); await scrollTo(500, 4000); await wait(2000);
  // 3
  await scrollTo(0, 1200); scene('An employer gets a certificate ID. They type it in. No wallet, no account.'); await wait(1500);
  await page.locator('input[name="id"]').first().click(); await page.keyboard.type('1', { delay: 300 }); await wait(1200);
  await Promise.all([page.waitForURL(/check/), page.keyboard.press('Enter')]); await page.waitForLoadState('networkidle'); await zoom(); await wait(1500);
  scene('The answer comes first: valid, not revoked. Certly also says what it did not check: who owns the signing wallet.'); await wait(7000);
  // 4
  await pdf('grb-2026-001.pdf'); scene('This is the PDF the learner received. The issuer signed its SHA-256 fingerprint on-chain. The QR code opens its page.'); await wait(8000);
  await page.goto('about:blank'); await page.setContent(hashCard('grb-2026-001.pdf', HASH)); scene('Anyone can compute that fingerprint on their own computer. The file itself is never uploaded.'); await wait(7000);
  await go(BASE + ':ref/' + ME + '/grb-2026-001'); await mark('PDF fingerprint'); await wait(2000);
  await page.locator('input[name="hash"]').scrollIntoViewIfNeeded(); await page.locator('input[name="hash"]').click(); await page.keyboard.type(HASH.toLowerCase(), { delay: 18 });
  await Promise.all([page.waitForURL(/verify/), page.keyboard.press('Enter')]); await page.waitForLoadState('networkidle'); await zoom();
  scene('Paste it into the certificate page. The PDF matches.'); await wait(6000);
  await pdf('grb-2026-001-tampered.pdf'); scene('Now someone edits the name in the PDF. It looks just as real.'); await wait(6000);
  await page.goto('about:blank'); await page.setContent(hashCard('grb-2026-001-tampered.pdf', FAKE)); await wait(3000);
  await go(BASE + ':ref/' + ME + '/grb-2026-001'); await page.locator('input[name="hash"]').scrollIntoViewIfNeeded(); await page.locator('input[name="hash"]').click(); await page.keyboard.type(FAKE.toLowerCase(), { delay: 18 });
  await Promise.all([page.waitForURL(/verify/), page.keyboard.press('Enter')]); await page.waitForLoadState('networkidle'); await zoom();
  scene('But its fingerprint is different, and Certly says so: does not match.'); await wait(6000);
  // 5
  await go(BASE + ':ref/' + ME + '/ws-01'); scene('If an issuer makes a mistake, they revoke it. The certificate stays public, marked revoked, with the reason.'); await wait(8000);
  scene('Nobody can quietly delete history.'); await wait(4000);
  // 5b
  await go(BASE + ':holder/' + LEARNER); scene('Learners get one link for all their certificates, ready for a CV. Accepted means the learner confirmed it with their own wallet.'); await wait(10000);
  // 6
  await go(BASE + ':guide'); scene('Issuers do everything from forms in gnoweb, for one person or a whole class of up to 50.'); await wait(2000); await scrollTo(2200, 6500); await wait(500);
  // 7 accreditation
  await go(BASE + ':ref/' + ME + '/grb-2026-001'); await mark('Issuer accreditation'); scene('The certificate is real. But is the school any good? An accreditor can stand behind a school, and the page shows who it is.'); await wait(9500);
  // 8 the door, two schools
  await page.goto('about:blank'); await page.setContent(term('door/door.gno - another realm', ['func IsOpen(holder, school address) bool {', '    return certly.HasCertUnder(holder, school, Accreditor, Title)', '}']));
  scene('This second realm is a door. It has no list of schools. It trusts one accreditor, and asks Certly the rest.'); await wait(8500);
  await go(DOOR + ':check?holder=' + LEARNER + '&school=' + ME); await mark('This wallet can enter'); scene('A learner from an accredited school. The door is open.'); await wait(5500);
  await go(DOOR + ':check?holder=' + LEARNER + '&school=' + SUNSET); await mark('accreditation was withdrawn'); scene('Same learner, same course, another school. Its accreditation was withdrawn, so the door is closed.'); await wait(7500);
  await go(BASE + ':ref/' + SUNSET + '/sun-2025-014'); await mark('Accreditation withdrawn'); scene('The learner keeps the certificate. It is still valid, with a clear warning about the school.'); await wait(8000);
  // 10
  await page.goto('about:blank'); await page.setContent(card('Certly', (LOCAL ? 'Recorded on a local Gno.land chain (gnodev) with demo data' : 'Live on Gno.land testnet onyx-1<br>onyx.testnets.gno.land/r/g1arsnq04.../certly/v3') + '<br>github.com/QuyTu9868/certly-gno<br>Open source, MIT')); scene(LOCAL ? 'Certly. This demo ran on a local Gno chain. Code and tests are on GitHub.' : 'Certly. Live on Gno.land testnet. Code and tests on GitHub.'); await wait(7000);

  const end = (Date.now() - t0) / 1000;
  await ctx.close(); await browser.close();
  const fmt = (s) => { const ms = Math.round(s * 1000); const h = String(Math.floor(ms / 3600000)).padStart(2, '0'); const m = String(Math.floor(ms / 60000) % 60).padStart(2, '0'); const sec = String(Math.floor(ms / 1000) % 60).padStart(2, '0'); return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, '0')}`; };
  const srt = cues.map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(i + 1 < cues.length ? cues[i + 1].start : end)}\n${c.text}\n`).join('\n');
  fs.writeFileSync(path.join(OUT, 'subtitles.srt'), srt);
  const vid = fs.readdirSync(OUT).find(f => f.endsWith('.webm'));
  console.log('video', vid, 'duration', end.toFixed(1));
})();
