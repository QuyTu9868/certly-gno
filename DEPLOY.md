# Deployment record

Network: Gno.land testnet Onyx (`onyx-1`), RPC `https://rpc.onyx.testnets.gno.land:443`

Current realm: `gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2`

Live page: https://onyx.testnets.gno.land/r/g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7/certly/v2

Deployer, demo issuer and demo recipient: `g1arsnq04n6vve7a99uq7mecnmfl9zx9wq8wlrq7` (one test key, as required)

Script: `scripts/deploy_testnet.sh`

## v2 transactions (2026-12-05)

| Step | Block | TX hash |
|---|---|---|
| Deploy (addpkg), 100.4M gas | 1644193 | `1mnQLQuwuv/g4FVthL/QEpUY36xgvCrONuz73SoJZ7Y=` |
| RegisterIssuer "Certly Demo Academy" | after 1644193 | not recorded |
| Issue certificate 1 (wallet and file hash) | 1644313 | not recorded |
| IssueBatch certificates 2, 3, 4 | after 1644313 | not recorded |
| Revoke certificate 2 | after 1644313 | not recorded |
| Accept certificate 1 (recipient wallet) | after 1644313 | not recorded |

## Checked after deploy

| Check | Result |
|---|---|
| `IsValid(1)` / `IsValid(2)` (revoked) | true / false |
| `VerifyFile(1, sha256 of SPEC.md)` | true |
| `HasCert(deployer, deployer, "Gno Realm Basics")` | true |
| `HasCert(deployer, deployer, "Certly Workshop Dec 2026")` | true (certificate 4) |
| Home stats line | "4 certificates issued by 1 issuer, 1 revoked." |
| cert/1 | Valid, accepted by recipient |
| holder page, verify form | render as designed, verify form answers "The PDF matches" |

## Earlier versions (not used)

- `.../certly`: first deploy (block 1638645), had two cosmetic issues, fixed in v2.
- `.../certly/v1`: deployed empty (block 1639376), replaced by v2 before any data was added.
