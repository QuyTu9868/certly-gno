# Deployment record

Network: Gno.land testnet Onyx (`onyx-1`), RPC `https://rpc.onyx.testnets.gno.land:443`

| Realm | Path | Page |
|---|---|---|
| Certly | `gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3` | [open](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v3) |
| The Door | `gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/door/v1` | [open](https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/door/v1) |

Script: `scripts/deploy_testnet.sh`. The four demo wallets are listed in the README.

## Transactions

Certly v3 was sent on 2026-12-12 and enabled by the testnet's package checker on 2026-12-13. Everything else ran on 2026-12-14.

| Step | Signed by | Block | TX hash |
|---|---|---|---|
| Deploy Certly v3 | Certly Demo Academy | 1806847 | `eF/nEQn5ZBZK3o4r/DPkCIz8MNyIDBrm5tpclF8o+KE=` |
| Deploy The Door | Certly Demo Academy | 1856359 | `Dr03DJA/hcxmYAwyohPOohmtvVdJw5vmRAYmJ0aCL9M=` |
| RegisterIssuer "Demo Accreditation Board" | Demo Accreditation Board | 1856379 | `NgcO3yu4azCe7DXdn8Djnc9PXfTq//i+SWhfJsQdmo4=` |
| RegisterIssuer "Certly Demo Academy" | Certly Demo Academy | 1856382 | `rgI+aOWMvj5wQve+pQRLsfaGfrIej8E9bWo3WTfWAM8=` |
| Issue certificate 1, with wallet and PDF hash | Certly Demo Academy | 1856385 | `HpAPrc/9PX6ynDpIV2GcrEjfdIANOPfs/918JbS+gWc=` |
| IssueBatch certificates 2 and 3 | Certly Demo Academy | 1856389 | `L1MKAxrXNkXPtpTDEkSWBh1UUR4XCOTsuPEIWiLR5/A=` |
| Revoke certificate 2 | Certly Demo Academy | 1856393 | `bnILDvEplP5NbM76LbuiR47U2SDl2YS+0Ry+BTOlDs4=` |
| Accept certificate 1 | Lan Tran | 1856396 | `qGJd4Aj1InzeGtxANiAhjs03noUBjXrgy+NIYCTIMhw=` |
| Issue certificate 4, accredits Certly Demo Academy | Demo Accreditation Board | 1856399 | `ZEz4HezF3xr1aKq1rcRSw8j73H9/BK+ouHhyNrxrK/8=` |
| SetAccreditor | Certly Demo Academy | 1856402 | `vprC+hUR2D/tAGfuBC6cJKlp5v8yaG//j+neaJTNjj4=` |
| Enter The Door | Lan Tran | 1856405 | `Un3SVl+Rp6gpp7ELj8BKgLUkDi/ANxQaoXQQLVhBQlU=` |
| RegisterIssuer "Sunset Demo School" | Sunset Demo School | 1856408 | `PUXXNPD0dJDG94yoRnz4s6DGuo+/ATHRzu+ZrO7S5pk=` |
| Issue certificate 5 | Sunset Demo School | 1856411 | `o8+1C9UVdy7AYweUQBCRrdj0iY4rtmYMOiKMf9YQ0u0=` |
| Issue certificate 6, accredits Sunset Demo School | Demo Accreditation Board | 1856414 | `1aKMJmuSDt6lsCcOtJj0nr2pRh6SgsLK3r1UkKkKT5w=` |
| SetAccreditor | Sunset Demo School | 1856417 | `7gIe0lYVC06dfi9O0OzOIrOYoxQMg+iowXtC2nhxUos=` |
| Revoke certificate 6, withdraws that accreditation | Demo Accreditation Board | 1856421 | `UMmONWdGL0wXsRJRih/9Sp2EZ8pkZjNGf9QpMZpaZlI=` |

## Checked on the live pages (2026-12-14)

| Page | Result |
|---|---|
| Home | "6 certificates issued by 3 issuers, 2 revoked" |
| Certificate 1 | Valid, accepted by the learner, issuer accredited |
| Certificate 1 with the sample PDF's hash | "The PDF matches" |
| Certificate 1 with the tampered PDF's hash | "The PDF does not match" |
| Certificate 2 | Revoked, with the reason |
| Certificate 5 | Valid, with "Accreditation withdrawn" |
| The Door, learner with Certly Demo Academy | Open |
| The Door, same learner with Sunset Demo School | Closed |

## Earlier versions (not used)

- `.../certly/v2`: block 1644193, the version before accreditation.
- `.../certly/v1`: block 1639376, deployed empty.
- `.../certly`: block 1638645, the first deploy.
