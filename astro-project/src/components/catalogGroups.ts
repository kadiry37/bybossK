const productTypes: Record<string, RegExp> = {
  'deck-uygulamalari': /\b(?:deck|decking)\b/,
  'pergolalar-cardaklar': /\b(?:pergola|cardak|kamelya|gazebo)\w*\b/,
  'banklar': /\b(?:bank|bench)\w*\b/,
  'saksilar': /\b(?:saksi|planter)\w*\b/,
  'dolaplar': /\b(?:dolap|gardiro[bp]|wardrobe|cabinet)\w*\b/,
};

const groups: [string, string, string, string, string[]][] = [
  ["masalar", "Masalar", "Tables", "الطاولات", ["piknik-masalari", "picnic-tables"]],
  ["sehpalar", "Sehpalar", "Coffee & Side Tables", "طاولات القهوة والجانبية", []],
  ["deck-uygulamalari", "Deck Uygulamaları", "Decking", "الأرضيات الخارجية", ["kompozit-zemin-kaplamalari"]],
  ["pergolalar-cardaklar", "Pergolalar ve Çardaklar", "Pergolas & Gazebos", "البرجولات والمظلات", []],
  ["banklar", "Banklar", "Benches", "المقاعد", []],
  ["saksilar", "Saksılar", "Planters", "أحواض النباتات", []],
  ["dolaplar", "Dolaplar", "Cabinets & Wardrobes", "الخزائن", []],
  ["koltuk-ve-oturma-gruplari", "Koltuklar ve Oturma Grupları", "Sofas & Seating", "الأرائك ومجموعات الجلوس", []],
  ["kitaplik-ve-raflar", "Kitaplıklar ve Raflar", "Bookcases & Shelves", "المكتبات والرفوف", []],
  ["konsol-ve-dresuarlar", "Konsollar ve Dresuarlar", "Sideboards & Consoles", "الخزائن والطاولات الجانبية", []],
  ["tv-uniteleri", "TV Üniteleri", "TV Units", "وحدات التلفزيون", []],
  ["metal-deck-klips", "Metal Deck Klipsleri", "Metal Deck Clips", "مشابك التثبيت المعدنية", []],
  ["plastik-deck-klips", "Plastik Deck Klipsleri", "Plastic Deck Clips", "مشابك التثبيت البلاستيكية", []],
  ["perde-ve-kapatma", "Perdeler ve Kapatma Sistemleri", "Blinds & Enclosure Systems", "الستائر وأنظمة الإغلاق", ["jaluzi-zebra-perdeler", "branda-kapatma-sistemleri", "kepenk-panjur-sistemleri"]],
  ["dekoratif-kaplamalar", "Dekoratif Duvar Kaplamaları", "Decorative Wall Finishes", "تشطيبات الجدران الزخرفية", ["duvar-boyasi-dekoratif-kaplamalar"]],
  [
    "ic-mekan-mobilyalari",
    "İç Mekân Mobilyaları",
    "Indoor Furniture",
    "أثاث داخلي",
    ["koltuk-ve-oturma-gruplari", "konsol-ve-dresuarlar", "sehpalar", "kitaplik-ve-raflar", "tv-uniteleri", "servis-koseleri", "duvar-aksesuarlari"]
  ],
  [
    "ofis-ticari-mobilyalar",
    "Ofis ve Ticari Mobilyalar",
    "Office & Commercial Furniture",
    "أثاث المكاتب والمنشآت التجارية",
    []
  ],
  [
    "dis-mekan-mobilyalari",
    "Dış Mekân Mobilyaları",
    "Outdoor Furniture",
    "أثاث خارجي",
    [
      "piknik-masalari",
      "picnic-tables"
    ]
  ],
  [
    "ahsap-yapilar-kaplamalar",
    "Ahşap Yapılar ve Kaplamalar",
    "Timber Structures & Cladding",
    "منشآت وكسوات خشبية",
    ["kompozit-zemin-kaplamalari"]
  ],
  [
    "montaj-aksesuarlar",
    "Montaj ve Sistem Aksesuarları",
    "Fittings & System Accessories",
    "ملحقات التركيب والأنظمة",
    [
      "metal-deck-klips",
      "plastik-deck-klips",
      "cam-balkon-aksesuarlari"
    ]
  ]
];

export function matchesCatalogGroup(
  group: { slug: string; categories: string[] },
  product: { category: string; name?: string; slug?: string },
) {
  if (group.categories.includes(product.category)) return true;
  if (group.slug !== 'masalar' && !productTypes[group.slug]) return false;

  const label = (product.slug || product.name || '').toLocaleLowerCase('tr')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/-/g, ' ');
  const type = productTypes[group.slug];
  if (type) return !product.category.endsWith('deck-klips') && type.test(label);

  return product.category !== 'sehpalar'
    && /\bmasa(?:si|lar|lari)?\b/.test(label)
    && !/\bmasa(?:si)? (?:ayag[ıi]|ayaklari|tablasi|tablalari)\b/.test(label);
}

