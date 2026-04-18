#!/usr/bin/env node
/**
 * Extract content from Simply Static WordPress/Elementor HTML exports into
 * Astro-content Markdown files.
 *
 * Reads: /Users/johnair/Downloads/simply-static-1-1776442413/{slug}/index.html
 * Writes: /Users/johnair/Documents/skill/johnselvinraj-site/src/content/case-studies/{slug}.md
 */

import fs from 'node:fs';
import path from 'node:path';

const SRC_ROOT = '/Users/johnair/Downloads/simply-static-1-1776442413';
const DEST_ROOT =
  '/Users/johnair/Documents/skill/johnselvinraj-site/src/content/case-studies';

// Prominence order provided by the user
const ORDER = {
  '100ms': 1,
  inmobi: 2,
  lambdatest: 3,
  'alli-ai': 4,
  vaultree: 5,
  'mage-data': 6,
  'scoop-solar': 7,
  'the-good-leaf': 8,
  outomated: 9,
  'northern-performance': 10,
  'anandhamaya-yoga-studio': 11,
  lockall: 12,
};

// Per-slug explicit hero image filenames (lowercased filename the project uses).
// Raw WordPress filenames captured here so the user can copy from wp-content.
const HERO_IMAGES = {
  '100ms': { raw: '100ms-Cover-Image.png', out: '100ms-cover-image.png' },
  'alli-ai': { raw: 'Alli-AI-Cover-Image.png', out: 'alli-ai-cover-image.png' },
  'anandhamaya-yoga-studio': {
    raw: 'Anandhamaya-Yoga-Studio-Cover-Image.png',
    out: 'anandhamaya-yoga-studio-cover-image.png',
  },
  inmobi: { raw: 'InMobi-Cover-Image.png', out: 'inmobi-cover-image.png' },
  lambdatest: {
    raw: 'Lambdatest-Cover-Image.png',
    out: 'lambdatest-cover-image.png',
  },
  lockall: { raw: 'Lockall-Cover-Image.png', out: 'lockall-cover-image.png' },
  'mage-data': {
    raw: 'Mage-Data-Cover-Image.png',
    out: 'mage-data-cover-image.png',
  },
  'northern-performance': {
    raw: 'Northern-Performance-Cover-Image.png',
    out: 'northern-performance-cover-image.png',
  },
  outomated: {
    raw: 'Outomated-Cover-Image.png',
    out: 'outomated-cover-image.png',
  },
  'scoop-solar': {
    raw: 'Scoop-Solar-Cover-Image.png',
    out: 'scoop-solar-cover-image.png',
  },
  'the-good-leaf': {
    raw: 'Good-Leaf-Cover-Image.png',
    out: 'good-leaf-cover-image.png',
  },
  vaultree: {
    raw: 'Vaultree-New-Cover-Image.png',
    out: 'vaultree-new-cover-image.png',
  },
};

// Region override — explicit per the user's guidance unless page content contradicts.
// Content-derived overrides: mage-data's page sets article:section "Asia", but the user
// identified it as north-america (US data masking). Respect the user's guidance.
const REGIONS = {
  '100ms': 'asia',
  'alli-ai': 'north-america',
  'anandhamaya-yoga-studio': 'asia',
  inmobi: 'asia',
  lambdatest: 'asia',
  lockall: 'europe',
  'mage-data': 'north-america',
  'northern-performance': 'north-america',
  outomated: 'north-america',
  'scoop-solar': 'north-america',
  // Page description explicitly says "based in India" and article:section is
  // Asia — overrides the user's default guidance of north-america.
  'the-good-leaf': 'asia',
  vaultree: 'europe',
};

