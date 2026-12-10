// Records the Certly demo from the live testnet pages, then writes subtitles.srt with scene timings.
const { chromium } = require('D:/hoc_lap_trinh/Trustfall/frontend/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2];
const BASE = 'https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2';
const ME = 'g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7';
const HASH = '199C8DD61D039AA7BE8D66B2CE3E58338C877818743C3C7B98EE2C2A6D888B6B'; // samples/certificate-5.pdf
const FAKE = '5900F07BE2945A9E938C5A3B4C2B8F58AAB03E6A3A33F39256924D37D2E53BBE'; // samples/certificate-5-tampered.pdf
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
  await page.locator('input[name="id"]').first().click(); await page.keyboard.type('5', { delay: 300 }); await wait(1200);
  await Promise.all([page.waitForURL(/check/), page.keyboard.press('Enter')]); await page.waitForLoadState('networkidle'); await zoom(); await wait(1500);
  scene('The answer comes first: valid, signed by Certly Demo Academy, not revoked.'); await wait(7000);
  // 4
  await pdf('certificate-5.pdf'); scene('This is the PDF the learner received. The issuer signed its SHA-256 fingerprint on-chain. The QR code opens this verify page.'); await wait(8000);
  await page.goto('about:blank'); await page.setContent(hashCard('certificate-5.pdf', HASH)); scene('Anyone can compute that fingerprint on their own computer. The file itself is never uploaded.'); await wait(7000);
  await go(BASE + ':cert/5'); await mark('PDF fingerprint'); await wait(2000);
  await page.locator('input[name="hash"]').scrollIntoViewIfNeeded(); await page.locator('input[name="hash"]').click(); await page.keyboard.type(HASH.toLowerCase(), { delay: 18 });
  await Promise.all([page.waitForURL(/verify/), page.keyboard.press('Enter')]); await page.waitForLoadState('networkidle'); await zoom();
  scene('Paste it into the certificate page. The PDF matches.'); await wait(6000);
  await pdf('certificate-5-tampered.pdf'); scene('Now someone edits the name in the PDF. It looks just as real.'); await wait(6000);
  await page.goto('about:blank'); await page.setContent(hashCard('certificate-5-tampered.pdf', FAKE)); await wait(3000);
  await go(BASE + ':cert/5'); await page.locator('input[name="hash"]').scrollIntoViewIfNeeded(); await page.locator('input[name="hash"]').click(); await page.keyboard.type(FAKE.toLowerCase(), { delay: 18 });
  await Promise.all([page.waitForURL(/verify/), page.keyboard.press('Enter')]); await page.waitForLoadState('networkidle'); await zoom();
  scene('But its fingerprint is different, and Certly says so: does not match.'); await wait(6000);
  // 5
  await go(BASE + ':cert/2'); scene('If an issuer makes a mistake, they revoke it. The certificate stays public, marked revoked, with the reason.'); await wait(8000);
  scene('Nobody can quietly delete history.'); await wait(4000);
  // 5b
  await go(BASE + ':holder/' + ME); scene('Learners get one link for all their certificates, ready for a CV. Accepted means the learner confirmed it with their own wallet.'); await wait(10000);
  // 6
  await page.goto('about:blank'); await page.setContent(term('WSL - gnokey', ['$ gnokey maketx call \\', '    -pkgpath "gno.land/r/' + ME + '/certly/v2" \\', '    -func "Issue" -args "Quy Tu" -args "' + ME + '" \\', '    -args "Gno Realm Development" -args "' + HASH.toLowerCase() + '" \\', '    -gas-fee 15000ugnot -gas-wanted 15000000 \\', '    -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 hackathon', '', '<span style="color:#6ccf6c">OK!</span>']));
  scene('Issuing is one signed transaction. Register once, then sign each certificate from your wallet.'); await wait(9000);
  await go(BASE); await scrollTo(520, 2500); await mark('Gno Realm Development'); scene('Every certificate in this table was issued that way, one at a time or as a batch.'); await wait(8000);
  // 7
  await go(BASE + ':guide'); scene('Issuers can also use these forms in gnoweb: register, issue, issue to a whole class of up to 50, revoke, and accept.'); await wait(2000); await scrollTo(2200, 8000); await wait(1000);
  // 8
  await page.goto('about:blank'); await page.setContent(term('WSL - read-only query, no wallet', ['$ gnokey query vm/qeval -data \\', `    'gno.land/r/${ME}/certly/v2.HasCert("${ME}", "${ME}", "Gno Realm Basics")'`, '', '<span style="color:#6ccf6c">data: (true bool)</span>']));
  scene('Other realms can use it too. HasCert answers in a single lookup, so a DAO or a course realm can gate features on a real certificate.'); await wait(12000);
  // 9
  await go(BASE + ':cert/5'); await mark('What this proves'); scene('And it says what it does not prove. The chain proves which wallet signed. Check that wallet on the issuer\'s own website.'); await wait(10000);
  // 10
  await page.goto('about:blank'); await page.setContent(card('Certly', 'Live on Gno.land testnet onyx-1<br>onyx.testnets.gno.land/r/g1arsnq04.../certly/v2<br>github.com/QuyTu9868/certly-gno<br>Open source, MIT')); scene('Certly. Live on Gno.land testnet. Code and tests on GitHub.'); await wait(7000);

  const end = (Date.now() - t0) / 1000;
  await ctx.close(); await browser.close();
  const fmt = (s) => { const ms = Math.round(s * 1000); const h = String(Math.floor(ms / 3600000)).padStart(2, '0'); const m = String(Math.floor(ms / 60000) % 60).padStart(2, '0'); const sec = String(Math.floor(ms / 1000) % 60).padStart(2, '0'); return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, '0')}`; };
  const srt = cues.map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(i + 1 < cues.length ? cues[i + 1].start : end)}\n${c.text}\n`).join('\n');
  fs.writeFileSync(path.join(OUT, 'subtitles.srt'), srt);
  const vid = fs.readdirSync(OUT).find(f => f.endsWith('.webm'));
  console.log('video', vid, 'duration', end.toFixed(1));
})();
