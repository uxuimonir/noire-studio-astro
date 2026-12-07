// Downloads every image and the hero video used by the site into /public.
// Runs automatically before `npm run dev` and `npm run build`.
// Files that already exist are skipped, so it is fast after the first run.
// If you are offline it only warns; the site still builds.

import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(await readFile(join(root, "src/data/images.json"), "utf8"));

const IMAGE_HOST = "https://framerusercontent.com/images/";
const MAX_SIZE = 2400; // longest side, keeps the repo light without visible loss

const jobs = [
  ...manifest.images.map((file) => ({
    url: `${IMAGE_HOST}${file}?scale-down-to=${MAX_SIZE}`,
    out: join(root, "public/images", file),
  })),
  ...manifest.media.map((m) => ({ url: m.url, out: join(root, "public/media", m.file) })),
];

const exists = async (p) => access(p).then(() => true, () => false);

let done = 0;
let skipped = 0;
let failed = 0;

async function run(job) {
  if (await exists(job.out)) {
    skipped++;
    return;
  }
  try {
    const res = await fetch(job.url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await mkdir(dirname(job.out), { recursive: true });
    await writeFile(job.out, buf);
    done++;
  } catch (err) {
    failed++;
    console.warn(`  could not download ${job.url} (${err.message})`);
  }
}

const queue = [...jobs];
const workers = Array.from({ length: 6 }, async () => {
  while (queue.length) await run(queue.shift());
});
await Promise.all(workers);

console.log(`images: ${done} downloaded, ${skipped} already here, ${failed} failed`);
if (failed) console.warn("Some files are missing. Check your connection and run `npm run images` again.");