// ---------- small helpers ----------
function readFile(p) {
  return fs.readFileSync(p, 'utf8');
}
function writeFile(p, content) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
}
function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;/g, '\u2019')
    .replace(/&#8216;/g, '\u2018')
    .replace(/&#8211;/g, '\u2013')
    .replace(/&#8212;/g, '\u2014')
    .replace(/&#8220;/g, '\u201C')
    .replace(/&#8221;/g, '\u201D')
    .replace(/&#8230;/g, '\u2026')
    .replace(/&rsquo;/g, '\u2019')
    .replace(/&lsquo;/g, '\u2018')
    .replace(/&ldquo;/g, '\u201C')
    .replace(/&rdquo;/g, '\u201D')
    .replace(/&mdash;/g, '\u2014')
    .replace(/&ndash;/g, '\u2013')
    .replace(/&hellip;/g, '\u2026')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}
function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}
function smartQuotesForYaml(s) {
  // YAML-safe: escape the double quote by switching to singles when there are
  // straight double quotes. We'll always emit with double quotes and \" escape.
  return s.replace(/"/g, '\\"');
}

function firstMatch(re, text) {
  const m = text.match(re);
  return m ? m[1] : null;
}
function allMatches(re, text) {
  const out = [];
  let m;
  while ((m = re.exec(text)) !== null) out.push(m[1]);
  return out;
}

function extractMeta(html) {
  const description = firstMatch(
    /<meta\s+property="og:description"\s+content="([^"]*)"/i,
    html
  );
  const tags = allMatches(
    /<meta\s+property="article:tag"\s+content="([^"]*)"/gi,
    html
  );
  const published = firstMatch(
    /<meta\s+property="article:published_time"\s+content="([^"]*)"/i,
    html
  );
  const title = firstMatch(
    /<h1\s+class="elementor-heading-title[^"]*"[^>]*>([^<]*)<\/h1>/i,
    html
  );
  return {
    description: description ? decodeEntities(description) : '',
    tags,
    published,
    title: title ? decodeEntities(title).trim() : '',
  };
}

// Extract the hero "description paragraph" that immediately follows the H1.
// For most files: <h1>...</h1>...<p class="elementor-heading-title...">DESC</p>
function extractSummaryParagraph(html) {
  // The first <p class="elementor-heading-title"> AFTER the <h1> is the hero blurb.
  const h1Index = html.search(
    /<h1\s+class="elementor-heading-title[^"]*"[^>]*>/i
  );
  if (h1Index === -1) return '';
  const afterH1 = html.slice(h1Index);
  const m = afterH1.match(
    /<p\s+class="elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/p>/i
  );
  return m ? decodeEntities(stripTags(m[1])).trim() : '';
}

// Extract the main content: Challenges / Strategy / Outcomes sections.
function extractSectionsMarkdown(html) {
  // Find all <h2> positions to segment the document.
  const h2Re = /<h2\s+class="elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/h2>/gi;
  const h2s = [];
  let m;
  while ((m = h2Re.exec(html)) !== null) {
    h2s.push({ index: m.index, end: m.index + m[0].length, title: stripTags(m[1]) });
  }
  // Filter to only content sections (skip "Related Case Studies" etc.)
  const wanted = h2s.filter((h) => {
    const t = h.title.toLowerCase();
    return (
      t.includes('challenge') ||
      t.includes('strategy') ||
      t.includes('approach') ||
      t.includes('outcome') ||
      t.includes('result') ||
      t.includes('solution')
    );
  });
  if (wanted.length === 0) return '';

  // Each section goes from the h2 end until the next h2 start.
  const sections = [];
  for (let i = 0; i < wanted.length; i++) {
    const start = wanted[i].end;
    const nextStart =
      i + 1 < h2s.length
        ? // Use the next H2 even if we don't want it (related-case-studies) to
          // stop. But we need to also stop before an H2 that starts the
          // related-case-studies region.
          h2s[wanted.length > i + 1 ? h2s.indexOf(wanted[i + 1]) : h2s.indexOf(wanted[i]) + 1]
            ?.index ?? html.length
        : // Last wanted section: cut off before "Related" H2 if present
          html.length;
    // Find first h2 (any) after this one and use it as the cutoff.
    const nextAny = h2s.find((h) => h.index > wanted[i].index);
    const cutoff = nextAny
      ? wanted[i + 1] && wanted[i + 1].index === nextAny.index
        ? nextAny.index
        : nextAny.index
      : html.length;
    sections.push({ title: wanted[i].title, chunk: html.slice(start, cutoff) });
  }

  // Now convert each section's chunk into markdown.
  return sections
    .map((s) => {
      const md = chunkToMarkdown(s.chunk, s.title);
      if (!md.trim()) return `## ${s.title}`;
      return `## ${s.title}\n\n${md}`;
    })
    .join('\n\n');
}

