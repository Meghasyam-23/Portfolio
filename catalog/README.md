# Meghasyam’s portfolio

Use the dedicated `Portfolio-development` checkout for the redesign. Keep the older prototype separate. From the checkout root, run the following commands to review the site locally.

```sh
node scripts/check-git.mjs
node catalog/build.mjs
node scripts/check-site.mjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory site
```

Open the [homepage](http://127.0.0.1:8765/) or [Projects](http://127.0.0.1:8765/projects/). The first check is read-only. It verifies the repository, Git identity formats and staged scope. It does not revoke credentials or install hooks. Edit files in `catalog` and rebuild after changes. Node uses built-in modules only. Keep the generated `site/` directory local.

## Browse the work

The **Projects** link opens a [curved loop](../site/projects/index.html) of all published software projects. Scroll vertically or horizontally, drag, swipe, tap a neighboring cover or use the arrow keys. The strip settles on the nearest project and waits for you. Open the centered cover or title to read the project. The category buttons above the strip narrow the selection. Returning from a detail page restores the cover and category.

Each navigation label briefly scrambles on hover or keyboard focus. An underline marks the current section. With reduced motion on, labels stay still and the loop switches covers immediately.

Choose [Index](../site/projects/index.html?view=list) to search, filter, or switch between a list and a grid. The centered MP mark always links home.

## Add a project

1. Open Terminal in `catalog` and choose a unique, lowercase name for the URL. Run `node build.mjs new projects my-next-app`.
2. Edit `projects/my-next-app.json`. See [Air Drawing](projects/air-drawing.json) for a filled example. Write a title, a one-sentence summary, your role and an area. Match an existing area to join that filter, or use a new one to create a filter. Use a numeric year or `null` for Archive.
3. Add tools as a list of names. Each section is a pair of heading and paragraph. Each link is a pair such as `["Source", "https://example.org/"]`. Empty lists are fine.
4. Put web exports in the new [media folder](media/README.md). Set `cover` to a path such as `projects/my-next-app/cover.webp` and add a caption and optional `alt` description. For a video on the project page, set `video` to a path such as `projects/my-next-app/demo.mp4`. Leave the cover blank for a typographic thumbnail.
5. Set `draft` to `false`, save and run `node build.mjs`. Refresh Projects. The page, project count, filters, search and next-project links update together.

To hide an entry, set `draft` to `true` and build again. Drafts remain in the source folder.

## Arrange the homepage

The homepage has four links in order. **Projects**, **Research**, **Film** (titled Film & Color) and **About** each open their own section. Adding or hiding a project only changes the collection. The first project preview in the Index is set by `indexPreview` in [profile.json](profile.json). If that project is hidden, the first available project takes its place.

Scroll down or choose **Explore work** for the four-tile staircase. Scroll in either direction to move through the frames, or click **Scroll down** to advance one step. Select any image or title to open that section. **Contact** jumps straight to your email.

To change a tile, add a landscape still under [media](media/README.md), set its `homeCovers` entry in [profile.json](profile.json) to the path relative to `media/`, and run `node build.mjs`. The four keys are `projects`, `research`, `film` and `about`. Keep the subject near the center for the moving 16∶9 crop.

[Play a guided scroll](http://127.0.0.1:8765/?play=1) to review the timing. Scrolling, touching the page or pressing a key ends playback. The regular homepage leaves scrolling under your control. The browser uses a static layout if reduced motion is on or JavaScript is unavailable.

The opening photo is in [media/Hero](media/Hero/). To change it, place a new photo or browser-compatible MP4 there. Set `opening` in [profile.json](profile.json) to the path relative to `media/`, such as `Hero/portrait.webp`. Match capitalization and spaces exactly. Update `openingCaption` and the photo description in `openingAlt`, then run `node build.mjs`.

The desktop and portrait crops use `object-position` in [site.css](site.css). Both leave the file on disk untouched.

Update `email` and `scholar` in [profile.json](profile.json) to change the contact address and the Google Scholar link on About. Run `node build.mjs` after editing.

## Add research or film

- `node build.mjs new research paper-name` creates a draft with a paper title and author list. Add the paper URL to `links`.
- `node build.mjs new film film-name` creates a draft film. Set `kind` to `film`, `grade` or `note`, and add photos to `film/_stills.json`. [film/README.md](film/README.md) lists what to pick for each group. The first finished item replaces the sample comparison. “Try a still” only previews a file in the browser.

Use the same draft and build steps as for projects. Each collection sorts by year, newest first, then alphabetically.

## Public CV and release boundary

The [approved public CV](public/Meghasyam_Peddireddy_CV_Public.pdf) supplies both the current and legacy download URLs. The `cv` field in `profile.json` holds the download path. The private `media/CV/` folder stays ignored and is never used as a fallback.

Both preview and release builds check the PDF against the SHA-256 digest in [public-cv.mjs](public-cv.mjs). For a future public CV, review the new document and its metadata first. Replace the public file, run `shasum -a 256 public/Meghasyam_Peddireddy_CV_Public.pdf` from this folder and update the approved digest. Rebuild and run the site check from the checkout root to verify both downloads.

The [Pages workflow](../.github/workflows/portfolio-pages.yml) runs on pushes to `main` and on manual dispatch. With Node 24.24.0 it builds with `--release` into a fresh `site/` directory, checks the release and uploads just that directory. Responsive media and subset fonts are checked in. CI needs no asset tools or package install.

The owner selects GitHub Actions as the [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and retains the custom domain. If the first push occurred before that switch, dispatch the workflow on `main` after switching. The older root HTML is separate from this build.

## Preview notes

The project descriptions are drafts. The concept covers and simulated grade are placeholders for final media. Ames Nocturne is filed under Archive until its year is confirmed. The preview includes a noindex tag.
