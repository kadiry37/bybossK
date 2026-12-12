'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import homepageDefaults from '../../../php-backend/api/homepage-text.json';

// Yardımcı fonksiyon: Resim yollarını tam URL'e çevirir
const getFullUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const clean = path.startsWith('/') ? path : '/' + path;
  return `https://bybossmimarlik.com${clean}`;
};

interface Props {
  data?: any;
  settingsData?: any;
  lang?: string;
}

const defaultHero = {
  title: 'By Boss Mimarlık Mobilya',
  subtitle: 'Profesyonel Mimarlık ve Özel Tasarım Mobilya Çözümleri. Estetik, Tasarım ve Kalite Bir Arada.',
  buttonText: 'Ürünleri Keşfet',
  buttonLink: '/urunler',
  videoUrl: '',
  images: [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=80',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80'
  ],
  stats: [
    { value: '500+', label: 'Mutlu Müşteri' },
    { value: '10+', label: 'Yıllık Deneyim' },
    { value: '50+', label: 'Ürün Çeşidi' }
  ]
};

function extractYoutubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function splitBrandName(name: string): [string, string] {
  const parts = (name || 'By Boss Mimarlık Mobilya').trim().split(/\s+/);
  return [parts[0] || 'By', parts.slice(1).join(' ') || 'Boss Mimarlık Mobilya'];
}

