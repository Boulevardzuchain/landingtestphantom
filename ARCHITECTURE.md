# phantomspace v16 — Architecture and production path

## Current deployment model

Static site with client-side application state and the user's browser profile as the data store. No backend or private keys. Browser-side Phantom adapter requests a public address with user approval; a public Solana Devnet RPC request can read wallet balance. No blockchain transaction is signed.

```text
Browser / phantomspace
 ├── Home / interactive launch journey
 ├── Launch Studio: six-step form + live preview
 ├── Portfolio / local plans / JSON backups
 ├── Phantom injected wallet: public address only
 ├── Devnet RPC: read-only balance (optional)
 └── FAQ / documentation

 localStorage
   ├── existing saved projects (compatibility key)
   └── unfinished wizard progress
```

## Production requirements — not yet shipped

**Token creation:** audited Solana token-mint pipeline, metadata uploads to a durable content-addressed store, fee previews, checks against network and account restrictions, separate explicit signatures, transaction confirmation tracking and immutable mint-address links.

**Liquidity:** integration with an appropriate reputable DEX protocol; exact quote/fee/slippage and deposited-token previews; explicit confirmation and signature, wallet-side transaction decoding, failure/timeout recovery, position tracking and risk disclosures. Do not display guaranteed trading returns.

**Account and data:** secure session / sign-in based on verifiable wallet ownership (do not treat a public address claim as authentication), backend database and audit trail, encrypted storage for appropriate private app data, backup/restore and cross-device sync.

**Monitoring and resilience:** multiple RPC endpoints, read/write limits, caching and indexer reconciliation, observability and error recovery, untrusted metadata validation, domain ownership verification, CSP and dependency review, threat modeling, penetration tests and QA with real hardware wallets / mobile wallets.

**Risk:** A public DeFi application requires legal, privacy and financial-risk review, plus deployment safeguards before supporting transactions. Never ask users to type wallet recovery phrases into the site.

## Performance principles

- Native CSS transforms and opacity effects; no WebGL library or large 3D runtime.
- Pointer tilt is omitted for coarse-pointer/mobile devices and disabled with reduced motion.
- Mobile ticker/review wall uses compact CSS track animation; desktop reviews remain on the proven existing implementation.
- Reuse static SVG symbols and system/font fallbacks.
- Source content and status labels clearly distinguish local drafts from on-chain assets.
