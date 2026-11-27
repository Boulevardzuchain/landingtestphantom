# phantomspace v19 — QA notes

Validated on 2026-11-27 in an isolated local Chromium preview with the site HTML, styles and JavaScript loaded directly. Localhost/file navigation was restricted by the test environment, so these results do **not** constitute a live hosting or real mobile Safari test.

- [x] JavaScript syntax checks (`app.js`, `product.js`, `showcase.js`).
- [x] Four Launch Journey stages change content without script errors.
- [x] Fixed desktop stage height and no text/image intersection in checked viewports.
- [x] No viewport-wide horizontal overflow at 320 px and 390 px in the local preview.
- [x] Main Token Creator wizard: steps 1–6.
- [x] Final review modal opens and clicking Finish Step saves exactly one project.
- [x] Project appears in Portfolio after saving.
- [x] Icons exported as valid transparent PNG images; asset paths stay within the static site.
- [ ] Live deployment with CDN/CSP and Safari on actual iOS hardware.
- [ ] Real Phantom extension; on-chain minting and liquidity transactions remain intentionally absent.