export default function Hero({ data, settingsData, lang = 'tr' }: Props = {}) {
  const suffix = lang === 'tr' ? '' : `_${lang}`;
  const phone = settingsData?.contact?.phone || data?.contact?.phone || '0 532 567 4537';

  const logoPath = settingsData?.general?.logo || '';
  const logoUrl = logoPath ? (logoPath.startsWith('http') ? logoPath : `https://bybossmimarlik.com${logoPath.startsWith('/') ? '' : '/'}${logoPath}`) : '';

  const heroData = (() => {
    if (!data) return defaultHero;
    const d = data?.hero ?? data;
    if (!d || !d.title) return defaultHero;
    return {
      title: (d[`title${suffix}`] && d[`title${suffix}`].trim()) || (d.title && d.title.trim()) || defaultHero.title,
      subtitle: (d[`subtitle${suffix}`] && d[`subtitle${suffix}`].trim()) || (d.subtitle && d.subtitle.trim()) || defaultHero.subtitle,
      buttonText: (d[`buttonText${suffix}`] && d[`buttonText${suffix}`].trim()) || (d.buttonText && d.buttonText.trim()) || defaultHero.buttonText,
      buttonLink: (d.buttonLink && d.buttonLink.trim()) || defaultHero.buttonLink,
      videoUrl: d.videoUrl || '',
      images: (d.images && Array.isArray(d.images) && d.images.length > 0 && d.images.some((i: string) => i))
        ? d.images.map((i: string) => i ? getFullUrl(i) : '')
        : defaultHero.images,
      stats: (d.stats && Array.isArray(d.stats) && d.stats.length > 0 && d.stats.some((s: any) => s.value && s.value.trim()))
        ? d.stats.filter((s: any) => s.value && s.value.trim())
        : defaultHero.stats
    };
  })();

  const videoId = extractYoutubeId(heroData.videoUrl);
  const homepage: typeof homepageDefaults = { ...homepageDefaults, ...data?.homepage };
  const stats = lang === 'tr' ? [
    { value: homepage.stat1Value, label: homepage.stat1Label },
    { value: homepage.stat2Value, label: homepage.stat2Label },
    { value: homepage.stat3Value, label: homepage.stat3Label },
    { value: homepage.stat4Value, label: homepage.stat4Label },
  ] : heroData.stats;
  const [brandFirst, brandSecond] = splitBrandName(heroData.title);
  const [videoOpen, setVideoOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const cubeRunning = motionOverride ?? !reduceMotion;
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  const img0 = heroData.images[0] || defaultHero.images[0];
  const img1 = heroData.images[1] || img0;
  const img3 = heroData.images[3] || img0;
  const img4 = heroData.images[4] || img1;

  return (
    <>
    <section className="hero relative py-5 lg:py-7 overflow-hidden bg-transparent">
      <div className="h-bg absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="h-grid absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.02) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
            maskImage: 'radial-gradient(ellipse 80% 65% at 50% 50%, black 10%, transparent 65%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 65% at 50% 50%, black 10%, transparent 65%)'
          }}
        />
        {/* Desktop: 3D cube hero */}
        <div className="hidden lg:block">
          <div className="h-orb h-orb-1 absolute w-[650px] h-[650px] rounded-full bg-gold-500/10 blur-[110px] -top-[20%] -right-[10%] animate-orb-float-1" />
          <div className="h-orb h-orb-2 absolute w-[500px] h-[500px] rounded-full bg-gold-600/5 blur-[110px] -bottom-[15%] -left-[10%] animate-orb-float-2" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[730px] h-[730px] border border-gold-500/3 rounded-full animate-rotate-slow-reverse" style={{ perspective: '2500px', WebkitPerspective: '2500px' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-gold-600 rounded-full shadow-[0_0_7px_rgba(195,150,60,0.5)]" />
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] border border-dashed border-gold-500/5 rounded-full animate-rotate-slow" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/90" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-4 lg:gap-7 items-center">

          <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1 max-w-2xl mx-auto lg:mx-0">

            <div className="flex items-center gap-3 mb-3">
              <span className="h-px w-8 bg-gold-500/40 hidden lg:block"></span>
              <span className="metal-gold-ink text-[12px] font-bold tracking-[0.2em] uppercase bg-gold-500/10 px-4 py-1.5 rounded-full border border-gold-500/20">
                {lang === 'en' ? 'Premium Design Solutions' : (lang === 'ar' ? 'تصاميم ممتازة' : homepage.eyebrow)}
              </span>
            </div>

            <h1
              className={`font-fh ${lang !== 'tr' ? 'text-3xl md:text-4xl xl:text-5xl' : 'text-2xl md:text-3xl xl:text-4xl'} font-bold leading-[1.02] mb-4 select-none tracking-tight uppercase`}
            >
              <>{lang === 'tr' ? <><span className="hero-brand-gold">{homepage.titleGold}</span>{' '}<span className="hero-brand-silver">{homepage.titleSilver}</span></> : <><span className="hero-brand-gold block">{brandFirst}</span><span className="hero-brand-silver block">{brandSecond}</span></>}</>
            </h1>

            <p className="text-noir-700 text-base md:text-lg font-fh font-normal mb-5 max-w-lg">
              {lang === 'tr' ? homepage.subtitle : heroData.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto relative z-30 lg:justify-start">
              <a
                href={lang === 'tr' ? '#project-contact' : heroData.buttonLink}
                className="group relative overflow-hidden bg-gold-500 px-6 sm:px-8 py-3.5 rounded-xl flex items-center justify-center gap-3 shadow-[0_20px_40px_-10px_rgba(195,150,60,0.3)] transition-all hover:-translate-y-1"
              >
                <span className="text-noir-950 font-bold uppercase text-sm tracking-wider relative z-10">
                   {lang === 'tr' ? homepage.buttonText : heroData.buttonText}
                </span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-noir-950 transition-transform group-hover:translate-x-1 relative z-10"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </a>

              {lang === 'tr' ? <a href="/projeler/?kategori=bahce-teras-ve-kaplama" className="flex items-center justify-center rounded-xl border border-noir-950/20 px-6 py-3.5 font-bold text-noir-950 hover:bg-white">{homepage.secondaryText}</a> : videoId && (
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="flex items-center justify-center gap-4 group px-8 py-4 bg-white/5 hover:bg-white/10 border border-noir-950/10 rounded-xl transition-all"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-gold-500"><polygon points="8,5 20,12 8,19"/></svg>
                  <span className="text-noir-950 font-bold uppercase text-[12px] tracking-widest">
                    {lang === 'en' ? 'Watch Video' : (lang === 'ar' ? 'شاهد الفيديو' : 'Videoyu İzleyin')}
                  </span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-4 md:gap-x-8 mt-6 pt-4 border-t border-noir-950/10 w-full justify-center lg:justify-start">
              {stats.map((stat: any, idx: number) => (
                <div key={idx} className="relative group cursor-default">
                  <div className="text-2xl md:text-3xl font-fh font-bold leading-none tabular-nums text-noir-950 group-hover:text-[var(--metal-gold-ink)] transition-colors">
                     {stat.value}
                  </div>
                  <div className="text-noir-700 text-xs leading-snug uppercase tracking-wider font-bold mt-1.5">
                     {stat.label}
                  </div>
                  <div className="absolute -bottom-2 left-0 w-0 h-0.5 bg-gold-500 group-hover:w-full transition-all duration-700" />
                </div>
              ))}
            </div>
          </div>

          {/* 3D Cube */}
          <div className="hero-cube-stage relative order-1 lg:order-2">
            <div className="cube-wrapper relative z-20">
              <div className="hero-cube relative animate-rotate-cube" data-motion={motionOverride === null ? 'auto' : motionOverride ? 'running' : 'paused'}>
                  <div className="cube-face cube-front absolute inset-0 border border-noir-950/10 flex flex-col overflow-hidden">
                    <div className="flex-1 min-h-0 relative">
                      <img src={img0} alt={heroData.title} loading="eager" decoding="async" width="440" height="440" className="w-full h-full object-cover opacity-100" />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/90 to-transparent opacity-60" />
                    </div>
                    <div className="hero-cube-caption">
                      <div className="hero-cube-title font-bold font-fh uppercase tracking-wider">{brandFirst} {brandSecond}</div>
                      <div className="hero-cube-subtitle mt-1 uppercase tracking-wider">{lang === 'en' ? 'Premium Design Solutions' : (lang === 'ar' ? 'تصاميم ممتازة' : 'Premium Tasarım Çözümleri')}</div>
                    </div>
                  </div>
                  <div className="cube-face cube-right absolute inset-0 border border-noir-950/10 flex flex-col overflow-hidden">
                    <div className="flex-1 min-h-0 relative">
                      <img src={img1} alt={heroData.title} loading="eager" decoding="async" width="440" height="440" className="w-full h-full object-cover opacity-100" />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/90 to-transparent opacity-60" />
                    </div>
                    <div className="hero-cube-caption">
                      <div className="hero-cube-title font-bold font-fh uppercase tracking-wider">{lang === 'en' ? 'Superior Quality' : (lang === 'ar' ? 'جودة فائقة' : 'Üstün Kalite')}</div>
                      <div className="hero-cube-subtitle mt-1 uppercase tracking-wider">{lang === 'en' ? 'TSE Certified' : (lang === 'ar' ? 'معتمد من TSE' : 'TSE Belgeli')}</div>
                    </div>
                  </div>
                  <div className="cube-face cube-back absolute inset-0 border border-noir-950/10 flex flex-col overflow-hidden">
                    <img src="/hero-by-boss-logo-1024.webp" alt="By Boss Mimarlık" width="1024" height="1024" decoding="async" className="h-full w-full object-contain" />
                  </div>
                  <div className="cube-face cube-left absolute inset-0 border border-noir-950/10 flex flex-col overflow-hidden">
                    <div className="flex-1 min-h-0 relative">
                      <img src={img3} alt={heroData.title} loading="eager" decoding="async" width="440" height="440" className="w-full h-full object-cover opacity-100" />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/90 to-transparent opacity-60" />
                    </div>
                    <div className="hero-cube-caption">
                      <div className="hero-cube-title font-bold font-fh uppercase tracking-wider">{lang === 'en' ? 'Fast Installation' : (lang === 'ar' ? 'تركيب سريع' : 'Hızlı Montaj')}</div>
                      <div className="hero-cube-subtitle mt-1 uppercase tracking-wider">{lang === 'en' ? 'Professional Team' : (lang === 'ar' ? 'فريق محترف' : 'Profesyonel Ekip')}</div>
                    </div>
                  </div>
                  <div className="cube-face cube-top absolute inset-0 border border-noir-950/10 flex flex-col overflow-hidden">
                    <div className="flex-1 min-h-0 relative">
                      <img src={img4} alt={heroData.title} loading="eager" decoding="async" width="440" height="440" className="w-full h-full object-cover opacity-100" />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/90 to-transparent opacity-60" />
                    </div>
                    <div className="hero-cube-caption">
                      <div className="hero-cube-title font-bold font-fh uppercase tracking-wider">{lang === 'en' ? 'Global Reach' : (lang === 'ar' ? 'تغطية عالمية' : 'Global Erişim')}</div>
                      <div className="hero-cube-subtitle mt-1 uppercase tracking-wider">{lang === 'en' ? 'Projects Across 50+ Cities' : (lang === 'ar' ? 'مشاريع في أكثر من 50 مدينة' : '50+ Şehirde Uygulama')}</div>
                    </div>
                  </div>
                  <div className="cube-face cube-bottom absolute inset-0 border border-noir-950/10 flex flex-col overflow-hidden">
                    <div className="flex-1 relative flex flex-col items-center justify-center p-4 sm:p-6">
                      <div className="hero-cube-contact-label font-bold text-[14px] font-fh uppercase tracking-wider mb-2">{lang === 'en' ? 'Contact Us' : (lang === 'ar' ? 'اتصل بنا' : 'Bize Ulaşın')}</div>
                      <div dir="ltr" className="hero-cube-contact-phone font-bold">{phone}</div>
                    </div>
                  </div>
                </div>
              <div className="absolute bottom-[-42px] left-1/2 -translate-x-1/2 w-[220px] h-[60px] bg-gold-500/5 blur-[20px] rounded-[100%] pointer-events-none" />
            </div>
            <button type="button" className="hero-cube-motion" onClick={() => setMotionOverride(!cubeRunning)}>
              {cubeRunning ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              {cubeRunning
                ? (lang === 'en' ? 'Pause rotation' : lang === 'ar' ? 'إيقاف الدوران' : 'Dönüşü duraklat')
                : (lang === 'en' ? 'Rotate cube' : lang === 'ar' ? 'تدوير المكعب' : 'Küpü döndür')}
            </button>
          </div>


        </div>
      </div>

      <style>{`
        .hero-cube-stage {
          --hero-cube-size: clamp(162px, 53vw, 230px);
          --hero-cube-depth: calc(var(--hero-cube-size) / 2);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 0;
          padding-top: calc(var(--hero-cube-size) * .24 + 8px);
          gap: calc(var(--hero-cube-size) * .24 + 8px);
        }
        .cube-wrapper {
          width: var(--hero-cube-size);
          height: var(--hero-cube-size);
          flex-shrink: 0;
          -webkit-perspective: 1200px;
          perspective: 1200px;
          -webkit-perspective-origin: center;
          perspective-origin: center;
        }
        .hero-cube {
          width: 100%;
          height: 100%;
          -webkit-transform-style: preserve-3d;
          transform-style: preserve-3d;
          transform: rotateX(-15deg) rotateY(-24deg);
        }
        .animate-rotate-cube { animation: heroCubeSpin 22s linear infinite; }
        .hero-cube[data-motion="paused"] { animation-play-state: paused; }
        .hero-cube-motion {
          position: relative;
          z-index: 30;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border-radius: 999px;
          border: 1px solid #a98542;
          padding: 6px 14px;
          background: #252525;
          color: #f7dc94;
          font-size: 12px;
          font-weight: 600;
        }
        .hero-cube-motion:focus-visible { outline: 2px solid #a98542; outline-offset: 3px; }
        .hero-cube-contact-label { color: #e3e6ed; }
        .hero-cube-contact-phone { color: #f5d38a; font-size: clamp(14px, 3.5vw, 18px); white-space: nowrap; }
        .animate-rotate-slow { animation: rotateSlow 36s linear infinite; }
        .animate-rotate-slow-reverse { animation: rotateSlow 52s linear infinite reverse; }
        .animate-pulse-slow { animation: pulseSlow 4s ease-in-out infinite; }
        .animate-orb-float-1 { animation: oF1 22s ease-in-out infinite; }
        .animate-orb-float-2 { animation: oF2 28s ease-in-out infinite; }
        @keyframes oF1 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-30px,40px) scale(1.06)} 66%{transform:translate(20px,-22px) scale(0.94)} }
        @keyframes oF2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(40px,-30px) scale(1.07)} }
        @keyframes heroCubeSpin { from{transform:rotateX(-15deg) rotateY(-24deg)} to{transform:rotateX(-15deg) rotateY(336deg)} }
        @keyframes rotateSlow { from{transform:rotateX(60deg) rotateZ(0deg)} to{transform:rotateX(60deg) rotateZ(360deg)} }
        .hero-cube > .cube-face {
          width: 100%;
          height: 100%;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden; background: rgba(10,10,10,0.95); border: 1px solid rgba(255,255,255,0.1); }
        .hero-cube > .cube-face img {
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
        }
        @media (max-width: 767px) {
          .hero-cube .hero-cube-caption { padding: .5rem .65rem; }
          .hero-cube .hero-cube-title { font-size: .65rem; line-height: 1.2; }
          .hero-cube .hero-cube-subtitle { font-size: .56rem; line-height: 1.2; }
        }
        @media (min-width: 768px) {
          .hero-cube-stage { --hero-cube-size: 300px; }
          .cube-wrapper { -webkit-perspective: 2500px; perspective: 2500px; }
        }
        .hero-cube .cube-front { transform: translateZ(var(--hero-cube-depth)); }
        .hero-cube .cube-back { transform: rotateY(180deg) translateZ(var(--hero-cube-depth)); }
        .hero-cube .cube-right { transform: rotateY(90deg) translateZ(var(--hero-cube-depth)); }
        .hero-cube .cube-left { transform: rotateY(-90deg) translateZ(var(--hero-cube-depth)); }
        .hero-cube .cube-top { transform: rotateX(90deg) translateZ(var(--hero-cube-depth)); }
        .hero-cube .cube-bottom { transform: rotateX(-90deg) translateZ(var(--hero-cube-depth)); }
        @media (prefers-reduced-motion: reduce) {
          .hero-cube[data-motion="auto"] { animation-play-state: paused; }
        }
      `}</style>
    </section>

      {videoOpen && videoId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm" onClick={() => setVideoOpen(false)}>
          <div className="relative w-full max-w-4xl mx-4 aspect-video bg-white/90 rounded-2xl overflow-hidden shadow-2xl border border-noir-950/15" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setVideoOpen(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90/80 border border-noir-950/20 flex items-center justify-center text-noir-950 hover:bg-gold-500 hover:border-gold-500 hover:text-noir-950 transition-all"
            >
              <X size={20} />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </>
  );
}