// Convert a raw Elementor HTML chunk into markdown by pulling out paragraphs,
// lists, h3s, strong/em, images in order.
function chunkToMarkdown(chunk, sectionTitle = '') {
  const rawBlocks = [];
  const tokenRe =
    /<h3\b[^>]*>([\s\S]*?)<\/h3>|<ul\b[^>]*>([\s\S]*?)<\/ul>|<ol\b[^>]*>([\s\S]*?)<\/ol>|<p\b[^>]*>([\s\S]*?)<\/p>|<img\b([^>]*)>/gi;
  let m;
  while ((m = tokenRe.exec(chunk)) !== null) {
    if (m[1] !== undefined) {
      const txt = inlineToMarkdown(m[1]).trim();
      if (txt) rawBlocks.push({ kind: 'h3', text: txt });
    } else if (m[2] !== undefined) {
      const list = listToMarkdown(m[2], '- ');
      if (list) rawBlocks.push({ kind: 'ul', text: list });
    } else if (m[3] !== undefined) {
      const list = listToMarkdown(m[3], null);
      if (list) rawBlocks.push({ kind: 'ol', text: list });
    } else if (m[4] !== undefined) {
      const html = m[4];
      const txt = inlineToMarkdown(html).trim();
      if (!txt) continue;
      if (/^\*\*Location:\*\*/i.test(txt)) continue;
      if (/^\*\*Industry:\*\*/i.test(txt)) continue;
      rawBlocks.push({ kind: 'p', text: txt });
    } else if (m[5] !== undefined) {
      const attrs = m[5];
      const src = (attrs.match(/\bsrc="([^"]+)"/) || [])[1] || '';
      const rawAlt = (attrs.match(/\balt="([^"]*)"/) || [])[1] || '';
      if (!src) continue;
      if (isIgnoredImage(src)) continue;
      // Strip WordPress size suffix (-1024x576, -768x432, -300x169, -150x150, -1536x864)
      // so we reference the original asset.
      let filename = path.basename(src).toLowerCase();
      filename = filename.replace(/-\d+x\d+(\.[a-z0-9]+)$/i, '$1');
      // Fall back alt: derive from filename (strip extension, replace hyphens).
      const alt =
        rawAlt ||
        filename.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
      rawBlocks.push({ kind: 'img', text: `![${alt}](${filename})` });
    }
  }

  // Post-process: collapse stat bricks (paragraph-only pairs where the first
  // paragraph is a short number-led value and the next is a short label).
  // Matches: "348%", "$1.6 Million", "71%", "4.24:1", "3.7x", "5x", "1 Week",
  //           "17", "2000+", "85% Reduction", "100% Accuracy", "30% increase",
  //           "35% Improvement", "25% Increase", "50K", "10k"
  const statValueRe =
    /^\$?\d[\d,.\+:]*\s*(?:%|x|k|m|b)?(?:\s+(?:Million|Billion|Thousand|Week|Weeks|Day|Days|Hour|Hours|Minute|Minutes|Month|Months|Year|Years|Reduction|Increase|increase|Improvement|Accuracy|Growth))?\s*$/i;
  const isStatValue = (t) => statValueRe.test(t) && t.length <= 30;
  const isShortLabel = (t) =>
    t.length > 0 && t.length <= 60 && !isStatValue(t) && !/[.!?]$/.test(t);

  const collapsed = [];
  let i = 0;
  const stats = [];
  const isHeroSection =
    sectionTitle.toLowerCase().includes('outcome') ||
    sectionTitle.toLowerCase().includes('result');
  while (i < rawBlocks.length) {
    const b = rawBlocks[i];
    const next = rawBlocks[i + 1];
    if (
      isHeroSection &&
      b.kind === 'p' &&
      isStatValue(b.text.trim()) &&
      next &&
      next.kind === 'p' &&
      isShortLabel(next.text.trim())
    ) {
      stats.push({ value: b.text.trim(), label: next.text.trim() });
      i += 2;
      continue;
    }
    // Orphan stat value without pair — drop it quietly from the narrative
    // (these came from broken Elementor layouts like outomated's "50K").
    if (isHeroSection && b.kind === 'p' && isStatValue(b.text.trim())) {
      i++;
      continue;
    }
    collapsed.push(b);
    i++;
  }

  const out = [];
  if (stats.length > 0) {
    // Drop the first stat (that's the hero metric, already in frontmatter) and
    // render the remaining as a clean bulleted "metrics" block.
    const rest = stats.slice(1);
    if (rest.length > 0) {
      out.push(rest.map((s) => `- **${s.value}** — ${s.label}`).join('\n'));
    }
  }
  for (const b of collapsed) out.push(b.text);
  return out.join('\n\n');
}

