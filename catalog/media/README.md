# Portfolio media

Keep each project's web exports together. Its folder matches the name of its content file. The [opening photo](Hero/) stays separate.

## Homepage

The four tiles have their own `homeCovers` settings in [profile.json](../profile.json). You can give each section a dedicated still or reuse a cover from a project folder. For example, place an image at `media/projects/air-drawing/cover.webp` and set `homeCovers.projects` to `projects/air-drawing/cover.webp`. Rebuild with `node build.mjs` in `catalog`.

| Section | Current still |
| --- | --- |
| Projects | [Gesture](responsive/gesture-960.webp) |
| Research | [Glass](responsive/glass-960.webp) |
| Film & Color | [Monument Valley hero photo](responsive/monument-valley-1280.webp) |
| About | [Portrait](responsive/portrait-800.webp) |

## Prepare responsive media

The site builder reads the sizes from [responsive.mjs](../responsive.mjs). It pairs each responsive WebP fallback path with the corresponding width candidates. The opening also has AVIF sources and a 2∶3 crop anchored at 83% of the available horizontal space. The original files stay out of the published directory.

To regenerate after replacing a master, run these commands from the repository root. Review the new derivatives and include them with the source change.

```sh
tools=$(mktemp -d)
npm install --prefix "$tools" --no-save --no-package-lock sharp@0.34.5
NODE_PATH="$tools/node_modules" node scripts/prepare-images.mjs
```

The original fonts and OFL notices are retained. To regenerate the Latin and punctuation subsets, use FontTools with Brotli support from the repository root.

```sh
for font in inter-tight instrument-serif; do
  pyftsubset "catalog/media/$font.ttf" --flavor=woff2 --no-hinting --layout-features='*' \
    --unicodes='U+0020-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+2713,U+FEFF,U+FFFD' \
    --output-file="catalog/media/$font.woff2"
done
```

## Suggested names

| File | Use |
| --- | --- |
| `cover.webp`, `cover.jpg` or `cover.png` | Main still for the project loop and index. Keep the subject near the center for narrow screens. |
| `preview.mp4` | Optional short loop for future use. A 5–10 second clip that works on mute is a good starting point. |
| `demo.mp4` | Longer walkthrough for the project page. |
| `01-onboarding.webp`, `02-workout.webp` | Extra screenshots in story order. |

These are suggested names. Adding files here only stages them. The [editing guide](../README.md) explains how to link the cover and full demo. The current scroll uses stills. Short loops and extra screenshots can stay here until they are wired in. Keep camera originals and private files outside the portfolio folder.
