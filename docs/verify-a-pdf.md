# Verify a certificate PDF with Certly

A certificate can carry the SHA-256 fingerprint of the PDF the issuer sent. Anyone holding the PDF can check that it is the exact file the issuer signed. The PDF is never uploaded: you compute its fingerprint on your own computer and compare.

Two files in [`samples/`](../samples) to try it with:

| File | What it is | SHA-256 |
|---|---|---|
| `grb-2026-001.pdf` | The PDF the school signed | `fd02540e72d57ccf405e0ab281e80469a1f24aab527c5d5e01d3f3c36649d06a` |
| `grb-2026-001-tampered.pdf` | Same design, name changed from "Lan Tran" to "Minh Tran" | `a7cf2dbb1649ac2dc4a894f7b4ba4afce8aae3e8495463d1ca719b1bc9f86681` |

## For verifiers

1. Scan the QR code on the PDF, or open the link printed under "Verify". The verdict is at the top.
2. Compute the fingerprint of the file you have.
   - Windows PowerShell: `(Get-FileHash .\grb-2026-001.pdf).Hash`
   - macOS or Linux: `shasum -a 256 grb-2026-001.pdf`
3. Paste it into the form under "Check the PDF you received".
4. The page answers "The PDF matches" or "The PDF does not match".
5. Compare the issuer wallet on the page with the one published on the issuer's own website.

Follow a link you trust, not only the QR code: a forged PDF can carry a QR code to a look-alike site. The address should start with `https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/`.

## For issuers

The order matters, because any change to a PDF changes its fingerprint.

1. Choose a reference, such as `grb-2026-001`. Your check link is now fixed, before anything is on-chain: `.../certly/v3:ref/<your wallet>/grb-2026-001`
2. Make the PDF with that link and a QR code on it. This is the final file. Do not export it again: PDF tools write the creation time into the file.
3. Compute its fingerprint.
4. Issue the certificate with the same reference and that fingerprint, from the `guide` page or with `gnokey`:

   ```sh
   gnokey maketx call -pkgpath "gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3" -func Issue \
     -args grb-2026-001 -args "Lan Tran" -args "<learner wallet or empty>" -args "Gno Realm Development" \
     -args fd02540e72d57ccf405e0ab281e80469a1f24aab527c5d5e01d3f3c36649d06a \
     -gas-fee 40000ugnot -gas-wanted 40000000 -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 YOUR_KEY
   ```

5. Send the PDF. Until step 4 is done, the link shows a warning that no such certificate was issued.

## How the samples were made

`samples/make_certificate.js` prints an HTML page to PDF with Playwright and draws the QR code with the `qrcode` package. It loads both from local paths at the top of the file, so point them at your own `node_modules`. The school and the learner are fictional, which is why the PDFs say SAMPLE.
