# Certly: one-page design

## Who it is for

- **Issuers:** schools, clubs, workshops. They sign certificates from a wallet.
- **Learners:** they get one link per certificate, and one link for all of them.
- **Verifiers:** employers. They open a link. No wallet, no account.
- **Accreditors:** they stand behind issuers and can stop doing so.
- **Other realms:** they use a certificate as a key.

## Rules

1. Any wallet can register as an issuer. Certly does not verify identity and says so next to every verdict.
2. An issuer picks a reference (`a-z`, `0-9`, `-`, up to 40), unique within that issuer. The check link is built from the issuer wallet and the reference, so it exists before the certificate does.
3. Only the issuer of a certificate can revoke it, once, with a reason. Nothing is ever deleted.
4. Only the recipient wallet can accept a certificate.
5. A certificate titled `Accredited issuer` is an accreditation. An issuer can name an accreditor only while holding a valid one from it, and cannot accredit itself.
6. Withdrawing an accreditation never invalidates certificates already issued. It changes `HasCertUnder` and the warning on the pages. `IsValid` and `HasCert` stay the same: a learner should not lose a diploma because the school later lost its licence.
7. No fees, no funds held, no admin, no upgrade mechanism.

## Data

| Tree | Key | Value |
|---|---|---|
| `issuers` | wallet | name, website, block, count, latest certificate, accreditor |
| `certs` | zero-padded ID | the certificate, with pointers to the previous one of the same issuer and of the same holder |
| `refs` | `issuer/ref` | ID |
| `holderIndex` | `holder/issuer/title` | number of valid certificates |
| `holders` | wallet | latest certificate ID |

Issuer and holder pages walk the pointers, 20 per page. `HasCert` reads `holderIndex` once. `HasCertUnder` reads it twice.

## Errors

A transaction is refused when the caller is not a registered issuer, is not the issuer (revoke) or the recipient (accept), or names an accreditor that has not accredited it; when a certificate is already revoked or accepted; when a reference is malformed or used; when a name, title or reason is empty, too long or has a line break; when a wallet or a SHA-256 is malformed; when a website does not start with `https://`; when a batch is empty or has more than 50 entries.

## The door realm

Names one accreditor and one course title. `Enter(school)` records the caller if `HasCertUnder` is true. `IsOpen(holder, school)` is the read-only version, shown on its page.

## Left out on purpose

Expiry dates, several admins per issuer, NFTs, vouching between issuers (one person with several wallets could vouch for himself), and a separate frontend.
