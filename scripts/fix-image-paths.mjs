#!/usr/bin/env node
// Rewrites inline Markdown image references to absolute /images/ paths so Astro
// treats them as public URLs rather than trying to resolve them as local assets.
//
// Before:  ![alt](100ms-pipeline-dashboard.png)
// After:   ![alt](/images/100ms-pipeline-dashboard.png)

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONTENT = join(__dirname, '..', 'src', 'content', 'case-studies');

const files = await readdir(CONTENT);
let changed = 0;
for (const f of files) {
  if (!f.endsWith('.md')) continue;
  const path = join(CONTENT, f);
  const text = await readFile(path, 'utf8');
  const rewritten = text.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    (_, alt, src) => {
      if (src.startsWith('http') || src.startsWith('/')) return `![${alt}](${src})`;
      return `![${alt}](/images/${src.toLowerCase()})`;
    },
  );
  if (rewritten !== text) {
    await writeFile(path, rewritten, 'utf8');
    changed++;
  }
}
console.log(`Updated ${changed} Markdown files`);
