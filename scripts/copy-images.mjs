#!/usr/bin/env node
// Copies all referenced images from the simply-static export into public/images
// with normalized lowercase filenames matching the Markdown references.
//
// Reads all frontmatter + inline image references from src/content/case-studies/*.md
// and copies the full-size (non-size-suffixed) original from wp-content/uploads/2024/11/.
//
// Usage: node scripts/copy-images.mjs

import { readFile, readdir, copyFile, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SOURCE = '/Users/johnair/Downloads/simply-static-1-1776442413/wp-content/uploads/2024/11';
const CONTENT = join(__dirname, '..', 'src', 'content', 'case-studies');
const TESTIMONIAL_CONTENT = join(__dirname, '..', 'src', 'content', 'testimonials');
const DEST = join(__dirname, '..', 'public', 'images');

// Strip the "-1024x576" style size suffix before the extension.
function stripSize(name) {
  return name.replace(/-\d+x\d+(?=\.[a-z]+$)/i, '');
}

function lower(name) {
  return name.toLowerCase();
}

async function findOriginalBySuffix(normalized) {
  // List source dir once and cache.
  if (!findOriginalBySuffix._cache) {
    findOriginalBySuffix._cache = await readdir(SOURCE);
  }
  const files = findOriginalBySuffix._cache;
  // Match case-insensitive, stripped of size suffixes.
  const target = lower(normalized);
  for (const f of files) {
    const clean = lower(stripSize(f));
    if (clean === target) return f;
  }
  return null;
}

async function readReferencedImages() {
  const refs = new Set();
  if (existsSync(CONTENT)) {
    const files = await readdir(CONTENT);
    for (const f of files) {
      if (!f.endsWith('.md')) continue;
      const text = await readFile(join(CONTENT, f), 'utf8');
      // heroImage: "filename.png"
      const hero = text.match(/heroImage:\s*["']?([^"'\n]+)["']?/);
      if (hero) refs.add(hero[1].trim());
      // avatar: "filename.png" (under testimonial)
      const avatar = text.match(/avatar:\s*["']?([^"'\n]+)["']?/);
      if (avatar) refs.add(avatar[1].trim());
      // inline images: ![alt](filename.png)
      const inlineRe = /!\[[^\]]*\]\(([^)]+)\)/g;
      let m;
      while ((m = inlineRe.exec(text)) !== null) {
        refs.add(m[1].trim());
      }
    }
  }
  if (existsSync(TESTIMONIAL_CONTENT)) {
    const files = await readdir(TESTIMONIAL_CONTENT);
    for (const f of files) {
      if (!f.endsWith('.json')) continue;
      const text = await readFile(join(TESTIMONIAL_CONTENT, f), 'utf8');
      const data = JSON.parse(text);
      if (data.avatar) refs.add(data.avatar);
    }
  }
  return [...refs];
}

async function main() {
  await mkdir(DEST, { recursive: true });
  const refs = await readReferencedImages();
  if (refs.length === 0) {
    console.log('No image references found. Run extract.mjs first.');
    return;
  }

  let copied = 0;
  let missing = [];
  for (const ref of refs) {
    const source = await findOriginalBySuffix(ref);
    if (!source) {
      missing.push(ref);
      continue;
    }
    const src = join(SOURCE, source);
    const dst = join(DEST, lower(stripSize(source)));
    await copyFile(src, dst);
    copied++;
  }

  console.log(`Copied ${copied} images → public/images/`);
  if (missing.length) {
    console.log(`\nMissing (${missing.length}):`);
    missing.forEach((m) => console.log(`  - ${m}`));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