function isIgnoredImage(src) {
  const base = path.basename(src).toLowerCase();
  // Logos are rendered elsewhere (hero/sidebar); drop from body.
  if (/-logo(?:[-.]|$)/i.test(base)) return true;
  if (/-new-logo/i.test(base)) return true;
  // Any cover image (hero) — we render it via heroImage frontmatter.
  if (/cover-image/i.test(base)) return true;
  // Small author avatars that sneak in via testimonials.
  if (/-150x150\.png$/i.test(base)) return true;
  return false;
}

function listToMarkdown(liChunk, bullet) {
  const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  const items = [];
  let i = 1;
  let m;
  while ((m = liRe.exec(liChunk)) !== null) {
    const text = inlineToMarkdown(m[1]).trim();
    if (!text) continue;
    if (bullet) items.push(`${bullet}${text}`);
    else items.push(`${i++}. ${text}`);
  }
  return items.join('\n');
}

// Convert inline HTML (inside a <p>/<li>/<h3>) to inline markdown.
function inlineToMarkdown(frag) {
  let s = frag;
  // <br>
  s = s.replace(/<br\s*\/?\s*>/gi, '\n');
  // <strong> / <b>
  s = s.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => `**${inner}**`);
  // <em> / <i>
  s = s.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => `*${inner}*`);
  // <a>
  s = s.replace(
    /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi,
    (_, href, text) => `[${text}](${href})`
  );
  // Remove any remaining tags
  s = s.replace(/<[^>]+>/g, '');
  return decodeEntities(s).replace(/\s+/g, ' ').trim();
}

