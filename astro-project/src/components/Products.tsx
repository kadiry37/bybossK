'use client';

import { getCatalogGroups, getProductChildren, matchesCatalogGroup } from './catalogGroups';
import { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function Products({ data, lang = 'tr', isHomePage = false, settingsData }: { data?: any[], lang?: string, isHomePage?: boolean, settingsData?: any }) {
  const products: any[] = data || [];
  const suffix = lang === 'tr' ? '' : `_${lang}`;

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        const target = document.getElementById('products');
        if (target) {
          const headerOffset = 120;
          // Use absolute position relative to body
          const rect = target.getBoundingClientRect();
          const absoluteTop = rect.top + window.pageYOffset;
          const offsetPosition = absoluteTop - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 350);
      setShouldScroll(false);
      return () => clearTimeout(timer);
    }
  }, [currentPage, shouldScroll]);
  const itemsPerPage = 12;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const kategori = params.get('kategori');
      if (kategori) {
        setActiveCategory(kategori);
      }
    }
  }, []);

  const catalogGroups = getCatalogGroups(lang);
  const [parentSlug, childSlug] = activeCategory.split('/');
  const selectedGroup = catalogGroups.find((group) => group.slug === parentSlug);
  const parentGroup = selectedGroup ?? catalogGroups.find((group) => group.categories.includes(parentSlug));
  const subcategories = parentGroup
    ? getProductChildren(parentGroup.slug, lang).flatMap((child) => {
        const product = products.find((item) =>
          matchesCatalogGroup(parentGroup, item) && matchesCatalogGroup(child, item));
        return product ? [{ ...child, label: child.label ?? product.categoryName ?? child.slug.replace(/-/g, ' ') }] : [];
      })
    : [];
  const selectedChild = subcategories.find(({ slug }) => slug === childSlug);

  const query = searchTerm.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeCategory === 'all' || (selectedGroup ? matchesCatalogGroup(selectedGroup, product) : product.category === activeCategory);
    const matchesSearch = [product.name, product.seriesLabel].some(
      (value) => typeof value === 'string' && value.toLowerCase().includes(query)
    );
    return matchesCategory && (!selectedChild || matchesCatalogGroup(selectedChild, product)) && (!query || matchesSearch);
  });
  const searchLabel = lang === 'ar' ? 'ابحث باسم المنتج أو رمزه' : lang === 'en' ? 'Search by product name or code' : 'Ürün adı veya koduyla ara';

  // Reset page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchTerm]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  
  const firstItem = isHomePage ? 0 : (currentPage - 1) * itemsPerPage;
  const displayItems = filteredProducts.slice(firstItem, firstItem + itemsPerPage);

  return (
    <section id="products" className="py-10 lg:py-14 bg-white/80 relative overflow-hidden" suppressHydrationWarning>
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-7 lg:mb-9">
          <span className="inline-block px-4 py-2 border border-gold-500/30 metal-gold-ink text-sm font-medium tracking-widest uppercase mb-3">
            {lang === 'en' ? 'Our Products' : (lang === 'ar' ? 'منتجاتنا' : 'Ürünlerimiz')}
          </span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-noir-950 mb-3 uppercase">
            {isHomePage ? (
              lang === 'ar' ? (
                <><span className="gradient-text">منتجاتنا</span> المميزة</>
              ) : (
                <>{lang === 'en' ? 'Featured' : 'Öne Çıkan'} <span className="gradient-text">{lang === 'en' ? 'Products' : 'Ürünlerimiz'}</span></>
              )
            ) : settingsData?.general?.productsPageTitle ? (
              settingsData.general.productsPageTitle
            ) : (
              <><span>{lang === 'en' ? 'FURNITURE' : lang === 'ar' ? 'الأثاث' : 'MOBİLYA'}</span><span className="gradient-text ms-4">{lang === 'en' ? 'Models' : (lang === 'ar' ? 'موديلات' : 'Modelleri')}</span></>
            )}
          </h2>
          <p className="text-noir-700 text-lg max-w-2xl mx-auto">
            {settingsData?.general?.productsPageDesc ? (
              settingsData.general.productsPageDesc
            ) : (
              lang === 'en' ? 'Superior customized furniture and architectural designs for your projects.' : (lang === 'ar' ? 'تصاميم معمارية وأثاث مخصص لمشاريعك.' : 'Projeleriniz için en yüksek kaliteli özel tasarım mobilya ve mimari çözümler.')
            )}
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-6 flex-wrap">
          <button 
            onClick={() => setActiveCategory('all')} 
            className={`px-6 py-2 text-sm font-medium transition-all duration-300 border uppercase ${activeCategory === 'all' ? 'bg-gold-500 text-noir-900 border-gold-500' : 'bg-transparent text-noir-700 border-noir-950/15'}`}
          >
            {lang === 'en' ? 'All' : (lang === 'ar' ? 'الكل' : 'Tümü')}
          </button>
          {catalogGroups.map(({ slug: catSlug, label }) => (
            <button 
              key={catSlug} 
              onClick={() => setActiveCategory(catSlug)} 
              className={`px-6 py-2 text-sm font-medium transition-all duration-300 border uppercase ${parentGroup?.slug === catSlug ? 'bg-gold-500 text-noir-900 border-gold-500' : 'bg-transparent text-noir-700 border-noir-950/15'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {!isHomePage && parentGroup && subcategories.length > 0 && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {subcategories.map(({ slug, label }) => (
              <button
                key={slug}
                type="button"
                aria-pressed={childSlug === slug}
                onClick={() => setActiveCategory(childSlug === slug ? parentGroup.slug : `${parentGroup.slug}/${slug}`)}
                className={`rounded border px-4 py-2 text-sm ${childSlug === slug ? 'border-gold-500 bg-gold-500 text-noir-900' : 'border-noir-950/15 text-noir-700'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {!isHomePage && (
          <label className="mx-auto mb-8 block max-w-lg text-noir-950">
            <span className="mb-2 block text-sm font-semibold">{searchLabel}</span>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded border border-noir-950/30 bg-white px-4 py-3"
            />
          </label>
        )}

        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
            {displayItems.map((product, index) => {
              const isLCP = index < 2; // İlk 2 ürün LCP için kritik (mobil/tablet)
              const cleanName = (product[`name${suffix}`] || product.name || 'Ürün').trim().replace(/[\r\n\u200B]/g, ' ');
              const catLabel = (product.categoryName || (product.category || 'genel').replace(/-/g, ' ')).trim().replace(/[\r\n\u200B]/g, '');
              const shortDesc = (product[`shortDescription${suffix}`] || product.shortDescription || 'Profesyonel montaj çözümleri için yüksek dayanımlı deck klipsi.').trim().replace(/[\r\n\u200B]/g, ' ');
              const priceSafe = product.price ? String(product.price).trim().replace(/[\r\n\u200B]/g, '') : null;
              
              return (
                <a 
                  href={`/${lang}/urun/${product.slug}/`}
                  key={`${product.id}-${index}`} 
                  className="card-hover bg-white/80 border border-noir-950/15 p-3 lg:p-4 rounded-xl relative flex flex-col h-full group cursor-pointer"
                >
                  {product.stock_status === 'in_stock' && (
                    <span className="absolute top-4 right-4 bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] px-2 py-1 uppercase tracking-widest font-bold z-20">
                      {lang === 'en' ? 'In Stock' : (lang === 'ar' ? 'في المخزون' : 'Stokta')}
                    </span>
                  )}
                  
                  <div className="relative w-full aspect-[16/10] shrink-0 mb-3 overflow-hidden rounded-lg bg-white/80 border border-noir-950/15">
                    <img 
                      src={product.mainImage && product.mainImage.length > 5 ? product.mainImage : 'https://bybossmimarlik.com/uploads/placeholder.jpg'} 
                      alt={cleanName}
                      width="600"
                      height="375"
                      className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${(!product.mainImage || product.mainImage.length < 5) ? 'opacity-20 grayscale' : ''}`}
                      loading={(isLCP || index < 1) ? "eager" : "lazy"}
                      fetchPriority={(isLCP || index < 1) ? "high" : "low"}
                      decoding="async"
                    />
                    {product.priceQuantity && (
                       <div className="absolute top-0 left-0 bg-gold-500 text-noir-950 px-4 py-2 rounded-br-2xl text-xs font-black uppercase tracking-widest shadow-[0_0_25px_rgba(201,169,98,0.8)] animate-pulse flex items-center gap-1.5 z-10">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                          <span>{product.priceQuantity}</span>
                       </div>
                    )}
                  </div>

                  <div className="metal-gold-ink text-[10px] mb-2 uppercase tracking-widest font-black">
                    {catLabel}
                  </div>
                  <h3 className="text-base lg:text-lg font-bold text-noir-950 mb-2 leading-tight group-hover:text-gold-700 transition-colors">
                    {cleanName}
                  </h3>
                  <div className="text-noir-700 text-sm mb-3 line-clamp-2 flex-grow">
                    {shortDesc}
                  </div>
                  
                  <div className="flex flex-wrap justify-between items-center gap-2 mt-auto border-t border-noir-950/10 pt-3">
                    <span className="text-xl font-bold text-noir-950 flex flex-col">
                      {priceSafe ? (
                        <>
                          <div className="flex items-baseline gap-1">
                            <span className="metal-gold-ink">{priceSafe}</span>
                            <span className="text-xs font-normal text-noir-600 ml-1">TL</span>
                          </div>
                        </>
                      ) : (
                        <span className="text-gold-700 text-xs font-semibold uppercase tracking-wider">{lang === 'en' ? 'Get Price' : (lang === 'ar' ? 'احصل على عرض سعر' : 'Fiyat Bilgisi Alın')}</span>
                      )}
                      {product.priceQuantity && (
                        <span className="text-xs text-gold-700 uppercase tracking-widest font-semibold mt-0.5">{product.priceQuantity}</span>
                      )}
                    </span>
                    <div 
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-gold-500/10 metal-gold-ink group-hover:bg-gold-500 group-hover:text-noir-900 transition-all rounded-lg text-xs font-bold uppercase tracking-wider"
                    >
                      {lang === 'en' ? 'Details' : (lang === 'ar' ? 'تفاصيل' : 'İncele')}
                      <ArrowUpRight size={14} />
                    </div>
                  </div>
                </a>
              );
            })}
          {filteredProducts.length === 0 && products.length > 0 && (
            <div className="col-span-full py-10 text-center border border-dashed border-noir-950/10 rounded-3xl">
               <p className="text-noir-700">{lang === 'en' ? 'No products found in this category.' : (lang === 'ar' ? 'لم يتم العثور على منتجات في هذه الفئة.' : 'Bu kategoride henüz ürün bulunamadı.')}</p>
            </div>
          )}
        </div>

        {/* Pagination Controls - ONLY ON PRODUCT PAGE */}
        {!isHomePage && totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-2 mt-8">
            {/* ... pagination buttons ... */}
            <button
              onClick={() => {
                setCurrentPage(p => Math.max(1, p - 1));
                setShouldScroll(true);
              }}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-noir-950/15 rounded-lg text-noir-700 disabled:opacity-50 hover:bg-white/80 transition-colors"
            >
              {lang === 'en' ? 'Previous' : (lang === 'ar' ? 'السابق' : 'Önceki')}
            </button>
            
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setCurrentPage(i + 1);
                    setShouldScroll(true);
                  }}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                    currentPage === i + 1 
                      ? 'bg-gold-500 text-noir-900 font-bold' 
                      : 'border border-noir-950/15 text-noir-700 hover:bg-white/80'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setCurrentPage(p => Math.min(totalPages, p + 1));
                setShouldScroll(true);
              }}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-noir-950/15 rounded-lg text-noir-700 disabled:opacity-50 hover:bg-white/80 transition-colors"
            >
              {lang === 'en' ? 'Next' : (lang === 'ar' ? 'التالي' : 'Sonraki')}
            </button>
          </div>
        )}

        {/* View All Button - ONLY ON HOME PAGE */}
        {isHomePage && (
          <div className="flex justify-center mt-8">
            <a 
              href={`/${lang}/urunler/`}
              className="px-10 py-4 bg-transparent border border-gold-500 metal-gold-ink font-bold uppercase tracking-widest hover:bg-gold-500 hover:text-noir-950 transition-all duration-300 rounded-xl flex items-center gap-3"
            >
              {lang === 'en' ? 'View All Products' : (lang === 'ar' ? 'عرض جميع المنتجات' : 'Tüm Ürünleri Görüntüle')}
              <ArrowUpRight size={20} />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
