'use client';

import homepageDefaults from '../../../php-backend/api/homepage-text.json';
import homepageLocales from '../../../php-backend/api/homepage-text-locales.json';
import { useState, useEffect } from 'react';
import { 
  MessageCircle, 
  Mail, 
  Phone, 
  MapPin, 
  ArrowRight, 
  Linkedin, 
  Twitter, 
  Youtube,
  Globe,
  ArrowUpRight
} from 'lucide-react';
import { getCatalogGroups } from './catalogGroups';

const defaultInfo = {
  general: { siteName: 'By Boss Mimarlık Mobilya', tagline: 'Mimarlık ve Mobilya Çözümleri', logo: '' },
  contact: { email: 'info@bybossmimarlik.com', phone: '0 532 567 4537', address: 'Türkiye', whatsapp: '905325674537' },
  social: {
    instagram: 'https://www.instagram.com/bybossmimarlik',
    facebook: 'https://www.facebook.com/bybossmimarlik',
    linkedin: 'https://www.linkedin.com/in/by-boss-mimarl%C4%B1k-mobilya-dekorasyon-ltd-%C5%9Fti-222490454/',
    pinterest: 'https://tr.pinterest.com/bmobilyadekorasyonltdt/',
    homify: 'https://www.homify.com.tr/profesyoneller/10061014/by-boss-mimarlik-mobilya-dekorasyon-ltd-sti',
  },
  footer: { scripts: '', whatsappText: "WhatsApp'tan Yazın" }
};

function splitBrandName(name: string): [string, string] {
  const parts = (name || 'By Boss Mimarlık Mobilya').trim().split(' ');
  return [parts[0] || 'By', parts.slice(1).join(' ') || 'Boss Mimarlık Mobilya'];
}

const brandColors: Record<string, string> = {
  instagram: '#E4405F',
  facebook: '#1877F2',
  twitter: '#000000',
  youtube: '#FF0000',
  linkedin: '#0A66C2',
  pinterest: '#BD081C',
  homify: '#39936A',
};

const getSocialIcon = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes('facebook')) return (
    <svg viewBox="0 0 24 24" width={28} height={28} fill="none">
      <rect width="24" height="24" rx="5" fill="#1877F2"/>
      <path d="M15.217 10.014h-2.175v-1.42c0-.542.36-.669.613-.669.253 0 1.539.007 1.539.007V5.5l-2.12-.009C10.694 5.491 10.154 7.271 10.154 8.409v1.605H8.772v2.572h1.382V19h2.888v-6.414h1.947l.248-2.572z" fill="#fff"/>
    </svg>
  );
  if (l.includes('instagram')) return (
    <svg viewBox="0 0 24 24" width={28} height={28}>
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F58529"/>
          <stop offset="0.25" stopColor="#E4405F"/>
          <stop offset="0.5" stopColor="#D62976"/>
          <stop offset="0.75" stopColor="#962FBF"/>
          <stop offset="1" stopColor="#4F5BD5"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig-grad)"/>
      <circle cx="12" cy="12" r="5" fill="none" stroke="#fff" strokeWidth="1.2"/>
      <circle cx="17.5" cy="6.5" r="1.5" fill="#fff"/>
    </svg>
  );
  if (l === 'pinterest' || l === 'homify') {
    return <img src={l === 'pinterest' ? '/social/pinterest.svg' : '/social/homify.png'} alt="" width={24} height={24} className="rounded" />;
  }
  if (l.includes('linkedin')) return <Linkedin size={24} />;
  if (l.includes('twitter')) return <Twitter size={24} />;
  if (l.includes('youtube')) return <Youtube size={24} />;
  return <Globe size={24} />;
};

type FooterLink = { label: string; href: string };
type FooterMenu = {
  title?: string;
  label?: string;
  links?: { label?: string; name?: string; url?: string; href?: string }[];
  subitems?: FooterMenu['links'];
};

