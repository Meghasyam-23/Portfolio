import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

// Use the same approved bytes in previews, releases and the legacy download.
export const publicCVPath = 'public/Meghasyam_Peddireddy_CV_Public.pdf';
const approvedSHA256 = '4d14d9dd40d0bfa80f60f8dd3181dfa98d1f6bf3869bf12bf4240a9b4b39e0ed';

export function verifyPublicCV(bytes) {
  if (createHash('sha256').update(bytes).digest('hex') !== approvedSHA256) {
    throw new Error('The PDF differs from the approved public CV. Review it before updating the checksum.');
  }
  return bytes;
}

export function readPublicCV() {
  return verifyPublicCV(readFileSync(new URL(publicCVPath, import.meta.url)));
}
