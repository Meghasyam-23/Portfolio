// Only these prepared variants are published. The masters remain local to the build.
export const families = {
  'monument-valley': {source: 'Hero/Monument-Valley-Hero -5K.webp', widths: [480, 800, 1280, 1920, 2560], ratio: 16/9, avif: true},
  'monument-valley-tall': {source: 'Hero/Monument-Valley-Hero -5K.webp', widths: [480, 640, 960, 1280], ratio: 2/3, avif: true, focus: 0.83},
  'gesture': {source: 'gesture.png', widths: [320, 640, 960, 1280, 1672], ratio: 16/9},
  'glass': {source: 'glass.png', widths: [320, 640, 960, 1280, 1672], ratio: 16/9},
  'portrait': {source: 'portrait.webp', widths: [320, 480, 800], ratio: 4/3}
};

export function variant(name, width, format = 'webp') {
  return `responsive/${name}-${width}.${format}`;
}
