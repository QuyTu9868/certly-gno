# Verify a certificate PDF with Certly

A Certly certificate can carry the SHA-256 fingerprint of the PDF the issuer sent. Anyone holding the PDF can check that it is the exact file the issuer signed. The PDF itself is never uploaded: you compute its fingerprint on your own computer and compare.

You can try it now with the two files in [`samples/`](../samples):

| File | What it is | SHA-256 |
|---|---|---|
| `certificate-5.pdf` | The PDF issued as certificate 5 | `199c8dd61d039aa7be8d66b2ce3e58338c877818743c3c7b98ee2c2a6d888b6b` |
| `certificate-5-tampered.pdf` | Same design, recipient name changed to "Quy Tu Nguyen" | `5900f07be2945a9e938c5a3b4c2b8f58aab03e6a3a33f39256924d37d2e53bbe` |

Certificate 5 on testnet: https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2:cert/5

## For verifiers

1. **Open the verify page.** Scan the QR code on the PDF, or open the link printed under "Verify". No wallet needed. The page shows Valid or Revoked first.
2. **Compute the PDF's fingerprint.**
   - Windows PowerShell: `(Get-FileHash .\certificate-5.pdf).Hash`
   - macOS or Linux: `shasum -a 256 certificate-5.pdf`
3. **Paste it** into the form under "Check the PDF you received" and submit. Upper or lower case both work.
4. **Read the answer** at the top of the page:
   - "The PDF matches": this is the exact file the issuer signed.
   - "The PDF does not match": the file was changed, or it belongs to another certificate, or the certificate was revoked. Do not trust it.
5. **Check the issuer.** The chain proves which wallet signed. Confirm that wallet address appears on the issuer's own website.

Changing a single character in a PDF changes its fingerprint completely. That is why the tampered sample fails even though it looks identical except for the name.

## For issuers

1. **Make the final PDF** and do not edit or regenerate it afterwards. Regenerating a PDF usually changes its fingerprint, because PDF tools write the creation time into the file.
2. **Compute its fingerprint** with the commands above.
3. **Issue the certificate** with that fingerprint, using the "Issue a certificate" form on the `guide` page or `gnokey`:

   ```sh
   gnokey maketx call -pkgpath "gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2" \
     -func "Issue" -args "Quy Tu" -args "g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7" \
     -args "Gno Realm Development" -args "199c8dd61d039aa7be8d66b2ce3e58338c877818743c3c7b98ee2c2a6d888b6b" \
     -gas-fee 15000ugnot -gas-wanted 15000000 -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 YOUR_KEY
   ```

4. **Send the PDF** to the learner. Print the certificate ID, the verify link and a QR code on it, so verifiers can reach the page.

## How the sample PDFs were made

`samples/make_certificate.js` fills an HTML template and prints it to PDF with Playwright (headless Chromium). The QR code is generated with the `qrcode` npm package and points to the certificate's verify page.

```sh
node samples/make_certificate.js samples/certificate-5.pdf 5 "Quy Tu" "Gno Realm Development" "December 10, 2026"
```

The script loads `playwright` and `qrcode` from local paths at the top of the file; point them at your own `node_modules` before running. Certly Demo Academy is a fictional issuer, so the samples are marked SAMPLE.
