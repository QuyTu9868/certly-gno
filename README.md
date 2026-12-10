# Certly

Certificates anyone can check, built as a single Gno realm on Gno.land.

A school, club or event organizer registers once and signs each certificate from its wallet. Anyone with the certificate ID opens a gnoweb page and sees who issued it, to whom, when, and whether it was revoked. Checking needs no wallet.

**Live on testnet (onyx-1):** https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2

**Source code:** https://github.com/QuyTu9868/certly-gno

Examples on that deployment:
- A valid certificate with a PDF fingerprint: [cert/1](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2:cert/1)
- A revoked certificate: [cert/2](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2:cert/2)
- The issuer guide with forms: [guide](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2:guide)

## Why

Paper and PDF certificates are easy to fake, and checking one usually means emailing the school and waiting. With Certly the check is a link. Only the issuer's wallet can write a certificate under its name, and a revoked certificate stays visible with the reason, so nobody can quietly delete history.

## What it does

| Function | Who calls it | What happens |
|---|---|---|
| `RegisterIssuer(name, website)` | any wallet | Registers or updates the caller as an issuer. The website must start with `https://`. |
| `Issue(recipientName, recipientAddr, title, fileHash)` | registered issuer | Creates one certificate and returns its ID. Recipient wallet and file hash are optional. |
| `IssueBatch(title, recipients)` | registered issuer | Up to 50 certificates in one transaction. `recipients` is `Name,wallet;Name,wallet`, wallet may be empty. If any entry is invalid, nothing is issued and the error names the entry. |
| `Revoke(id, reason)` | the issuer of that certificate | Marks it revoked with a reason. Cannot be undone. |
| `IsValid(id) bool` | anyone, read-only | Exists and not revoked. |
| `VerifyFile(id, fileHash) bool` | anyone, read-only | The SHA-256 of a PDF matches the stored fingerprint and the certificate is valid. |
| `HasCert(holder, issuer, title) bool` | other realms, read-only | The holder wallet has a valid certificate with that title from that issuer. One lookup, no loop. |
| `Accept(id)` | the recipient wallet | The recipient confirms the certificate is theirs. Shown as "accepted" on every page. |

Pages rendered by `Render(path)`:

| Path | Page |
|---|---|
| `` (home) | Two entry points side by side: check a certificate, or issue certificates. Latest 10 certificates below. |
| `check?id=N` | Result of the lookup form. |
| `cert/N` | The verdict first (Valid or Revoked), then recipient, course, issuer, wallets, date, block, PDF fingerprint, and what the chain does and does not prove. |
| `issuer/<address>` | Issuer details and their certificates, 20 per page. |
| `holder/<address>` | Every certificate linked to one wallet, 20 per page. One link a learner can put on a CV. |
| `verify?id=N&hash=H` | Result of the PDF check form on a certificate page: match or no match. |
| `guide` | Forms for every action: register, issue, batch issue, revoke, accept. |

## How to use

**Check a certificate.** Open the live link, type the ID, press submit. Step-by-step PDF check with real sample files: [docs/verify-a-pdf.md](docs/verify-a-pdf.md).

 To check a PDF you received, compute its fingerprint and paste it into the form on the certificate page. The page answers match or no match:

```sh
# Windows PowerShell
Get-FileHash certificate.pdf
# macOS or Linux
shasum -a 256 certificate.pdf
```

**Issue certificates.** Use the forms on the `guide` page with a Gno wallet, or `gnokey`:

```sh
gnokey maketx call \
  -pkgpath "gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2" \
  -func "Issue" \
  -args "Lan Nguyen" -args "" -args "Gno Realm Basics" -args "" \
  -gas-fee 15000ugnot -gas-wanted 15000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  YOUR_KEY
```

Register with `RegisterIssuer` first. Then publish your wallet address on your own website, so people can confirm the issuer on Certly is really you.

**Gate a feature in another realm.**

```go
import "gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2"

if !certly.HasCert(caller, trustedIssuer, "Gno Realm Basics") {
	panic("certificate required")
}
```

## Run locally

Gno tools run on Linux and macOS. On Windows use WSL.

```sh
# install gno, gnokey, gnodev (see https://docs.gno.land/builders/install)
cd certly
gno test -v .     # 16 unit tests + 1 full-flow filetest that also checks events
gnodev .          # local chain and gnoweb at http://localhost:8888
```

Then open http://localhost:8888/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2

To deploy your own copy, change the address in `certly/gnomod.toml`, `certly/render.gno` (`base`) and `scripts/deploy_testnet.sh`, then run the script. Deploying needs about 77M gas, and the whole demo flow cost about 6 test GNOT. See [DEPLOY.md](DEPLOY.md) for the recorded run.

## Architecture

```mermaid
flowchart LR
  Issuer[Issuer wallet] -- RegisterIssuer / Issue / IssueBatch / Revoke --> Realm
  Realm[(certly realm)] -- Render --> Gnoweb[gnoweb pages]
  Verifier[Verifier, no wallet] --> Gnoweb
  OtherRealm[Other realm] -- HasCert / IsValid / VerifyFile --> Realm
```

Inside the realm, five AVL trees hold the state:

| Tree | Key | Value |
|---|---|---|
| `issuers` | issuer address | name, website, registration block, count |
| `certs` | zero-padded ID | the certificate |
| `byIssuer` | `issuer/ID` | marker, used for the issuer page |
| `holderIndex` | `holder/issuer/title` | number of valid certificates, used by `HasCert` |
| `holderCerts` | `holder/ID` | marker, used for the holder page |

Files:

```
certly/certly.gno         state and functions
certly/render.gno         gnoweb pages
certly/*_test.gno         tests (logic, pages, security)
scripts/deploy_testnet.sh deploy and demo flow on onyx-1
SPEC.md                   one-page design
```

## Security notes

- Every text field is cleaned of bidi and zero-width characters before storage, and escaped with `gno.land/p/nt/markdown/sanitize` before display. Tests cover fake links, raw HTML and `|` in names.
- Length limits: names 64, titles 100, websites 100, reasons 140 bytes. One line only. Batch size 50.
- The issuer name is copied into each certificate at issue time, so renaming later cannot change old certificates.
- `HasCert` reads one key, so spam certificates sent to a wallet by other issuers do not slow it down.
- The realm holds no funds.
- Every write emits an event (`IssuerRegistered`, `CertIssued`, `CertRevoked`, `CertAccepted`) so indexers and wallets can follow new certificates.
- Only the recipient wallet can accept a certificate, so an issuer cannot fake the recipient's confirmation.

## Known limits

- The chain proves which wallet issued a certificate, not who owns that wallet. Anyone can register any name. Verifiers should match the wallet address with the one on the issuer's website. The pages say this.
- An issuer that loses its key cannot move its issuer role to a new wallet.
- Certificates do not expire.
- Deployed on testnet only. The code has no testnet-only parts, but a mainnet deploy needs real GNOT, which we do not have.

## License

MIT, see [LICENSE](LICENSE). Uses packages from the Gno examples (`avl`, `markdown/sanitize`, `uassert`), which are part of the gnolang/gno repository and follow its license.
