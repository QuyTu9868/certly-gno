// Makes a sample certificate PDF that an issuer would send to a learner.
// Usage: node samples/make_certificate.js <out.pdf> <ref> "<recipient>" "<course>" "<date>"
const { chromium } = require('D:/hoc_lap_trinh/Trustfall/frontend/node_modules/playwright');
const QRCode = require('D:/hoc_lap_trinh/Arcpay/frontend/node_modules/qrcode');

const [out, ref, recipient, course, date] = process.argv.slice(2);
const REALM = 'onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3';
const ISSUER = 'g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7';
const WEBSITE = 'https://github.com/QuyTu9868/certly-gno';
const LINK = `${REALM}:ref/${ISSUER}/${ref}`; // known before issuing, so it can be printed before hashing
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

(async () => {
const qr = await QRCode.toDataURL('https://' + LINK, { margin: 0, width: 400, color: { dark: '#1d2a24', light: '#f6f3ea' } });
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: A4 landscape; margin: 0; }
body { margin: 0; font-family: Georgia, 'Times New Roman', serif; color: #1d2a24; }
.sheet { box-sizing: border-box; width: 297mm; height: 210mm; padding: 14mm; background: #f6f3ea; }
.frame { box-sizing: border-box; height: 100%; border: 1.5mm solid #1f5c46; outline: 0.4mm solid #1f5c46; outline-offset: -3.5mm; padding: 16mm 22mm; display: flex; flex-direction: column; }
.issuer { font: 600 13pt 'Segoe UI', Arial, sans-serif; letter-spacing: 0.08em; color: #1f5c46; }
h1 { font-weight: 400; font-size: 40pt; margin: 10mm 0 2mm; }
.lead { font-size: 14pt; color: #4b5a53; }
.name { font-size: 34pt; margin: 6mm 0 2mm; border-bottom: 0.4mm solid #b9b2a0; padding-bottom: 3mm; display: inline-block; min-width: 140mm; }
.course { font-size: 20pt; margin-top: 4mm; }
.foot { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; font: 9.5pt 'Segoe UI', Arial, sans-serif; color: #4b5a53; line-height: 1.6; }
.foot b { color: #1d2a24; }
.foot { font-size: 8.5pt; gap: 8mm; }
.mono { font-family: Consolas, monospace; font-size: 8.5pt; }
.course small { display: block; font: 11pt 'Segoe UI', Arial, sans-serif; color: #4b5a53; margin-top: 2mm; }
.sign { margin-top: 8mm; width: 70mm; border-top: 0.3mm solid #1d2a24; padding-top: 1.5mm; font: 10pt 'Segoe UI', Arial, sans-serif; }
.qr { text-align: center; font: 8pt 'Segoe UI', Arial, sans-serif; color: #4b5a53; }
.qr img { width: 32mm; height: 32mm; display: block; margin-bottom: 1mm; }
.sample { position: absolute; top: 20mm; right: 26mm; font: 700 11pt 'Segoe UI', Arial, sans-serif; color: #b4463c; border: 0.5mm solid #b4463c; padding: 1mm 3mm; letter-spacing: 0.1em; }
.frame { position: relative; }
.id { white-space: nowrap; font: 600 15pt 'Segoe UI', Arial, sans-serif; color: #1f5c46; text-align: right; }
</style></head><body><div class="sheet"><div class="frame">
<div class="issuer">CERTLY DEMO ACADEMY</div><div class="sample">SAMPLE</div>
<h1>Certificate of Completion</h1>
<div class="lead">This certifies that</div>
<div class="name">${esc(recipient)}</div>
<div class="lead">has completed the course</div>
<div class="course">${esc(course)}<small>12 hours, final project passed</small></div>
<div class="sign">A. Nguyen, Program Director<br><span style="color:#4b5a53">Certly Demo Academy</span></div>
<div class="foot">
  <div style="width:158mm;word-break:break-all">
    <b>Issued</b> ${esc(date)}<br>
    <b>Issuer wallet</b> <span class="mono">${ISSUER}</span><br>
    <b>Issuer website</b> ${WEBSITE}<br>
    <b>Verify</b> ${esc(LINK)}<br>
    Signed on Gno.land. Compare this file's SHA-256 with the fingerprint on the verify page.
  </div>
  <div class="qr"><img src="${qr}">Scan to verify</div>
  <div class="id"><div style="font-size:9.5pt;font-weight:400;color:#4b5a53">Reference</div>${esc(ref)}</div>
</div>
</div></div></body></html>`;

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html);
  await page.pdf({ path: out, width: '297mm', height: '210mm', printBackground: true });
  await browser.close();
  console.log('wrote', out);
})();
