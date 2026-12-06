import { getProducts, getProjects } from './api';

type CatalogItem = {
  id: number;
  slug: string;
  name: string;
  category?: string;
  categoryName?: string;
  mainImage?: string;
  seo_keywords?: string;
  shortDescription?: string;
  description?: string;
};

type Kind = 'products' | 'projects';
export type RelatedCard = Pick<CatalogItem, 'slug' | 'name' | 'mainImage'>;

const termsToIgnore = new Set([
  'boss', 'mimarlik', 'istanbul', 'proje', 'projesi', 'project', 'projects',
  'ürün', 'urun', 'product', 'uygulama', 'uygulamasi', 'tasarim', 'tasarimi',
  'design', 'olan', 'icin', 'ile', 'gibi', 'the', 'and', 'for', 'with', 'from',
]);
const genericCategories = new Set(['architecture', 'furniture', 'other']);
const catalogRequests = new Map<string, Promise<Record<Kind, CatalogItem[]>>>();

export function getRelatedCatalog(lang: string) {
  const existing = catalogRequests.get(lang);
  if (existing) return existing;
  const request = Promise.allSettled([getProducts(undefined, lang), getProjects(undefined, undefined, lang)])
    .then(([products, projects]) => ({
      products: products.status === 'fulfilled' && Array.isArray(products.value) ? products.value : [],
      projects: projects.status === 'fulfilled' && Array.isArray(projects.value) ? projects.value : [],
    }));
  catalogRequests.set(lang, request);
  return request;
}

function terms(value?: string) {
  const normalized = (value ?? '').toLocaleLowerCase('tr').normalize('NFKD')
    .replace(/\p{M}/gu, '').replace(/ı/g, 'i');
  return (normalized.match(/\p{L}{3,}/gu) ?? []).filter(word => !termsToIgnore.has(word));
}

function fingerprint(item: CatalogItem) {
  const weights = new Map<string, number>();
  for (const [value, weight] of [
    [item.shortDescription ?? item.description?.slice(0, 650), 1],
    [item.seo_keywords, 2],
    [item.categoryName ?? item.category, 2],
    [item.name, 4],
  ] as const) {
    for (const term of terms(value)) weights.set(term, weight);
  }
  return weights;
}

export function rankRelated(source: CatalogItem, sourceKind: Kind, items: CatalogItem[], kind: Kind): RelatedCard[] {
  const sourceTerms = fingerprint(source);
  return items
    .filter(item => item.slug && item.name && (kind !== sourceKind || (item.id !== source.id && item.slug !== source.slug)))
    .map(item => {
      let score = 0;
      for (const [term, weight] of fingerprint(item)) {
        score += weight * (sourceTerms.get(term) ?? 0);
      }
      if (kind === sourceKind && source.category && item.category === source.category) {
        score += genericCategories.has(source.category) ? 3 : 18;
      }
      return { item, score };
    })
    .filter(({ score }) => score >= (kind === sourceKind ? 3 : 4))
    .sort((first, second) => second.score - first.score)
    .slice(0, 3)
    .map(({ item: { slug, name, mainImage } }) => ({ slug, name, mainImage }));
}
