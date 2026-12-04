import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './ui';

export interface LocalizedGuide {
  slug: string;
  entry: CollectionEntry<'guides'>;
}

// Pliki: src/content/guides/<slug>/pl.md oraz opcjonalnie en.md.
// Brak tłumaczenia → używana jest wersja polska.
export async function getGuides(lang: Lang): Promise<LocalizedGuide[]> {
  const bySlug = new Map<string, Partial<Record<Lang, CollectionEntry<'guides'>>>>();

  for (const entry of await getCollection('guides')) {
    const [slug, entryLang] = entry.id.split('/') as [string, Lang];
    bySlug.set(slug, { ...bySlug.get(slug), [entryLang]: entry });
  }

  return [...bySlug.entries()]
    .map(([slug, versions]) => ({ slug, entry: versions[lang] ?? versions.pl ?? versions.en! }))
    .filter((g) => !g.entry.data.draft)
    .sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}
