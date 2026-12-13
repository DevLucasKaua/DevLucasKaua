// Turns a photo into the small grayscale grid the hero portrait is drawn from.
// Needs ImageMagick. Run: node scripts/portrait.mjs path/to/photo.jpg
// Only the 128x128 brightness grid is stored (assets/portrait.json), not the photo.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const src = process.argv[2];
if (!src) { console.error('usage: node scripts/portrait.mjs <photo>'); process.exit(1); }
const N = 128;
const raw = execFileSync('magick', [src, '-colorspace', 'gray', '-auto-level', '-sigmoidal-contrast', '6x42%',
  '-resize', `${N}x${N}^`, '-gravity', 'center', '-extent', `${N}x${N}`, '-depth', '8', 'gray:-']);
writeFileSync(new URL('../assets/portrait.json', import.meta.url), JSON.stringify({ n: N, data: raw.toString('base64') }));
console.log(`portrait grid ${N}x${N} written`);
