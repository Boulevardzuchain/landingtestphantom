# phantomspace v11 — Clean URLs and hosting

This website is one static project, not several GitHub repositories. The browser URL
changes between `/home`, `/create-token`, `/portfolio`, `/faq`, `/faq/supply`,
`/workspace/overview`, `/workspace/authorities`, `/workspace/airdrop`, and
`/workspace/analytics`. The browser History API supports Back/Forward.

## Direct links on a static host

Each route also has an actual `<route>/index.html` entry page, generated from the
same shared shell. These are not separate projects; all routes load the same root
`styles.css`, `docs.js`, `app.js` and `showcase.js`. If the server is not configured
for SPA rewrites, it may canonicalize `/portfolio` to `/portfolio/` on refresh.
Both addresses open the same screen. To keep exactly `/portfolio` with no trailing
slash, enable a rewrite on your host.

* **Netlify / Cloudflare Pages:** `_redirects` is supplied. The rule serves the SPA
  shell for any path and lets the browser retain clean URLs.
* **Vercel:** `vercel.json` is supplied with a catch-all rewrite.
* **Apache:** `.htaccess` is supplied. It requires the rewrite module.
* **Nginx:** use the `try_files ... /index.html` rule in `nginx.conf.example`.
* **GitHub Pages:** publish the entire folder, including generated route directories.
  A URL like `/portfolio/` works as a physical page; GitHub Pages may add a trailing
  slash to directory URLs. A project site under `/repo/` is supported because entry
  pages use relative base paths. Custom domains should point to the published site.

## Publishing

1. Upload the **contents of this folder**, not a single HTML file.
2. Point the hosting root to the folder holding `index.html`.
3. Check `/home`, `/portfolio`, `/create-token`, `/faq` and `/faq/supply`.
4. Refresh each route in a fresh browser tab and check Back/Forward.
5. Confirm the correct CSS/JS assets load on subpages.

## Data limitations

Portfolio projects and distribution plans currently live in `localStorage`.
Sharing `/portfolio` shares a **page link**, not a saved user's data. No backend
accounts, blockchain minting, wallet signatures or real liquidity provisioning
are enabled in this build. Server-side secrets must never go into the frontend.

## Maintaining docs

Edit `docs.js` to change help articles. If you add a new article slug, create a
matching `faq/<slug>/index.html` entry or rerun the supplied `build_routes.py` after
modifying the route list. This repository is ready to deploy as a static site.
