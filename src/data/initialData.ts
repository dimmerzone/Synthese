import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_STATE,
  DEFAULT_THEME_PALETTES
} from './defaultSiteContent';

export {
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_STATE,
  DEFAULT_THEME_PALETTES as THEME_PALETTES,
  DEFAULT_SERVICES as INITIAL_SERVICES,
  DEFAULT_CASE_STUDIES as INITIAL_CASE_STUDIES
};

export const CLIENT_LOGOS = [
  { name: 'Luxury Fragrance', symbol: 'PARFUM' },
  { name: 'Automotive Global', symbol: 'AUTO' },
  { name: 'Beauty & Skincare', symbol: 'BEAUTY' },
  { name: 'Brand Master', symbol: 'FILM' }
];

export const INITIAL_STUDIO_CONFIG = {
  studioName: DEFAULT_SITE_CONTENT.branding.studioName,
  descriptor: DEFAULT_SITE_CONTENT.branding.descriptor,
  tagline: 'CREATIVE IDEA, ART DIRECTION, CINEMATOGRAPHY, CG AND AI FROM THE FIRST CONCEPT TO THE FINAL FRAME',
  taglineRu: 'ИДЕЯ, АРТ-ДИРЕКШЕН, СЪЁМКА, CG И AI — ОТ ПЕРВОГО ОБРАЗА ДО ФИНАЛЬНОГО КАДРА',
  heroHeadline: 'WE CREATE COMMERCIAL FILMS AND VISUAL WORLDS',
  heroHeadlineRu: 'СОЗДАЁМ РЕКЛАМНЫЕ ФИЛЬМЫ И ВИЗУАЛЬНЫЕ МИРЫ',
  activeThemeId: DEFAULT_SITE_CONTENT.branding.activeThemeId,
  logoStyle: 'synthese_mark' as const,
  logoGeometry: 'torus' as const,
  logoFinish: 'obsidian' as const
};
