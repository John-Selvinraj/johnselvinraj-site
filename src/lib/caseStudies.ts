import { getCollection, type CollectionEntry } from 'astro:content';

export type CaseStudyEntry = CollectionEntry<'case-studies'>;

export interface CaseStudyCard {
  slug: string;
  title: string;
  client: string;
  excerpt: string;
  heroImage: string;
  region: string;
  tags: string[];
}

export function toCard(entry: CaseStudyEntry): CaseStudyCard {
  return {
    slug: entry.slug,
    title: entry.data.title,
    client: entry.data.client,
    excerpt: entry.data.excerpt,
    heroImage: entry.data.heroImage,
    region: entry.data.region,
    tags: entry.data.tags,
  };
}

export async function getAllCaseStudies(): Promise<CaseStudyEntry[]> {
  const entries = await getCollection('case-studies');
  return entries.sort((a, b) => {
    const orderDiff = (a.data.order ?? 0) - (b.data.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return b.data.publishedDate.getTime() - a.data.publishedDate.getTime();
  });
}

export async function getCaseStudyCards(): Promise<CaseStudyCard[]> {
  const entries = await getAllCaseStudies();
  return entries.map(toCard);
}

export async function getRelated(
  current: CaseStudyEntry,
  limit = 3,
): Promise<CaseStudyCard[]> {
  const all = await getAllCaseStudies();
  const others = all.filter((e) => e.slug !== current.slug);

  // Score by shared tags then region
  const scored = others.map((entry) => {
    const sharedTags = entry.data.tags.filter((t) =>
      current.data.tags.includes(t),
    ).length;
    const sameRegion = entry.data.region === current.data.region ? 1 : 0;
    return { entry, score: sharedTags * 2 + sameRegion };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ entry }) => toCard(entry));
}

export function filterByRegion(
  entries: CaseStudyCard[],
  region: string,
): CaseStudyCard[] {
  if (region === 'all') return entries;
  return entries.filter((e) => e.region === region);
}

export function filterByTag(
  entries: CaseStudyCard[],
  tagSlug: string,
): CaseStudyCard[] {
  if (tagSlug === 'all') return entries;
  return entries.filter((e) =>
    e.tags.some(
      (t) => t.toLowerCase().replace(/\s+/g, '-') === tagSlug.toLowerCase(),
    ),
  );
}
