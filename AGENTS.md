# Personal portfolio

Meghasyam Peddireddy's portfolio publishes project case studies, experience and a CV.
Production: https://meghasyampeddireddy.com/
Repository: https://github.com/Meghasyam-23/Portfolio

## Source and preview

- The redesign lives in `catalog/`. From this repository root, run `node catalog/build.mjs` and `node scripts/check-site.mjs`. Serve the generated directory with `python3 -m http.server 8765 --bind 127.0.0.1 --directory site` and open `http://127.0.0.1:8765/`.
- The existing root HTML, `Projects/`, `photos/` and `assets/` belong to the previous site. Preserve those files and legacy inbound paths. The redesign generates its own redirect pages and a compatibility PDF path.
- Both builds use the approved PDF in `catalog/public/`, verified by `catalog/public-cv.mjs`. Keep `catalog/media/CV/`, `experiments/` and `site/` local and out of Git. Track the prepared WebP, AVIF and WOFF2 files used by the generator. See `catalog/media/README.md` for regeneration.

## Git and publication

- Start in the development checkout. Check `git rev-parse --show-toplevel` and `git status -sb` before editing. Preserve existing local changes.
- Keep `baseline/production-2026-12-01` as the production checkpoint and `recovery/xv6-case-study` as the recovered snapshot. Use `redesign/portfolio` or a topic branch based on it for redesign work.
- Run `node scripts/check-git.mjs` from this checkout to verify the Git root, identity format and staged scope without printing credentials. Avoid raw identity fields from historic commits.
- The Pages workflow publishes on pushes to `main` and on manual dispatch. It builds and checks the release on Node 24.24.0, then uploads only `site/`. See `catalog/README.md`. Pushes, releases and changes to `CNAME`, DNS or Pages settings require explicit owner approval.

## Content and verification

- Check the homepage, catalog, detail page and related links together. Verify authorship, dates, metrics, algorithms and public resource destinations with the owner. The recovered xv6 claims await confirmation.
- Test changed routes, fragments, downloads and assets with exact path case. Check HTML structure, duplicate IDs, JavaScript and CSS syntax, and browser console errors.
- Check phone, tablet and desktop layouts, horizontal overflow, keyboard focus and menu dismissal. Respect reduced-motion preferences and profile changes to continuous animation or pointer handlers.
- Update this file when an approved change affects architecture, commands, routing or deployment.
