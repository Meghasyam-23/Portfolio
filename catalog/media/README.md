# Portfolio media

Keep each project's web exports together. Its folder matches the name of its content file. The [opening photo](Hero/) stays separate.

## Homepage

The four tiles have their own `homeCovers` settings in [profile.json](../profile.json). You can give each section a dedicated still or reuse a cover from a project folder. For example, place an image at `media/projects/air-drawing/cover.webp` and set `homeCovers.projects` to `projects/air-drawing/cover.webp`. Rebuild with `node build.mjs` in `catalog`.

| Section | Current still |
| --- | --- |
| Projects | [gesture.png](gesture.png) |
| Research | [glass.png](glass.png) |
| Film & Color | [Monument Valley hero photo](Hero/Monument-Valley-Hero%20-5K.webp) |
| About | [portrait.webp](portrait.webp) |

## Suggested names

| File | Use |
| --- | --- |
| `cover.webp`, `cover.jpg` or `cover.png` | Main still for the project loop and index. Keep the subject near the center for narrow screens. |
| `preview.mp4` | Optional short loop for future use. A 5–10 second clip that works on mute is a good starting point. |
| `demo.mp4` | Longer walkthrough for the project page. |
| `01-onboarding.webp`, `02-workout.webp` | Extra screenshots in story order. |

These are suggested names. Adding files here only stages them. The [editing guide](../README.md) explains how to link the cover and full demo. The current scroll uses stills. Short loops and extra screenshots can stay here until they are wired in. Keep camera originals and private files outside the portfolio folder.
