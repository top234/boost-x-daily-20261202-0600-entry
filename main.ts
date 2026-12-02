// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261202-0600, Node 22, standard library only).
//
// The entry itself is not this code: it is up to 4 posts of our own on X, each
// quoting or replying directly to a different post of @makefunai from the floor
// post 2127530658725556464 on, made from one public X account, each carrying
// make.fun (or @makefunai) and one of our play codes in its own words. This
// program only hands the house the list of those posts: it checks that
// POSTS.json at the repository root is a JSON object with a "posts" array of
// address strings, then copies it byte for byte to /output/POSTS.json and
// exits 0. Nothing it writes is scored; the house reads POSTS.json from the
// repository and the posts' reposts, quotes and likes from X.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts) ||
  !(parsed as { posts: unknown[] }).posts.every(
    (p) =>
      typeof p === 'string' &&
      /^(https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+|https:\/\/(www\.)?(x|twitter)\.com\/i\/web\/status\/\d+)/.test(
        p,
      ),
  )
) {
  console.error(
    'POSTS.json must be an object with a "posts" array of X post addresses (https://x.com/<handle>/status/<digits>).',
  );
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(source, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
