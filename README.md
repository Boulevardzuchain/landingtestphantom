# phantomspace v16 — Launch Control

**A polished, mobile-first Solana token-planning workspace with a functional six-step creator and wallet-aware UX.**

The application is a complete static frontend (HTML/CSS/JavaScript), **not an on-chain token minter**. Its functionality has been tested in Chromium; live wallet extension tests and production audit are still needed before deploying blockchain transactions.

## Run locally

```bash
cd phantomspace-v16
python3 -m http.server 8000
```

Open **http://localhost:8000/home/**. You can also open `/create-token/`, `/portfolio/`, `/workspace/overview/`, `/workspace/authorities/`, `/workspace/airdrop/`, `/workspace/analytics/` and `/faq/`.

Static deep-link entry files are included. For domain deployments consult [`DEPLOYMENT.md`](DEPLOYMENT.md).

## What's new in v16

- **New homepage composition:** interactive launch journey, six genuinely different bento feature panels, CSS-only 3D scenes, and a more deliberate rhythm between content sections.
- **Launch Control dashboard:** metrics from the browser's *actual saved drafts*, first-visit onboarding, recent projects, wallet readiness and immediate actions.
- **Portfolio library:** search, sort, All/Pinned filters, card/list layouts, project details, JSON backup/import, and consistent status indicators.
- **Liquidity planning:** from `Portfolio → Create a Liquidity Pool → Finish Step`, choose SOL/USDC, token quantity and pair quantity; calculate initial reference price and allocated fraction of supply; save an editable local estimate.
- **Safer delete dialog:** a clear cancel/confirm choice; deletes the local token and its linked local pool/distribution plans without pretending to affect any on-chain token.
- **Mobile and motion:** layout and modal fit verified on widths 320–1280 px, with optimized animation choices and `prefers-reduced-motion` support.
- **Upgraded docs:** guide and FAQ text updated for the new product features.

## Real functionality (current scope)

1. Six-stage launch wizard: Identity → Supply → Authorities → Wallet → Review → Finish.
2. Form validation, image upload, in-form guidance, live token preview, and unfinished progress autosave.
3. Optional Phantom injected-provider connection: obtains the **public address** after wallet consent and attempts a read-only Solana Devnet balance check. It never asks for seed phrases.
4. Local Portfolio persistence, pinned priority projects, sorting, filtering, viewing details, export/import JSON, and deletion.
5. Local Solana token/SOL or token/USDC liquidity-ratio estimates with explicit non-custodial disclosures.
6. Draft-only authority preferences, distribution planning, dashboard analytics, FAQ documentation and static deep links.

## Not implemented (do not assume otherwise)

- No token minting or token deployment on Mainnet or Devnet.
- No signed blockchain transactions, pool deployment, or on-chain liquidity deposits.
- No live DEX price feeds, trading activity, market cap, revenue, or guaranteed trading profit.
- No backend, user accounts, cloud database or cross-device portfolio sync.
- No custody of funds, fee collection or payment processor.

The top moving token ticker and creator-quote wall contain **clearly labeled illustrative data**, not live quotes or verified reviews. The bento analytics line is an explicitly labeled illustration; dashboard numbers use local saved records.

## Storage compatibility

Previously saved projects remain accessible via the existing key `solforge_workspace_v1`. **Do not rename this key unless you also write a migration.** Wizard autosave uses `phantomspace_unfinished_v14`, preserved for continuity. New data fields such as `pinned` are optional for older drafts. A JSON portfolio export is recommended before upgrading.

## Security boundaries

Client-side code is always inspectable via DevTools. Do not place passwords, credentials, RPC secrets, private keys, or privileged business logic in HTML/JS. The application accesses Phantom through the browser's wallet provider and does not request or store recovery phrases. The external wallet must separately approve any future on-chain operation.

Import only JSON exported by applications you trust; the importer checks schema, data types and file size. The supplied `SECURITY.md` gives a starting checklist for any later backend/on-chain rollout.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Shared page shell, navigation, modals and 3D homepage markup |
| `styles.css` | UI kit, bento design, responsive rules and animations |
| `app.js` | Six-step creator, dashboard, Portfolio, import/export, local pool planner, wallet connection |
| `product.js` | Homepage journey tabs, interactions and small presentation helpers |
| `showcase.js` | Clearly illustrated sample ticker and creator-quote wall |
| `docs.js` | FAQ and guide articles |
| `build_routes.py` | Replicate HTML entry files for 29 deep links |
| `qa/` | Browser automated smoke tests and test report |

### Editing the confirmation modal

The final token dialog wording is in `CREATE_MODAL_CONTENT` and `POOL_MODAL_CONTENT` at the top of `app.js`. Its main `Finish Step` button retains the required `onclick="openModal()"` compatibility bridge, and is handled **only once** per click.

## Verification

```bash
node --check app.js
node --check product.js
node --check docs.js
node --check showcase.js
python3 qa/test_v16_product.py
python3 qa/test_v16_modals.py
python3 qa/test_wizard.py
python3 qa/test_responsive_wallet.py
```

See [`qa/TEST_REPORT.md`](qa/TEST_REPORT.md) for which conditions were simulated and which are still unverified.

## Before a real on-chain release

Implement a separately audited Solana integration (Devnet first), explicit wallet transaction previews and approvals, fee estimates, metadata storage, retries/idempotency, a secure backend/data layer, a reliable RPC provider and monitoring. **UI readiness is not blockchain-production readiness.** See [`ARCHITECTURE.md`](ARCHITECTURE.md).

### v19 icon and interface updates

This release includes custom white PNG illustrations in `assets/icons/`. They have transparent backgrounds and use color-coded containers for each section. The CSS overrides are in `v19-overrides.css` and are loaded after the main stylesheet. Deploy both stylesheets and the entire `assets/` directory to the same site root as `index.html`.

The four Launch Journey stage buttons switch illustration, headline, short explanation and CTA in place. Their content does not overlap or imply completed blockchain actions. Changes to the wallet or token minting integrations are out of scope.


## v20 — Home GUI and lavender CTA tiles

The three launch capability tiles now share the lavender appearance of the Open token creator CTA. Each is a functional, keyboard-focusable button rather than a decorative card: Identity opens Token Creator, Control opens Authorities, and Connect opens the wallet/liquidity guidance flow. The floating launch GUI cards are also keyboard/click actionable. The original static/local-only launch and portfolio behavior is unchanged. Styling is isolated in `v20-gui.css`.
