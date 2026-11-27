# Changelog

## v16 — Launch Control (2026-11-27)

- Replaced repetitive homepage tool cards with an asymmetric bento presentation and interactive four-stage launch journey.
- Added workspace onboarding, truthful activity metrics, recent projects and launch checklist.
- Extended Portfolio with pinning, sorting, filtering, card/list mode and JSON backup/restore.
- Built a local liquidity calculator for SOL/USDC pairs with estimated initial token price and supply allocation.
- Updated delete confirmation and linked-draft cleanup.
- Introduced responsive CSS 3D-depth scenes, soft lighting, hover detail, accessible focus and reduced-motion support.
- Updated help-center content and added v16 browser smoke tests.
- Preserved existing storage keys, FAQ links, six-step wizard and the exact required `onclick="openModal()"` on Finish Step.

**Scope:** Production-style Web3 UX and functional local planning tools; **no on-chain minting, pool funding, signing or backend**.

## v19 — White Icon System & Section Clarity
- Added 9 optimized white, transparent PNG brand icons in `assets/icons/` (eight newly generated visual concepts plus analytics).
- Rebuilt the four-step Launch Journey to prevent text and 3D art from overlapping; retained keyboard navigation and four interactive stages.
- Colored each Journey stage differently (violet, blue, mint, sakura) while maintaining text contrast.
- Refreshed six landing toolkit cards with unique white artwork and distinctive contrasting palettes.
- Replaced navigation, dashboard quick actions, wizard helper graphics and key analytics symbols with brand-specific PNG icons.
- Added an independent `v19-overrides.css` layer to keep prior layout and app logic reusable.
- Preserved existing browser storage keys, URLs and simulated token planning flow.
- Production note: v19 saves browser drafts and estimates; minting or funding on-chain pools are not supported by this static bundle.

## v20 — CTA-aligned home GUI

- Rebuilt the three bottom home capability tiles using one soft-lavender gradient matching the primary CTA.
- Preserved three distinct white custom PNG icons on dark lavender badges for contrast.
- Made the tiles actual navigation/interaction buttons: Token Creator, Authorities, optional Phantom connect.
- Turned the two floating illustration annotations into interactive buttons with luminous hover/focus effects.
- Added a small guided-workspace HUD to the home illustration.
- Reduced the headline to two concise lines and improved mobile action-tile density.
- Rebuilt 29 clean-URL entry pages; unchanged local draft behavior, saved portfolio, FAQ and existing liquidity estimate flow.
- All visual changes are isolated in `v20-gui.css` for easy revision.