export function getCatalogGroups(lang: string) {
  return groups.map(([slug, tr, en, ar, categories]) => ({
    slug,
    label: lang === 'en' ? en : lang === 'ar' ? ar : tr,
    categories: [slug, ...categories],
  }));
}

const thematicProjects = [
  ['dekoratif-kaplamalar', 'Dekoratif Duvar Kaplamaları', 'Decorative Wall Finishes', 'تشطيبات الجدران الزخرفية', [4, 5, 22, 42, 50]],
  ['ic-mekan-mobilyalari', 'İç Mekân Mobilyaları', 'Indoor Furniture', 'أثاث داخلي', [25, 44, 45, 49, 50, 61]],
  ['ofis-ticari-mobilyalar', 'Ofis ve Ticari Mobilyalar', 'Office & Commercial Furniture', 'أثاث المكاتب والمنشآت التجارية', [3,6,7,8,10,11,12,13,14,15,16,17,18,19,20,21,30,31,33,35,36,37,40,41,43,47,48,54,58,59]],
  ['dis-mekan-mobilyalari', 'Dış Mekân Mobilyaları', 'Outdoor Furniture', 'أثاث خارجي', [32,33,36,37,38,39,46,51,53]],
  ['ahsap-yapilar-kaplamalar', 'Ahşap Yapılar ve Kaplamalar', 'Timber Structures & Cladding', 'منشآت وكسوات خشبية', [1,2,23,24,29,31,34,42,46,52,55,56,57,60,61]],
  ['montaj-aksesuarlar', 'Montaj ve Sistem Aksesuarları', 'Fittings & System Accessories', 'ملحقات التركيب والأنظمة', [62,63]],
] as const;

export function getProjectThemes(lang: string) {
  return thematicProjects.map(([id, tr, en, ar, projectIds]) => ({
    id,
    label: lang === 'en' ? en : lang === 'ar' ? ar : tr,
    projectIds: [...projectIds] as number[],
  }));
}

export function matchesProjectGroup(
  group: { id: string; projectIds?: number[] },
  project: { id: number | string; category?: string },
) {
  return group.projectIds?.includes(Number(project.id)) ?? (project.category || 'other') === group.id;
}

const projectGroups = [
  ['architecture', 'Mimari', 'Architecture', 'المشاريع المعمارية'],
  ['furniture', 'Mobilya', 'Furniture', 'الأثاث'],
  ['other', 'Diğer Uygulamalar', 'Other Projects', 'مشاريع أخرى'],
];

export function getProjectGroups(lang: string) {
  return [...getProjectThemes(lang), ...projectGroups.map(([id, tr, en, ar]) => ({
    id,
    label: lang === 'en' ? en : lang === 'ar' ? ar : tr,
  }))];
}

// Existing portfolio entries retain their category and URL. These groupings
// give customers a second way to browse the projects within each category.
const projectSubgroups: [string, string, string, string, string, number[]][] = [
  ['ahsap-yapilar-kaplamalar', 'deck-uygulamalari', 'Deck Uygulamaları', 'Decking Projects', 'مشاريع الأرضيات الخارجية', [29,31,46,52,55,60]],
  ['ahsap-yapilar-kaplamalar', 'veranda-kis-bahcesi', 'Verandalar ve Kış Bahçeleri', 'Verandas & Winter Gardens', 'الشرفات والحدائق الشتوية', [52,57,61]],
  ['montaj-aksesuarlar', 'deck-klips-montaji', 'Deck Klips Montajı', 'Deck Clip Installation', 'تركيب مشابك الأرضيات', [62,63]],
  ['architecture', 'kafe-ve-restoranlar', 'Kafe ve Restoranlar', 'Cafés & Restaurants', 'المقاهي والمطاعم',
    [3, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 20, 30, 31, 33, 35, 36, 37, 40, 41]],
  ['architecture', 'konut-ve-ic-mekan', 'Konut ve İç Mekân', 'Homes & Interiors', 'المساكن والتصميم الداخلي',
    [4, 5, 9, 25]],
  ['architecture', 'ofis-magaza-ve-egitim', 'Ofis, Mağaza ve Eğitim', 'Offices, Shops & Education', 'المكاتب والمتاجر والتعليم',
    [16, 18, 19, 22, 23, 43]],
  ['architecture', 'bahce-teras-ve-kaplama', 'Bahçe, Teras ve Kaplama', 'Gardens, Terraces & Cladding', 'الحدائق والتراسات والكسوات',
    [1, 2, 24, 29, 32, 34, 38, 39, 42, 46]],
  ['furniture', 'yemek-ve-oturum-alanlari', 'Yemek ve Oturum Alanları', 'Dining & Seating Areas', 'مساحات الطعام والجلوس',
    [44, 45]],
  ['furniture', 'ofis-mobilyasi-projeleri', 'Ofis Mobilyası Projeleri', 'Office Furniture Projects', 'مشاريع أثاث المكاتب',
    [21]],
];

export function getProjectSubgroups(lang: string) {
  return projectSubgroups.map(([parent, id, tr, en, ar, projectIds]) => ({
    parent,
    id,
    label: lang === 'en' ? en : lang === 'ar' ? ar : tr,
    projectIds,
  }));
}
