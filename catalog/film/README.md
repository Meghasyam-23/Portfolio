# Film page

The Film page (heading “Film & Color”) shows four groups, in this order. A group appears once it has at least one item, and the tabs appear once two groups have work. Until then the page keeps the sample color comparison.

| Group | What it holds | Source |
| --- | --- | --- |
| 01 Films | Short films and edits you shot or cut | `film/<name>.json` with `"kind": "film"` |
| 02 Grades | Color grades, shown as a before/after slider | `film/<name>.json` with `"kind": "grade"` |
| 03 Stills | Photographs | `film/_stills.json` |
| 04 Notes | Writing about your work | `film/<name>.json` with `"kind": "note"` |

## What to pick

- **Films:** 1 to 4. The newest one is the large feature, so pick your strongest for that. For each film, pick a wide still for the cover (2.34∶1 crop on the page, at least 1920 px wide) and the video as a web MP4 (H.264). A YouTube or Vimeo link can go in `links` instead of a file.
- **Grades:** 1 to 3. For each, export the same frame twice, ungraded (log) and graded, at the same size (at least 1600 px wide). The first grade becomes the slider. Note the camera, log profile and grading software.
- **Stills:** 6 to 12 photos. Mix tall and wide; the grid lays them out in three columns. Export each at about 1600 px on the long edge as WebP or JPEG. For each, note the place, the year and a one-line description for screen readers.
- **Notes:** any number. Each needs a title, a one-line summary and the text as heading and paragraph pairs.

## Add work

1. Put files in `media/film/<name>/`, and stills in `media/film/stills/`.
2. For a film, grade or note, run `node build.mjs new film <name>` in `catalog`. Set `kind` to `film`, `grade` or `note`. Fill in `title`, `summary`, `area` (such as “Short film” or “Color note”), `role`, `year` and the media paths, such as `film/<name>/cover.webp`. Grades use `before` and `after`. Set `draft` to `false`.
3. For a still, add an entry to `film/_stills.json`:

   ```json
   [
     {"image": "film/stills/arches.webp", "alt": "Delicate Arch at dusk", "place": "Arches", "year": 2026}
   ]
   ```

4. Run `node build.mjs` and open `/film/`.
