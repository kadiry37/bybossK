type QuoteKind = 'product' | 'project' | 'service';

const routes: Record<QuoteKind, string> = { product: 'urun', project: 'proje', service: 'hizmet' };
const labels = {
  tr: { product: 'Ürün', project: 'Referans proje', service: 'Hizmet', button: 'WhatsApp’tan Teklif Al', hint: 'Ölçü, adet ve il/ilçe bilgilerinizi WhatsApp üzerinden iletebilirsiniz.' },
  en: { product: 'Product', project: 'Reference project', service: 'Service', button: 'Request a Quote on WhatsApp', hint: 'You can send dimensions, quantity and city/district via WhatsApp.' },
  ar: { product: 'المنتج', project: 'المشروع المرجعي', service: 'الخدمة', button: 'اطلب عرض سعر عبر واتساب', hint: 'يمكنك إرسال المقاسات والكمية والمدينة والمنطقة عبر واتساب.' }
};
function language(lang: string) {
  return lang === 'en' || lang === 'ar' ? lang : 'tr';
}
export function quoteCopy(lang: string) {
  return labels[language(lang)];
}

export function buildQuoteLink({ kind, name, slug, lang = 'tr', isClip = false }: {
  kind: QuoteKind; name: string; slug?: string; lang?: string; isClip?: boolean;
}) {
  const locale = language(lang);
  const copy = labels[locale];
  const page = slug && slug !== '.' && slug !== '..'
    ? `https://bybossmimarlik.com/${locale}/${routes[kind]}/${encodeURIComponent(slug)}`
    : '';
  const intro = locale === 'en'
    ? (isClip ? 'Hello By Boss Mimarlık, I would like a clip quantity calculation and quote.' : 'Hello By Boss Mimarlık, I would like a quote.')
    : locale === 'ar'
    ? (isClip ? 'مرحبًا، أود حساب عدد المشابك والحصول على عرض سعر.' : 'مرحبًا، أود الحصول على عرض سعر من By Boss Mimarlık.')
    : (isClip ? 'Merhaba By Boss Mimarlık, klips adedi ve fiyat hesaplatmak istiyorum.' : 'Merhaba By Boss Mimarlık, teklif almak istiyorum.');
  const fields = locale === 'en'
    ? ['Dimensions / area (m²):', 'Quantity:', 'City / district:', 'Requirements:', 'I can share photos via WhatsApp.']
    : locale === 'ar'
    ? ['المقاسات / المساحة (م²):', 'الكمية:', 'المدينة / المنطقة:', 'التفاصيل:', 'يمكنني مشاركة الصور عبر واتساب.']
    : ['Ölçü / alan (m²):', 'Adet:', 'İl / ilçe:', 'İhtiyaç / açıklama:', 'Fotoğrafları WhatsApp üzerinden paylaşabilirim.'];
  const msg = [intro, `${copy[kind]}: ${name}`, ...(page ? [page] : []), '', ...fields].join('\n');
  return `https://wa.me/905325674537?text=${encodeURIComponent(msg)}`;
}
