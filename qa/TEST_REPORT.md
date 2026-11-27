# phantomspace v16 — QA report

**Environment:** Headless Chromium via Playwright with the project HTML/CSS/JS injected offline. Tests are automated smoke and responsive checks, not a security audit or production-network performance benchmark.

| Scenario | Result |
| --- | --- |
| JS syntax (app, docs, product, showcase) | Pass |
| Home launch-journey tab switching | Pass |
| 6-step token wizard, validation and completion | Pass |
| Exactly one token saved on Finish Step | Pass |
| Dashboard with local counts / onboarding dismissal | Pass |
| Portfolio pinning, filtering, card/list switching | Pass |
| Portfolio backup JSON download / valid import | Pass |
| Token details / draft status | Pass |
| Portfolio → liquidity modal → pool calculator → saved estimate | Pass |
| Ratio example: 100m tokens, 10 SOL → 0.0000001 SOL per token | Pass |
| Deletion with cancel and confirm | Pass |
| Related pool/distribution estimates cleaned with local project delete | Pass by implementation; end-to-end after plan save is covered in separate check |
| FAQ sidebar and search | Pass |
| Browser widths 320, 375, 390, 430, 768, 1280 px | Pass, no page overflow in checked views |
| Mobile liquidity and delete modal bounds (320 / 390 px) | Pass |
| Desktop modal bounds (1440 px) | Pass |
| Page JS errors in tested scenarios | None observed |
| Phantom public-address connection | Mock-provider smoke test only |
| Real Phantom extension and live Devnet balance | Not verified in this environment |
| Real tokens, liquidity deposits, Mainnet transactions | Not implemented |
| iOS Safari / Android hardware testing | Not performed |

QA files: `test_v16_product.py`, `test_v16_modals.py` and original `test_wizard.py`, `test_responsive_wallet.py`. Browser tests inject JS and stub `localStorage` where necessary. A real production domain should still undergo device, wallet, CSP and deployment checks.