const footerCopy = {
  tr: {
    navigation: 'Altbilgi menüsü',
    corporate: 'Kurumsal',
    products: 'Ürün Kategorileri',
    about: 'Hakkımızda',
    services: 'Hizmetlerimiz',
    projects: 'Projelerimiz',
    references: 'Referanslar',
    blog: 'Blog',
    catalog: 'Tüm Ürünler',
    decking: 'Kompozit Deck',
    paint: 'Duvar Boyası ve Dekoratif Kaplamalar',
    description: 'İç mimari, özel üretim mobilya ve anahtar teslim dekorasyon. Konut, iş yeri, bahçe ve teraslar için tasarım, imalat ve uygulama.',
    quote: 'Projeniz için teklif alın',
    quoteDetail: 'Ölçülerinizi, fotoğraflarınızı ve ihtiyaçlarınızı paylaşın.',
    whatsapp: 'WhatsApp’tan Yazın',
    contactForm: 'İletişim Formu',
    directions: 'Yol Tarifi Alın',
  },
  en: {
    navigation: 'Footer navigation',
    corporate: 'Company',
    products: 'Product Categories',
    about: 'About Us',
    services: 'Our Services',
    projects: 'Our Projects',
    references: 'References',
    blog: 'Blog',
    catalog: 'All Products',
    decking: 'Composite Decking',
    paint: 'Wall Paint and Decorative Finishes',
    description: 'Interior design, bespoke furniture and turnkey renovation. Design, manufacturing and installation for homes, businesses, gardens and terraces.',
    quote: 'Get a quote for your project',
    quoteDetail: 'Share your dimensions, photos and project requirements.',
    whatsapp: 'Message Us on WhatsApp',
    contactForm: 'Contact Form',
    directions: 'Get Directions',
  },
  ar: {
    navigation: 'روابط تذييل الموقع',
    corporate: 'الشركة',
    products: 'فئات المنتجات',
    about: 'من نحن',
    services: 'خدماتنا',
    projects: 'مشاريعنا',
    references: 'عملاؤنا',
    blog: 'المدونة',
    catalog: 'جميع المنتجات',
    decking: 'أرضيات خارجية مركّبة',
    paint: 'دهانات الجدران والتشطيبات الزخرفية',
    description: 'تصميم داخلي وأثاث حسب الطلب وتجديد متكامل. تصميم وتصنيع وتركيب للمنازل والمنشآت التجارية والحدائق والتراسات.',
    quote: 'اطلب عرض سعر لمشروعك',
    quoteDetail: 'شارك معنا المقاسات والصور ومتطلبات المشروع.',
    whatsapp: 'راسلنا عبر واتساب',
    contactForm: 'نموذج التواصل',
    directions: 'احصل على الاتجاهات',
  },
};

const footerAnchors: Record<string, string> = {
  '#about': '/tarihce/',
  '#projects': '/projeler/',
  '#services': '/hizmetler/',
  '#products': '/urunler/',
};

function footerHref(raw: string, prefix: string) {
  if (!raw || raw === '#') return '';
  if (/^[a-z][a-z\d+.-]*:/i.test(raw) && !/^(https?:|tel:|mailto:)/i.test(raw)) return '';
  if (/^(tel:|mailto:)/i.test(raw)) return raw;
  try {
    const url = new URL(raw, 'https://bybossmimarlik.com');
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    if (!['bybossmimarlik.com', 'www.bybossmimarlik.com'].includes(url.hostname)) return url.href;
    const path = url.pathname.replace(/^\/(tr|en|ar)(?=\/|$)/, '') || '/';
    if (path === '/' && footerAnchors[url.hash]) return prefix + footerAnchors[url.hash];
    return prefix + path.replace(/\/?$/, '/') + url.search + url.hash;
  } catch {
    return '';
  }
}

