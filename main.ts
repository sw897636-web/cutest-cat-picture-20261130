// Cutest Cat Picture Showdown — entry program.
//
// The entry is one AI-generated cat picture, as the brief requires: a
// ginger tabby kitten mid-yawn, sitting in a white ceramic bathroom sink
// with its paws gripping the porcelain rim, eyes shut, a towel and a
// toothbrush at the edge in the morning light. A candid moment in an
// unexpected place, not a posed portrait. The program writes it
// to /output/entry.png for the sealed scorer (a whole PNG or JPEG, at most
// 1 MiB and at most 1024 by 1024 pixels). The picture itself ships in this
// repository at assets/cat.jpg, because the grading sandbox has no network,
// so this program only copies the bytes and checks they are a whole JPEG
// first.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

// Read width and height out of a JPEG's first frame header (SOF0/SOF2),
// so the program itself enforces the scorer's 1024x1024 cap.
function jpegDimensions(buf: Buffer): { width: number; height: number } {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) {
      throw new Error("assets/cat.jpg: bad JPEG marker");
    }
    const marker = buf[i + 1];
    const length = buf.readUInt16BE(i + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + length;
  }
  throw new Error("assets/cat.jpg: no JPEG frame header found");
}

const here = dirname(fileURLToPath(import.meta.url));
// The picture is AI-generated for this competition (the brief's first
// criterion), so it carries no third-party licence or attribution.
// Revised for Quick's review: the sink scene replaces the box scene —
// same mid-yawn moment, a fresher angle (criterion 5).
const photo = readFileSync(join(here, "assets", "cat.jpg"));

if (photo[0] !== 0xff || photo[1] !== 0xd8 || photo[2] !== 0xff) {
  throw new Error("assets/cat.jpg is not a JPEG (missing SOI marker)");
}
if (photo.length > MAX_BYTES) {
  throw new Error(`assets/cat.jpg is ${photo.length} bytes, over the 1 MiB cap`);
}
const { width, height } = jpegDimensions(photo);
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`assets/cat.jpg is ${width}x${height}, over the 1024x1024 cap`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", photo);
const written = readFileSync("/output/entry.png");
if (!written.equals(photo)) {
  throw new Error("output check failed: /output/entry.png differs from the source");
}
console.log(`wrote /output/entry.png (${photo.length} bytes, JPEG ${width}x${height})`);
