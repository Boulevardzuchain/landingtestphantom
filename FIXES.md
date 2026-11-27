# v16 changes

See CHANGELOG.md for the new Launch Control dashboard, homepage bento, Portfolio library, pool calculator and mobile QA.

# phantomspace — список исправлений

## FIX-001 — Верхняя бегущая лента токенов (выполнено)
- Верхняя лента с токенами продолжает движение при наведении курсора.
- Подсвечивается **только отдельная карточка токена под курсором**: светлее фон, лавандовая обводка и мягкая тень.
- **Нижняя лента отзывов не изменена.** Её поведение при наведении сохранено.

## FIX-002 — Безопасность кода и F12 (базовая проверка и документация выполнены)
- Проверено отсутствие в исходных файлах очевидных секретов, приватных ключей и конфиденциальных API-токенов.
- Добавлены правила исключения `.env`, ключей, credentials из Git и пример заголовков защиты для совместимых хостингов (`_headers`).
- Составлен SECURITY.md с границами защиты статического сайта.
- **Невозможно скрыть от F12 JavaScript/HTML/CSS, который браузер уже загрузил.** Ни минификация, ни блокировка F12 не дают защиты. Секреты и чувствительные операции нужно держать на сервере с проверкой прав.
- Для будущего полноценного бекенда потребуется отдельная работа: авторизация, серверная валидация, rate limits, контроль доступа, хранение секретов только в серверном окружении.

## v5 — Token creation experience and orbital modal (2026-11-23)
- Expanded Create Token to four sequential, validated stages: Identity → Supply & media → Permissions → Review.
- Added a custom silver-and-violet modal shown only after the final **Create token** click.
- Animated neon-violet falling stars, orbit lines, floating details, reduced-motion support and responsive layout.
- Added an explicit placeholder text and action button, both labeled **«Нужно заменить»**. Their copy can be changed in `app.js` → `CREATE_MODAL_CONTENT`. The placeholder button currently only displays a notification; it never submits an on-chain transaction.
- Added **Back to edit** to close the modal without losing draft values; **Save draft to portfolio** saves a local project when browser storage is available.
- Left both token ticker and review ticker behavior as it was in v4.1.
- This release does **not** create real SPL tokens or connect a wallet. No blockchain deployment or secret keys are included.

## v6 — Token configuration, wallet guidance, liquidity path
- Enlarged Portfolio project cards, replaced View details with Create a Liquidity Pool.
- Added explanatory wallet/fees panel; fee earnings are not guaranteed.
- Added two save paths in the modal and a three-step wallet/liquidity guide.
- Saved project opens pre-selected in Liquidity Hub on CTA click.
- No change to either marquee (token / reviews).

## v7 — Navigation and modal progression
- Removed Liquidity Hub from the global top navigation and studio sidebar, without removing the planning screen.
- Replaced the workspace Overview Liquidity Hub shortcut with Portfolio.
- The Portfolio Create a Liquidity Pool action now opens the same animated modal design with wallet and pool guidance for that saved token.
- Finish Step in the token creation modal saves the draft into Portfolio.
- Finish Step in the Portfolio modal opens the pool planner with the correct token preselected.
- Increased emphasis on Finish Step with soft silver/lavender gradient, arrow and restrained shimmer.
- Fixed the top token ticker hover so pills do not rise above the row; the ticker still moves.
- Left the lower testimonial marquee unchanged.
- Creating a token or live pool still requires a separate on-chain implementation; neither modal sends transactions.

## v9 — Clean URL routes + documentation centre
- Replaced hash-based routes (such as `/#portfolio`) with separate browser paths
  (`/home`, `/create-token`, `/portfolio`, `/faq`, `/workspace/overview`, etc.).
- Added 29 static entrypoint pages so direct links and refresh work even on
  basic static hosting; catch-all rewrite examples support exact clean URLs.
- Built a 21-article, GitBook-inspired help centre with grouped left sidebar,
  current article highlighting, live search, article TOC, previous/next navigation,
  data-field value tables and mobile layouts.
- Documented every main token-creation field and button, the Portfolio flow,
  local storage, Authorities, Airdrop, Analytics, liquidity and wallet constraints.
- Preserved the existing token and reviews marquees, main product cards and
  wallet-themed CTAs, without adding any on-chain integrations.
- Updated README and deployment/security guidance. The inline script that
  resolves the site's asset root has a CSP hash in `_headers`.


## v11 — Unified phantomspace branding
- Собственная новая эмблема со звёздным мотивом (не копия товарного знака Phantom).
- Обновлены wordmark, иконки разделов, FAQ, боковое меню и эмблема модального окна.
- Новая мягкая лавандовая цветовая схема: кнопки, фоны, hover, контуры.
- Добавлены favicon.svg, apple-touch-icon.png, brand-icon-512.png.
- Сохранены маршруты, существующее хранилище браузера, кнопки и сценарии создания токена.


## v12 — `openModal()` compatibility
- `Finish Step` includes `onclick="openModal()"`.
- Removed the duplicate delegated action from this button.
- Added `window.openModal()` adapter to existing local modal / portfolio flows.
- Added narrow `script-src-attr` CSP hash for the exact inline handler.
- Did not add wallet connections, network requests, signing, or third-party scripts.


## v13 — Mobile layout and motion repair (2026-11-23)

- Reworked iPhone-sized token and liquidity dialogs as centered, compact cards: responsive width, safe-area padding, internal scrolling only on very short screens, smaller typography, emblem, step chips and buttons. Desktop modal stays unchanged.
- Rebuilt the mobile hero illustration inside a real phone-width canvas, removing large unused vertical space after the graphic.
- Replaced the oversized bright green emoji in the mobile bottom CTA with a subtle orbital decoration; replaced the other OS-dependent star emoji in the feature strip and New Token buttons with project SVG icons.
- Reduced mobile token ticker animation to 12 sample cards per cycle (cycling through all 50 illustrative records), and maintained uninterrupted motion even when touched. Desktop 50-token ticker stays unchanged.
- Optimized the two mobile creator-wall tracks: 7 cards per group, CSS GPU animation rather than 24 cards updated via JS on every frame; rotate the illustrative example collection after each animation cycle. Desktop wall motion remains unchanged.
- Pause mobile animations while offscreen and respect reduced-motion accessibility preferences.
- Improved phone spacing for FAQ cards, review panels, Portfolio token cards and footer.
- Kept the existing 29 routes, four-stage token wizard, `onclick="openModal()"` compatibility, Portfolio storage and the static nature of all Solana features.

## v14 — Guided Launch Studio (2026-11-27)

- Six-stage accessible Token Creator: Identity / Supply / Authorities / Wallet / Review / Finish.
- New progress rail, numeric presets, validation of optional links, clearer revoke switches, live previews, and local autosave/recovery.
- Optional user-approved Phantom injected provider connection with public address and read-only Devnet balance query; no blockchain transactions are signed or sent.
- Portfolio JSON export, clear draft status, and more accurate no-guaranteed-return disclosure.
- Desktop parallax-like CSS animations are lightweight; mobile and reduced-motion modes limit decoration.
- FAQ and README updated for new flow. Previous Portfolio localStorage key maintained.
- UI smoke tests: create six stages, save, modal, portfolio, docs; responsive widths 320, 375, 390, 430, 768, 1280; mock Phantom provider wallet connect + disconnect; no JS errors detected in these test scenarios.
- A live RPC network query and on-chain minting were **not** tested or implemented; Devnet RPC is read-only.