export default function Footer({ navData: initialNavData, data: initialData, lang = 'tr' }: { navData?: FooterMenu[], data?: any, lang?: string }) {
  const [data] = useState<any>(initialData || defaultInfo);

  const general = { ...defaultInfo.general, ...(data?.general || {}) };
  const contact = { ...defaultInfo.contact, ...(data?.contact || {}) };
  const social = { ...defaultInfo.social, ...(data?.social || {}) };
  const footerExtras = { ...defaultInfo.footer, ...(data?.footer || {}) };

  const [brandFirst, brandSecond] = splitBrandName(general?.siteName || 'DECK KLİPS');
  // Use fixed year to prevent hydration mismatch (SSR build time vs client time)
  const [currentYear, setCurrentYear] = useState(2026);
  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = general?.logo ? (general.logo.startsWith('http') ? general.logo : `https://bybossmimarlik.com${general.logo.startsWith('/') ? '' : '/'}${general.logo}`) : '';

  const socialLinks = [
    { href: social?.instagram, label: 'Instagram' },
    { href: social.linkedin || defaultInfo.social.linkedin, label: 'LinkedIn' },
    { href: social?.facebook, label: 'Facebook' },
    { href: social.pinterest || defaultInfo.social.pinterest, label: 'Pinterest' },
    { href: social.homify, label: 'Homify' },
    { href: social?.twitter, label: 'Twitter' },
    { href: social?.youtube, label: 'YouTube' },
  ].filter(i => i.href);

  const copy = lang === 'en' ? footerCopy.en : lang === 'ar' ? footerCopy.ar : footerCopy.tr;
  const lp = lang === 'tr' ? '' : `/${lang}`;
  const catalogPath = `${lp}/urunler/`;
  const contactPath = `${lp}/#contact`;
  const whatsappHref = `https://wa.me/${(contact.whatsapp || defaultInfo.contact.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent((initialData?.homepageText?.whatsappMessage ?? (lang === 'en' || lang === 'ar' ? homepageLocales[lang].whatsappMessage : homepageDefaults.whatsappMessage)))}`;
  const phoneHref = `tel:${contact.phone.replace(/[^+0-9]/g, '')}`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`;
  const corporate: FooterLink[] = [
    { label: copy.about, href: `${lp}/tarihce/` },
    { label: copy.services, href: `${lp}/hizmetler/` },
    { label: copy.projects, href: `${lp}/projeler/` },
    { label: copy.references, href: `${lp}/referanslar/` },
    { label: copy.blog, href: `${lp}/blog/` },
  ];
  const products: FooterLink[] = [
    ...getCatalogGroups(lang).map(({ label, slug }) => ({ label, href: `${catalogPath}?kategori=${slug}` })),
    { label: copy.decking, href: `${catalogPath}?kategori=kompozit-zemin-kaplamalari` },
    { label: copy.paint, href: `${catalogPath}?kategori=duvar-boyasi-dekoratif-kaplamalar` },
    { label: lang === 'en' ? 'E-Catalogs' : lang === 'ar' ? 'الكتالوجات الإلكترونية' : 'E-Kataloglar', href: `${lp}/e-kataloglar/` },
    { label: copy.catalog, href: catalogPath },
  ];
  const knownLinks = new Set([...corporate, ...products].map(({ href }) => href));
  knownLinks.add(contactPath);
  const customMenus = (Array.isArray(initialNavData) ? initialNavData : []).flatMap((menu) => {
    const title = (menu.title || menu.label || '').trim();
    if (!title) return [];
    const links = (menu.links || menu.subitems || []).flatMap((link) => {
      const label = (link.label || link.name || '').trim();
      const href = footerHref(link.url || link.href || '', lp);
      if (!label || !href || knownLinks.has(href)) return [];
      knownLinks.add(href);
      return [{ label, href }];
    });
    return links.length ? [{ title, links }] : [];
  });
  const menuCols = [
    { title: copy.corporate, links: corporate },
    { title: copy.products, links: products },
    ...customMenus,
  ];
  const footerLinkClass = 'rounded-sm text-noir-700 hover:text-gold-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-600 transition-colors';
  const actionClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-600';

  return (
    <footer className="relative z-40 bg-transparent pt-12 pb-24 md:pb-10 overflow-hidden font-sans" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-[120px] translate-y-1/2 pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="mb-10 flex flex-col gap-5 rounded-2xl border border-gold-500/30 bg-gold-500/5 px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-noir-950 sm:text-2xl">{copy.quote}</h2>
            <p className="mt-1 text-sm text-noir-700">{copy.quoteDetail}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
               className={`${actionClass} border border-gold-700/60 bg-noir-950 text-white hover:bg-noir-800`}>
              <MessageCircle size={17} aria-hidden="true" />{copy.whatsapp}
            </a>
            <a href={contactPath} className={`${actionClass} border border-gold-600/40 bg-white/60 text-noir-950 hover:bg-gold-500/10`}>
              {copy.contactForm}<ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="mb-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          
          {/* Brand Info */}
          <div className="min-w-0 space-y-4 lg:col-span-3">
            <a href={lang === 'tr' ? '/' : `/${lang}/`} className="inline-block group">
                {general?.logo && !logoFailed ? (
                  <img 
                    src={logoUrl} 
                    alt={general?.siteName || 'Logo'} 
                    width={320} 
                    height={120} 
                    className={`site-brand-logo w-auto max-w-full h-24 md:h-32 object-contain filter drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-opacity duration-300 ${logoFailed ? 'opacity-0' : 'opacity-100'}`}
                    onError={() => setLogoFailed(true)}
                  />
                ) : (<div className="font-serif text-3xl font-bold uppercase tracking-tight">
                  <span className="text-noir-950">{brandFirst}</span>
                  <span className="gradient-text ml-2">{brandSecond}</span>
                </div>
              )}
            </a>
            
            <div className="flex flex-wrap items-center gap-4">
              {socialLinks.map((s) => {
                const color = brandColors[s.label.toLowerCase()] || '#666';
                return (
                  <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer"
                     className="w-12 h-12 shrink-0 rounded-full bg-white/5 border border-noir-950/10 flex items-center justify-center transition-all duration-300 hover:scale-110"
                     style={{ color }}
                     onMouseEnter={(e) => {
                       e.currentTarget.style.borderColor = color;
                       e.currentTarget.style.boxShadow = `0 0 20px ${color}30, 0 0 40px ${color}15`;
                     }}
                     onMouseLeave={(e) => {
                       e.currentTarget.style.borderColor = 'rgba(0,0,0,0.1)';
                       e.currentTarget.style.boxShadow = 'none';
                     }}>
                    {getSocialIcon(s.label)}
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label={copy.navigation} className="min-w-0 grid gap-7 sm:col-span-2 sm:grid-cols-2 lg:col-span-6">
            {menuCols.map((column) => (
              <div key={column.links[0].href}>
                <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-noir-950">
                  <span className="h-px w-6 shrink-0 bg-gold-500/60" aria-hidden="true" />
                  {column.title}
                </h2>
                <ul className="space-y-1">
                  {column.links.map(({ href, label }) => (
                    <li key={href}>
                      <a href={href} className={`${footerLinkClass} group inline-flex min-h-8 items-center gap-2 text-sm`}>
                        <ArrowRight size={12} aria-hidden="true" className="shrink-0 metal-gold-ink transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* Contact Details */}
          <div className="min-w-0 sm:row-start-1 sm:col-start-2 lg:col-span-3 lg:col-start-10">
            <h2 className="text-noir-950 font-bold uppercase tracking-wider text-xs mb-4 flex items-center gap-2">
              <span className="w-6 h-px bg-gold-500/50"></span>
              {lang === 'en' ? 'Get In Touch' : (lang === 'ar' ? 'اتصل بنا' : 'İletişime Geçin')}
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center metal-gold-ink shrink-0 group-hover:bg-gold-500 group-hover:text-noir-950 transition-all">
                  <Phone size={18} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase text-noir-600 font-bold tracking-tighter mb-1">{lang === 'en' ? 'Phone' : (lang === 'ar' ? 'هاتف' : 'Telefon')}</span>
                  <a href={phoneHref} className={`${footerLinkClass} break-words font-medium`} dir="ltr">
                    {contact.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center metal-gold-ink shrink-0 group-hover:bg-gold-500 group-hover:text-noir-950 transition-all">
                  <Mail size={18} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase text-noir-600 font-bold tracking-tighter mb-1">{lang === 'en' ? 'Email' : (lang === 'ar' ? 'بريد' : 'E-Posta')}</span>
                  <a href={`mailto:${contact.email}`} className={`${footerLinkClass} break-words font-medium`} dir="ltr">
                    {contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center metal-gold-ink shrink-0 group-hover:bg-gold-500 group-hover:text-noir-950 transition-all">
                  <MapPin size={18} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase text-noir-600 font-bold tracking-tighter mb-1">{lang === 'en' ? 'Address' : (lang === 'ar' ? 'عنوان' : 'Adres')}</span>
                  <span className="text-noir-700 text-sm leading-snug block">
                    {contact.address}
                  </span>
                  <a href={mapsHref} target="_blank" rel="noopener noreferrer" className={`${footerLinkClass} mt-1 inline-flex min-h-8 items-center gap-1 text-sm font-semibold`}>
                    {copy.directions}<ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="mb-10 border-t border-gold-500/20 pt-7">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-noir-950">
            <span className="h-px w-6 shrink-0 bg-gold-500/60" aria-hidden="true" />
            {copy.about}
          </h2>
          <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-noir-700 sm:max-w-5xl sm:text-base sm:leading-relaxed">
            {general.description?.trim() ? general.description : copy.description}
          </p>
        </section>

        {/* Divider */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-500/25 to-transparent mb-10" />

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-center items-center gap-4 md:gap-8">
          <p className="text-noir-600 text-sm text-center">
            © {currentYear} <span className="text-noir-700 font-semibold">{general.siteName}</span>. {lang === 'en' ? 'All Rights Reserved.' : (lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'Tüm Hakları Saklıdır.')}
          </p>
          <div className="flex items-center gap-8">
            <a href={lang === 'tr' ? '/gizlilik-politikasi' : `/${lang}/gizlilik-politikasi`} className="text-noir-600 hover:text-noir-950 text-xs uppercase tracking-widest transition-colors font-bold">
              {lang === 'en' ? 'Privacy' : (lang === 'ar' ? 'خصوصية' : 'Gizlilik')}
            </a>
            <a href={lang === 'tr' ? '/kullanim-sartlari' : `/${lang}/kullanim-sartlari`} className="text-noir-600 hover:text-noir-950 text-xs uppercase tracking-widest transition-colors font-bold">
              {lang === 'en' ? 'Terms' : (lang === 'ar' ? 'شروط' : 'Şartlar')}
            </a>
          </div>
        </div>
      </div>

      {/* ─── WhatsApp Floating Button (Responsive Premium) ─── */}
      <div className="fixed bottom-4 left-4 z-[60] sm:bottom-8 sm:left-8">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-0 sm:gap-4 p-1.5 sm:py-2.5 sm:pl-2.5 sm:pr-6 bg-noir-100/10 backdrop-blur-3xl border border-noir-950/10 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-green-500/40 hover:shadow-[0_20px_50px_rgba(34,197,94,0.2)] transition-all duration-500 group"
          aria-label="WhatsApp"
        >
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-noir-950 flex-shrink-0 shadow-[0_4px_15px_rgba(37,211,102,0.4)]">
            <MessageCircle size={22} className="sm:hidden" />
            <MessageCircle size={28} className="hidden sm:block" />
            <span className="absolute inset-0 rounded-full bg-green-500/40 animate-ping" style={{ animationDuration: '2.5s' }} />
          </div>
          <div className="hidden sm:flex flex-col pr-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-green-400 font-black leading-none mb-1">{lang === 'en' ? 'Customer Line' : (lang === 'ar' ? 'خط العملاء' : 'Müşteri Hattı')}</span>
            <span className="text-[14px] text-noir-950 font-bold">{footerExtras?.whatsappText || (lang === 'en' ? 'Need help?' : (lang === 'ar' ? 'هل تحتاج مساعدة؟' : 'Yardım mı lazım?'))}</span>
          </div>
        </a>
      </div>
    </footer>
  );
}
