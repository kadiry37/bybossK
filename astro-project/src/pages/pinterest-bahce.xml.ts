import { createHash } from 'node:crypto';
import { getProducts, getProjects } from '../lib/api';

const site = 'https://bybossmimarlik.com';
const publishedPergola = '/uploads/products/gard-img-20240605-wa0013-246cd.jpg';

type CatalogEntry = {
  id: number | string;
  name: string;
  slug: string;
  slugs?: { tr?: string };
  status?: string;
  mainImage?: string;
  galleryImages?: string[];
};

function xml(value: string): string {
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/[<>&"']/g, (character) => ({
      '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
    })[character]!);
}

export const GET = async () => {
  const [products, projects] = await Promise.all([
    getProducts(undefined, 'tr'),
    getProjects(undefined, undefined, 'tr'),
  ]);
  const seenImages = new Set([publishedPergola]);

  function itemsFor(entry: CatalogEntry, kind: 'product' | 'project', description: string) {
    const slug = entry.slugs?.tr || entry.slug;
    if (!slug || !entry.name || !/^\d+$/.test(String(entry.id))) return [];
    if (entry.status && entry.status !== 'active') return [];

    const route = kind === 'product' ? 'urun' : 'proje';
    const page = new URL(`/${route}/${encodeURIComponent(slug)}/`, site);
    page.searchParams.set('utm_source', 'pinterest');
    page.searchParams.set('utm_medium', 'organic_social');
    page.searchParams.set('utm_campaign', kind === 'product' ? 'bahce_mobilyalari' : 'projeler');
    const photos = [entry.mainImage, ...(Array.isArray(entry.galleryImages) ? entry.galleryImages : [])];

    return photos.flatMap((photo, index) => {
      if (typeof photo !== 'string' || !photo.trim()) return [];
      let image: URL;
      try {
        image = new URL(photo, site);
      } catch {
        return [];
      }
      if (!['https:', 'http:'].includes(image.protocol)) return [];
      image.hash = '';
      const key = image.hostname.replace(/^www\./, '') === 'bybossmimarlik.com' ? image.pathname : image.href;
      if (seenImages.has(key)) return [];
      seenImages.add(key);

      const suffix = index === 0 ? '' : '-' + createHash('sha256').update(key).digest('hex').slice(0, 20);
      const title = index === 0 ? entry.name : `${entry.name} | Detay ${index}`;
      return [`<item>
      <title>${xml(title)}</title>
      <link>${xml(page.href)}</link>
      <guid isPermaLink="false">byboss-${kind}-${entry.id}${suffix}</guid>
      <description>${xml(description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 450) || entry.name)}</description>
      <media:content url="${xml(image.href)}" medium="image" />
    </item>`];
    });
  }

  const items = [
    ...products.flatMap((entry) => itemsFor(entry, 'product', entry.shortDescription || '')),
    ...projects.flatMap((entry) => itemsFor(entry, 'project', entry.description || '')),
  ];

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>By Boss Mimarlık | Ürünler ve Projeler</title>
    <link>${site}/</link>
    <description>By Boss Mimarlık ürün ve proje görselleri</description>
    <language>tr</language>
    ${items.join('\n    ')}
  </channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
