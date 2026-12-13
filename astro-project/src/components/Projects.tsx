'use client';

import { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { getProjectGroups, getProjectSubgroups, matchesProjectGroup } from './catalogGroups';

export default function Projects({ data, lang = 'tr', isHomePage = false }: { data?: any[], lang?: string, isHomePage?: boolean }) {
  const projects: any[] = data || [];

  const [activeCategory, setActiveCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [isTitleVisible, setIsTitleVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  const itemsPerPage = 12;

  const categories = [
    { id: 'all', label: lang === 'en' ? 'All' : lang === 'ar' ? 'الكل' : 'Tümü' },
    ...getProjectGroups(lang).filter((group) => projects.some((project) => matchesProjectGroup(group, project))),
  ];

  const subgroups = getProjectSubgroups(lang);
  const activeSubgroup = subgroups.find(({ id }) => id === activeCategory);
  const parentCategory = activeSubgroup?.parent ?? activeCategory;
  const selectedGroup = getProjectGroups(lang).find(({ id }) => id === parentCategory);
  const visibleSubgroups = isHomePage ? [] : subgroups.filter(({ parent, projectIds }) => (
    parent === parentCategory &&
    projects.some((project) => projectIds.includes(Number(project.id)))
  ));

  useEffect(() => {
    if (!isHomePage) {
      const category = new URLSearchParams(window.location.search).get('kategori');
      if (category && [...getProjectGroups(lang), ...getProjectSubgroups(lang)].some(({ id }) => id === category)) {
        setActiveCategory(category);
      }
    }
  }, [isHomePage, lang]);

  // Pagination Scroll Effect
  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        const target = document.getElementById('projects');
        if (target) {
          const headerOffset = 120;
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

  useEffect(() => {
    if (!titleRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsTitleVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(titleRef.current);
    return () => observer.disconnect();
  }, []);

  const filteredProjects =
    activeCategory === 'all'
      ? projects
      : projects.filter((project) => (
          selectedGroup && matchesProjectGroup(selectedGroup, project) &&
          (!activeSubgroup || activeSubgroup.projectIds.includes(Number(project.id)))
        ));

  // Reset page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const displayItems = isHomePage
    ? [
        ...filteredProjects.filter((project) => project.featured),
        ...filteredProjects.filter((project) => !project.featured),
      ].slice(0, 12)
    : filteredProjects.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <section id="projects" ref={sectionRef} className="py-10 lg:py-14 bg-white/80 relative overflow-hidden">
      <style>{`
        .project-title-el {
          opacity: 0;
          transform: translateY(40px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .project-title-visible .project-title-el {
          opacity: 1;
          transform: translateY(0);
        }
        .project-title-visible .project-title-el:nth-child(1) { transition-delay: 0s; }
        .project-title-visible .project-title-el:nth-child(2) { transition-delay: 0.15s; }
        .project-title-visible .project-title-el:nth-child(3) { transition-delay: 0.3s; }
      `}</style>
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, #c9a962 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div ref={titleRef} className={`text-center mb-8 ${isTitleVisible ? 'project-title-visible' : ''}`}>
          <span className="project-title-el inline-block px-4 py-2 border border-gold-500/30 metal-gold-ink text-sm font-medium tracking-widest uppercase mb-3">
            {lang === 'en' ? 'Portfolio' : (lang === 'ar' ? 'محفظة' : 'Portfölyo')}
          </span>
          <h2 className="project-title-el font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-noir-950 mb-6 uppercase">
            {isHomePage ? (lang === 'en' ? 'Featured' : (lang === 'ar' ? 'متميز' : 'Öne Çıkan')) : (lang === 'en' ? 'All' : (lang === 'ar' ? 'جميع' : 'Tüm'))} <span className="gradient-text">{lang === 'en' ? 'Projects' : (lang === 'ar' ? 'المشاريع' : 'Projeler')}</span>
          </h2>
          <p className="project-title-el text-noir-700 text-lg max-w-2xl mx-auto">
            {lang === 'en' ? 'Each of our projects is a reflection of unique vision and flawless craftsmanship.' : (lang === 'ar' ? 'كل مشروع من مشاريعنا هو انعكاس للرؤية الفريدة والحرفية التي لا تشوبها شائبة.' : 'Her projemiz, benzersiz vizyonun ve kusursuz işçiliğin bir yansımasıdır.')}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-6">
          {categories.map((cat) => (
            <button key={cat.id} aria-pressed={parentCategory === cat.id} onClick={() => setActiveCategory(cat.id)} className={`px-6 py-3 text-sm font-medium transition-all duration-300 border uppercase ${parentCategory === cat.id ? 'bg-gold-500 text-noir-900 border-gold-500' : 'bg-transparent text-noir-700 border-noir-950/15 hover:border-gold-500/50 hover:text-noir-950'}`}>
              {cat.label}
            </button>
          ))}
        </div>

        {visibleSubgroups.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {visibleSubgroups.map(({ id, label }) => (
              <button
                key={id}
                aria-pressed={activeCategory === id}
                onClick={() => setActiveCategory(id)}
                className={`px-4 py-2 text-sm border transition-colors ${activeCategory === id ? 'bg-gold-100 text-noir-950 border-gold-500' : 'text-noir-700 border-noir-950/15 hover:border-gold-500/50'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className={`grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 ${isHomePage ? 'xl:grid-cols-4' : ''}`}>
            {displayItems.map((project, index) => (
              <a 
                href={`/${lang}/proje/${project.slug}`}
                key={`${project.id}-${index}`} 
                className="group relative bg-white/80 overflow-hidden card-hover rounded-xl flex flex-col h-full"
              >
                {project.featured && (
                  <div className="absolute top-4 left-4 z-20 flex items-center gap-1 px-3 py-1 bg-gold-500 text-noir-900 text-xs font-semibold uppercase">
                    <Star size={12} fill="currentColor" /> {lang === 'en' ? 'Featured' : (lang === 'ar' ? 'متميز' : 'Öne Çıkan')}
                  </div>
                )}

                <div className="relative w-full aspect-[16/10] shrink-0 overflow-hidden">
                  <img 
                    src={project.mainImage && project.mainImage.length > 5 ? project.mainImage : 'https://bybossmimarlik.com/uploads/placeholder.jpg'} 
                    alt={project.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    loading="lazy" 
                  />
                  <div className="absolute bottom-4 right-4 w-12 h-12 bg-gold-500 text-noir-900 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0 scale-75 group-hover:scale-100 z-10">
                    <ArrowUpRight className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-3 lg:p-4">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="metal-gold-ink text-xs font-medium uppercase tracking-wider">{project.categoryName || project.category}</span>
                    {Number(project.year) > 0 && <><span className="text-noir-600">•</span><span className="text-noir-600 text-xs">{project.year}</span></>}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-noir-950 mb-2 group-hover:text-gold-700 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-noir-700 text-sm line-clamp-2 mb-1">{project.description}</p>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              </a>
            ))}
        </div>

        {isHomePage && (
          <div className="text-center mt-8">
            <a href={`/${lang}/projeler`} className="inline-flex items-center gap-2 px-10 py-4 border border-gold-500 metal-gold-ink hover:bg-gold-500 hover:text-noir-900 transition-all duration-300 font-bold uppercase tracking-widest rounded-xl shadow-lg">
              {lang === 'en' ? 'View All Projects' : (lang === 'ar' ? 'عرض جميع المنتجات' : 'Tüm Projeleri Görüntüle')} <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        )}

        {!isHomePage && totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-2 mt-8">
            <button
              onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); setShouldScroll(true); }}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-noir-950/15 rounded-lg text-noir-700 disabled:opacity-50 hover:bg-white/80 transition-colors"
            >
              {lang === 'en' ? 'Previous' : (lang === 'ar' ? 'السابق' : 'Önceki')}
            </button>
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setCurrentPage(i + 1); setShouldScroll(true); }}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${currentPage === i + 1 ? 'bg-gold-500 text-noir-900 font-bold' : 'border border-noir-950/15 text-noir-700 hover:bg-white/80'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); setShouldScroll(true); }}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-noir-950/15 rounded-lg text-noir-700 disabled:opacity-50 hover:bg-white/80 transition-colors"
            >
              {lang === 'en' ? 'Next' : (lang === 'ar' ? 'التالي' : 'Sonraki')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
