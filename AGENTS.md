# Personal portfolio

Meghasyam Peddireddy's portfolio publishes project case studies, experience and a CV.
Production: https://meghasyampeddireddy.com/
Repository: https://github.com/Meghasyam-23/Portfolio

## Source and preview

- The site uses static HTML, CSS and vanilla JavaScript. Serve the checkout root with `python3 -m http.server 8765 --bind 127.0.0.1` and open `http://127.0.0.1:8765/`. Root-relative links require an origin-root preview.
- `index.html` contains the homepage, inline styles and canvas animation. `projects.html` lists the case studies in `Projects/`. Shared assets are `styles-new.css`, `styles-project.css` and `main-new.js`.
- `photos/` and `assets/images/` hold portraits. `assets/Data/` holds public documents. Preserve case-sensitive URLs, downloads and public asset paths, or supply tested replacements for old links.

## Git and publication

- Start in the development checkout. Check `git rev-parse --show-toplevel` and `git status -sb` before editing. Preserve existing local changes.
- Keep `baseline/production-2026-12-01` as the production checkpoint and `recovery/xv6-case-study` as the recovered snapshot. Use `redesign/portfolio` or a topic branch based on it for redesign work.
- GitHub Pages publishes from `main`. Pushes, releases and changes to `CNAME`, DNS or Pages settings require explicit owner approval. Keep previews local or on a separate origin.

## Content and verification

- Check the homepage, catalog, detail page and related links together. Verify authorship, dates, metrics, algorithms and public resource destinations with the owner. The recovered xv6 claims await confirmation.
- Test changed routes, fragments, downloads and assets with exact path case. Check HTML structure, duplicate IDs, JavaScript and CSS syntax, and browser console errors.
- Check phone, tablet and desktop layouts, horizontal overflow, keyboard focus and menu dismissal. Respect reduced-motion preferences and profile changes to continuous animation or pointer handlers.
- Update this file when an approved change affects architecture, commands, routing or deployment.
