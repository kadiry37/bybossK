import { getProducts } from '../lib/api';

const site = 'https://bybossmimarlik.com';
const pilotProducts = new Set([379, 367, 362]);
const lastExistingProductId = 380;

function xml(value: string): string {
  return value.replace(/[<>&"']/g, (character) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
  })[character]!);
}

export const GET = async () => {
  const products = await getProducts('dis-mekan-mobilyalari', 'tr');
  const items = products.flatMap((product) => {
    const id = Number(product.id);
    if (!Number.isSafeInteger(id) || String(product.category) !== 'dis-mekan-mobilyalari') return [];
    if (!pilotProducts.has(id) && !(id > lastExistingProductId)) return [];
    if (!product.name || !product.slug || !product.mainImage) return [];

    const link = new URL(`/urun/${encodeURIComponent(product.slug)}/`, site);
    link.searchParams.set('utm_source', 'pinterest');
    link.searchParams.set('utm_medium', 'organic_social');
    link.searchParams.set('utm_campaign', 'bahce_mobilyalari');
    const image = new URL(product.mainImage, site);
    if (!['https:', 'http:'].includes(image.protocol)) return [];

    return [`<item>
      <title>${xml(product.name)}</title>
      <link>${xml(link.href)}</link>
      <guid isPermaLink="false">byboss-product-${id}</guid>
      <description>${xml(product.shortDescription || product.name)}</description>
      <media:content url="${xml(image.href)}" medium="image" />
    </item>`];
  });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>By Boss Mimarlık | Bahçe Mobilyaları</title>
    <link>${site}/urunler/</link>
    <description>Bahçe ve dış mekân mobilyaları</description>
    <language>tr</language>
    ${items.join('\n    ')}
  </channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
