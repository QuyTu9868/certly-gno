<img src="logo/certly-logo.png" alt="Certly logo" width="120">

# Certly

Certificates anyone can check, and accreditation that can be withdrawn. Two small Gno realms on Gno.land.

A school signs each certificate from its wallet. An employer opens a link and sees whether it is valid, who signed it, and whether the PDF in their hands is the file the school signed. No wallet needed.

Then comes the harder question: is the school itself any good? In Certly an accreditor can stand behind a school, and take that back. The moment it does, every page and every realm that relies on that school sees the change. The learner's certificate is not touched.

**Live on testnet (onyx-1):** [Certly](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3) and [The Door](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/door/v1), a realm that uses it as its lock.

**Demo video:** https://youtu.be/_YUHh7wx284

**Source code:** https://github.com/QuyTu9868/certly-gno

## Try it

| Open this | You will see |
|---|---|
| [A certificate with a PDF](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3:ref/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/grb-2026-001) | Valid, accepted by the learner, issued by an accredited school |
| [A revoked certificate](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3:ref/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/ws-01) | Revoked, with the reason |
| [A certificate from a school that lost its accreditation](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3:ref/g177pm30famfs7rs3ukpukxzhw9ykfgrswapnmn5/sun-2025-014) | Still valid, with a warning that the accreditation was withdrawn |
| [The Door, school one](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/door/v1:check?holder=g107lugsddzqqefnz6uwrwwug07x4ud4qjq0q75e&school=g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7) | Open |
| [The Door, school two](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/door/v1:check?holder=g107lugsddzqqefnz6uwrwwug07x4ud4qjq0q75e&school=g177pm30famfs7rs3ukpukxzhw9ykfgrswapnmn5) | Closed, for the same learner and the same course title |
| [Everything this learner holds](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3:holder/g107lugsddzqqefnz6uwrwwug07x4ud4qjq0q75e) | One link for a CV |

To test the PDF check, download the two files in [samples/](samples) and follow [docs/verify-a-pdf.md](docs/verify-a-pdf.md). One of them had the name changed.

## How accreditation works

```mermaid
flowchart LR
  Board[Accreditor] -- "Issue 'Accredited issuer'" --> School
  School -- Issue --> Learner
  Learner -- Enter --> Door[door realm]
  Door -- "HasCertUnder(learner, school, accreditor, title)" --> Certly[(certly realm)]
  Verifier[Employer, no wallet] -- gnoweb --> Certly
```

An accreditation is an ordinary certificate with the reserved title `Accredited issuer`, issued to the school's wallet. Revoking it is an ordinary `Revoke`.

The door realm is about 70 lines. It has no list of schools. It names one accreditor it trusts and asks Certly the rest at the moment someone knocks:

```go
certly.HasCertUnder(caller, school, Accreditor, "Gno Realm Development")
```

That is two lookups and no loop. Whoever writes the gate picks the accreditor, so opening extra wallets and accrediting yourself gains nothing.

## Functions

| Function | Who calls it | What happens |
|---|---|---|
| `RegisterIssuer(name, website)` | any wallet | Registers or updates the caller. The website must start with `https://`. |
| `Issue(ref, recipientName, recipientAddr, title, fileHash)` | registered issuer | Issues one certificate. `ref` is the issuer's own reference, such as `grb-2026-001`. Wallet and hash are optional. |
| `IssueBatch(title, recipients)` | registered issuer | Up to 50 at once, as `ref\|wallet\|hash\|name;...`. If one entry is wrong, nothing is issued and the error names the entry. |
| `Revoke(id, reason)` | the issuer of that certificate | Marks it revoked, for good. It stays visible. |
| `Accept(id)` | the recipient wallet | Confirms the certificate is theirs. |
| `SetAccreditor(accreditor)` | registered issuer | Names the accreditor. Refused unless that accreditor has accredited the caller. |
| `IsValid(id)`, `VerifyFile(id, hash)` | anyone, read-only | Valid? Same file? |
| `HasCert(holder, issuer, title)` | other realms, read-only | One lookup. Not affected by accreditation. |
| `HasCertUnder(holder, issuer, accreditor, title)` | other realms, read-only | `HasCert`, and the issuer is accredited right now. |