// Detect testimonial block (elementor-image-box with a quote <p> preceding it).
function extractTestimonial(html) {
  // Pattern: a <p class="elementor-heading-title..."> quote paragraph directly
  // followed somewhere later by an elementor-image-box with h3 name + p role + img avatar.
  const imageBox = html.match(
    /<div class="elementor-image-box-wrapper">\s*<figure[^>]*><img[^>]*src="([^"]+)"[^>]*><\/figure>\s*<div class="elementor-image-box-content"><h3[^>]*>([\s\S]*?)<\/h3><p[^>]*>([\s\S]*?)<\/p><\/div>/i
  );
  if (!imageBox) return null;
  const [, avatarSrc, nameRaw, roleRaw] = imageBox;
  const name = decodeEntities(stripTags(nameRaw)).trim();
  const role = decodeEntities(stripTags(roleRaw)).trim();

  // Find the LAST <p class="elementor-heading-title..."> before the image-box
  // (this is the quote).
  const boxIndex = html.indexOf(imageBox[0]);
  const before = html.slice(0, boxIndex);
  const quoteMatches = [
    ...before.matchAll(
      /<p\s+class="elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/p>/gi
    ),
  ];
  if (quoteMatches.length === 0) return null;
  const quoteRaw = quoteMatches[quoteMatches.length - 1][1];
  const quote = decodeEntities(stripTags(quoteRaw)).trim();

  // Skip if the "quote" is the hero blurb (immediately after the H1) — we need a
  // substantive endorsement. Filter by presence of first-person / testimonial cues.
  if (
    !/\b(I|we|my|our|me|us|John|john)\b/.test(quote) ||
    quote.length < 50
  ) {
    return null;
  }

  // Skip if the identified "role" doesn't look like a role (shouldn't happen, but guard).
  if (!role) return null;

  const avatar = path.basename(avatarSrc).toLowerCase();
  // Strip wrapping smart/straight quotes (e.g. Mage Data and Lockall quotes
  // in the source have leading/trailing curly quotes).
  const cleanedQuote = quote
    .replace(/^[\u201C\u201D\u2018\u2019"'\s]+/, '')
    .replace(/[\u201C\u201D\u2018\u2019"'\s]+$/, '');
  return { name, role, quote: cleanedQuote, avatar };
}

// Pull out inline images referenced in the body (not logos/covers).
function collectBodyImages(html) {
  const imgRe = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;
  const set = new Set();
  let m;
  while ((m = imgRe.exec(html)) !== null) {
    const src = m[1];
    if (isIgnoredImage(src)) continue;
    // Skip any image in related-case-studies region (we cut this below).
    set.add(path.basename(src));
  }
  return [...set];
}

// ---------- main ----------
const imagesManifest = {};
const testimonialReport = {};

for (const slug of Object.keys(ORDER)) {
  const srcPath = path.join(SRC_ROOT, slug, 'index.html');
  if (!fs.existsSync(srcPath)) {
    console.warn('Missing source:', srcPath);
    continue;
  }
  const raw = readFile(srcPath);

  // Isolate the main article body: start at the first elementor wp-post container,
  // end at the "Related Case Studies" h2.
  const startIdx = raw.indexOf('data-elementor-type="wp-post"');
  const relatedIdx = raw.search(
    /<h2\s+class="elementor-heading-title[^"]*"[^>]*>\s*Related Case Studies/i
  );
  const body = raw.slice(
    startIdx >= 0 ? startIdx : 0,
    relatedIdx > 0 ? relatedIdx : raw.length
  );

  // Metadata (tags, description, published_time) lives in <head>; H1 lives in body.
  const metaHead = extractMeta(raw);
  const metaBody = extractMeta(body);
  const meta = {
    ...metaHead,
    title: metaBody.title || metaHead.title,
  };
  const hero = HERO_IMAGES[slug];
  const region = REGIONS[slug];
  const excerpt = meta.description || extractSummaryParagraph(body);

  // Testimonial: scan the body region
  const testimonial = extractTestimonial(body);
  testimonialReport[slug] = testimonial ? testimonial.name : null;

  // Remove the testimonial wrapper from body before generating section markdown
  // (so the quote doesn't leak into Outcomes).
  let bodyForSections = body;
  if (testimonial) {
    // Remove everything from the testimonial image-box wrapper backwards to
    // the last preceding <h2> if that h2 is "Outcomes" — i.e. detach the quote
    // region. The simplest approach: remove the entire <container> that contains
    // the image-box-wrapper. We cut from the last 'elementor-widget-image' img-wrapper
    // that introduces the logo + quote block back to the image-box-wrapper end.
    const boxIdx = bodyForSections.indexOf('elementor-image-box-wrapper');
    if (boxIdx !== -1) {
      // Walk back to the most recent 'e-con-boxed e-con e-parent' opening before boxIdx.
      const containerOpen = bodyForSections.lastIndexOf(
        'e-con-boxed e-con e-parent',
        boxIdx
      );
      if (containerOpen !== -1) {
        // Find the matching closing `</div>` — we approximate by removing from
        // the nearest `<div class="elementor-element ` before containerOpen to
        // the end of the block (we'll just delete to end of document section
        // since testimonials are at the bottom of the article).
        const sliceStart = bodyForSections.lastIndexOf(
          '<div class="elementor-element',
          containerOpen
        );
        if (sliceStart !== -1) {
          bodyForSections = bodyForSections.slice(0, sliceStart);
        }
      }
    }
  }

  const sectionsMd = extractSectionsMarkdown(bodyForSections);

  // Collect images referenced inside the rendered body (after ignoring covers/logos).
  const bodyImages = [];
  // Extract any image filenames from sectionsMd
  const mdImgRe = /!\[[^\]]*\]\(([^)]+)\)/g;
  let im;
  while ((im = mdImgRe.exec(sectionsMd)) !== null) {
    bodyImages.push(im[1]);
  }

  imagesManifest[slug] = {
    hero: hero.raw,
    heroLower: hero.out,
    body: bodyImages,
  };

  // Contact — from the testimonial block if present. The user's example format
  // is "{name}, {role}" without the duplicated company suffix, so strip any
  // trailing `, <client>` from the role when composing.
  const clientLabel = clientName(slug, meta.title);
  let contact = null;
  if (testimonial) {
    const roleNoClient = testimonial.role
      .replace(new RegExp(`[,\\s]+${escapeForRegex(clientLabel)}\\s*$`, 'i'), '')
      .trim();
    contact = `${testimonial.name}, ${roleNoClient}`;
  }

  // Build frontmatter
  const fm = [];
  fm.push('---');
  fm.push(`title: "${smartQuotesForYaml(meta.title)}"`);
  fm.push(`client: "${smartQuotesForYaml(clientName(slug, meta.title))}"`);
  if (contact) fm.push(`contact: "${smartQuotesForYaml(contact)}"`);
  fm.push(`excerpt: "${smartQuotesForYaml(excerpt)}"`);
  fm.push(`heroImage: "${hero.out}"`);
  fm.push(`tags: [${meta.tags.map((t) => JSON.stringify(t)).join(', ')}]`);
  fm.push(`region: ${region}`);
  fm.push(`publishedDate: ${meta.published ? meta.published.slice(0, 10) : '2024-11-01'}`);
  fm.push(`order: ${ORDER[slug]}`);
  if (testimonial) {
    fm.push('testimonial:');
    fm.push(`  name: "${smartQuotesForYaml(testimonial.name)}"`);
    fm.push(`  role: "${smartQuotesForYaml(testimonial.role)}"`);
    fm.push(`  quote: "${smartQuotesForYaml(testimonial.quote)}"`);
    fm.push(`  avatar: "${testimonial.avatar}"`);
  }
  fm.push('---');

  const content = `${fm.join('\n')}\n\n${sectionsMd}\n`;
  const outPath = path.join(DEST_ROOT, `${slug}.md`);
  writeFile(outPath, content);
  console.log('wrote', outPath);
}

function escapeForRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clientName(slug, title) {
  // Use an explicit map for cosmetic correctness.
  const map = {
    '100ms': '100ms',
    'alli-ai': 'Alli AI',
    'anandhamaya-yoga-studio': 'Anandhamaya Yoga Studio',
    inmobi: 'InMobi',
    lambdatest: 'LambdaTest',
    lockall: 'Lockall',
    'mage-data': 'Mage Data',
    'northern-performance': 'Northern Performance',
    outomated: 'Outomated',
    'scoop-solar': 'Scoop Solar',
    'the-good-leaf': 'The Good Leaf',
    vaultree: 'Vaultree',
  };
  return map[slug] || slug;
}

// Print report
console.log('\n=== Image manifest ===');
for (const [slug, info] of Object.entries(imagesManifest)) {
  console.log(`\n[${slug}]`);
  console.log(`  hero (copy from wp-content/uploads/2024/11/): ${info.hero}`);
  console.log(`    → public/images/${info.heroLower}`);
  if (info.body.length) {
    console.log('  body:');
    for (const b of info.body) console.log(`    - ${b}`);
  }
}

console.log('\n=== Testimonials ===');
for (const [slug, name] of Object.entries(testimonialReport)) {
  console.log(`  ${slug}: ${name ? 'YES — ' + name : 'no'}`);
}
