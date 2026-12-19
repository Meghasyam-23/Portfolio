// Optional, offline export step. Pages uses the checked-in derivatives without Sharp.
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {families, variant} from '../catalog/responsive.mjs';

const sharp = createRequire(import.meta.url)('sharp');
process.chdir(fileURLToPath(new URL('../catalog/media/', import.meta.url)));
mkdirSync('responsive', {recursive: true});
for (const [name, family] of Object.entries(families)) {
  const image = sharp(family.source);
  const {width, height} = await image.metadata();
  if (family.focus !== undefined) {
    // Match the hero's CSS object-position even on narrower phone screens.
    const crop = Math.round(height * family.ratio);
    const left = Math.round((width - crop) * family.focus);
    image.extract({left, top: 0, width: crop, height});
  }
  for (const size of family.widths) {
    const resized = image.clone().resize(size, Math.round(size / family.ratio));
    await resized.clone().webp({quality: 80, effort: 5}).toFile(variant(name, size));
    if (family.avif) {
      await resized.avif({quality: 48, effort: 5}).toFile(variant(name, size, 'avif'));
    }
  }
}