Pages: home, `cert/<id>`, `ref/<issuer>/<ref>`, `issuer/<wallet>`, `holder/<wallet>`, `verify?id=&hash=`, and `guide` with a form for every action.

Why a reference chosen by the issuer: the check link and QR code have to be printed on the PDF before its fingerprint is computed. A number handed out by the chain at issue time comes too late.

## Cost

Measured locally with `gno test`, at the default storage price of 100 ugnot per byte. Gas is extra and small.

| Action | Storage | Deposit |
|---|---|---|
| Register an issuer | 2.2 KB | about 0.22 GNOT |
| One certificate with wallet and PDF hash | 5.9 KB | about 0.59 GNOT |
| A batch of 50 | 287 KB | about 29 GNOT |

The first version used 10.3 KB per certificate. Linking certificates to the previous one, instead of indexing each one separately, cut that by 44%.

## Run the tests

Gno tools run on Linux and macOS. On Windows use WSL. Install `gno`, `gnokey` and `gnodev` from https://docs.gno.land/builders/install , then from this folder:

```sh
(cd certly && gno test -v .)   # 18 unit tests and a full-flow filetest that also checks events
(cd door && gno test -v .)     # closed, open, closed again after the accreditation is withdrawn
gnodev ./certly ./door         # local chain and gnoweb at http://localhost:8888
```

To deploy your own copy, replace the wallet addresses in both `gnomod.toml` files, `certly/render.gno` and `door/`, and run `scripts/deploy_testnet.sh` with a funded key named `hackathon`. It creates the three other demo wallets itself. [DEPLOY.md](DEPLOY.md) has the recorded run.

## Files

```
certly/certly.gno           state and functions
certly/render.gno           gnoweb pages
door/door.gno               example realm that uses Certly as its lock
*/*_test.gno                tests
samples/                    the sample PDF, a tampered copy, and the script that made them
scripts/deploy_testnet.sh   deploy and full demo flow on onyx-1
SPEC.md                     one-page design
```

Code comments are in Vietnamese, the author's language. Names, errors and pages are in English.

## Security notes

- Text is cleaned of bidi and zero-width characters before storage and escaped with `gno.land/p/nt/markdown/sanitize` before display. Tests cover fake links, raw HTML and `|` in names.
- Lengths and batch size are capped. References are limited to `a-z`, `0-9` and `-`.
- The issuer name is copied into each certificate, so renaming later cannot change old ones.
- Lookups by other realms do not loop, so spam sent to a wallet cannot slow them down.
- The realms hold no funds. Every write emits an event.

## Known limits

- The chain proves which wallet signed, not who owns it. Anyone can register any name. The page says so in the verdict itself, and the reader should match the wallet with the issuer's own website.
- Someone still has to choose which accreditor to trust. Certly makes that choice explicit, it does not make it for you.
- Names are public and permanent, even after a revocation. The guide warns issuers to get consent or use initials or a student code.
- An issuer that loses its key cannot move its role to a new wallet. Certificates do not expire.
- Testnet only so far. A mainnet deploy needs real GNOT, which we do not have.

## Demo wallets

The testnet data is a demo. The school, the accreditor and the learner are fictional, and the author controls all four wallets. No real organization or student is involved yet.

| Role | Wallet |
|---|---|
| Certly Demo Academy (also deployed both realms) | `g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7` |
| Demo Accreditation Board | `g1ym9xegtjww46693tus9mj8z33pyhnr8ynwaqyj` |
| Sunset Demo School | `g177pm30famfs7rs3ukpukxzhw9ykfgrswapnmn5` |
| Lan Tran, learner | `g107lugsddzqqefnz6uwrwwug07x4ud4qjq0q75e` |

## License

MIT, see [LICENSE](LICENSE). Imports `avl` and `markdown/sanitize` (and `uassert` in tests) from the gnolang/gno repository, under its own license.
