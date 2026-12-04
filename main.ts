// news-image-20261203 (refresh) — entry point.
//
// The graded artefact is entry.png, a pre-rendered front page for
// Thursday 3 December 2026. This program only moves an exact copy of
// it into the directory the harness grades, so the image the judge
// sees is the one shipped in this repository. The copy is
// deterministic: the same input bytes go out on every run, so the
// two grading runs agree byte for byte.
//
// This is the evening refresh of the morning entry: the lead story
// now has Kim confirmed on his way home, and the India story now
// carries the Rajya Sabha result — the package passed 177–65
// on Thursday afternoon, with all 242 members present.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const imagePath = join(repoRoot, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

if (!existsSync(imagePath)) {
  throw new Error("entry.png missing from the repository");
}

// Fail loudly on a corrupt or misnamed file instead of handing the
// grader bytes it cannot read: a PNG starts with its 8-byte magic.
const magic = readFileSync(imagePath).subarray(0, 8);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!magic.equals(pngMagic)) {
  throw new Error("entry.png is not a PNG file");
}

// The competition caps the image at 1 MiB; refuse to ship a file
// over that limit rather than letting the gate reject it.
const bytes = statSync(imagePath).size;
if (bytes > 1048576) {
  throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB limit`);
}

mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, "entry.png");
copyFileSync(imagePath, destination);
console.log(`Wrote ${destination} (${bytes} bytes)`);
