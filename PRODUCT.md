# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Gno realm on Gno.land. The only UI is Markdown returned by `Render(path)` and displayed by gnoweb. No CSS, JS or separate frontend.

## Users

- **Verifiers:** employers or partners who open a certificate link and need to know, without a wallet, whether it is real, still valid, and who issued it.
- **Issuers:** training centers, clubs, workshop and hackathon organizers who register once, then issue, batch-issue and revoke certificates with `gnokey`.
- **Other realms:** call `HasCert`, `IsValid`, `VerifyFile` to gate features.

Both human audiences are served equally on the home page.

## Product Purpose

Make certificates that cannot be forged and can be checked by anyone from a link. Success: a verifier reaches a clear valid/revoked answer in seconds.

## Positioning

The issuer's wallet signs every certificate on-chain, revocation is public and permanent, a PDF can be checked against its SHA-256 hash, and other realms can query certificates directly.

## Capabilities and Constraints

- Functions: RegisterIssuer, Issue, IssueBatch (max 50), Revoke, IsValid, VerifyFile, HasCert.
- The chain proves which wallet issued a certificate, not the real-world identity behind it. Issuers publish their address on their own website so verifiers can match it.
- User-entered text must be escaped before display. Lists are capped.
- Interface language: English.

## Brand Commitments

Name: Certly. No logo. Voice: clear, trustworthy, plain, no hype.

## Evidence on Hand

No real issuers, users or testimonials yet. Do not invent any.

## Product Principles

1. The verdict comes first: valid or revoked, visible before any detail.
2. Never imply more trust than the chain gives; say what is and is not proven.
3. Every page works without a wallet.
4. Plain words over crypto jargon.
