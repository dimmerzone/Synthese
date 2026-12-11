export type Locale = 'ru' | 'en';
export type CurrencyCode = 'BYN' | 'USD' | 'RUB';
export type LeadStatus = 'new' | 'in_progress' | 'quoted' | 'archived';

export interface ThemePalette {
  id: string;
  name: string;
  nameRu: string;
  primary: string; // e.g., #FF5722
  accent: string;  // e.g., #FFA000
  darkBg: string;  // e.g., #070709
  glowColor: string;
  badge: string;
}

export interface CaseStudy {
  id: string;
  enabled?: boolean;
  title: string;
  titleRu: string;
  client: string;
  agencyPartner: string;
  category: string;
  year?: string;
  duration?: string;
  coverImage: string;
  galleryImages?: string[];
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  videoReelUrl: string;
  problem: string;
  problemRu: string;
  solution: string;
  solutionRu: string;
  detailedDescription?: string;
  detailedDescriptionRu?: string;
  credits?: string;
  creditsRu?: string;
  results: {
    metric: string;
    label: string;
    labelRu: string;
  }[];
  chartData: number[];
  artDirectionNotes: string;
  artDirectionNotesRu: string;
  pipelineTools: string[];
}

export interface ServiceItem {
  id: string;
  enabled?: boolean;
  num: string;
  title: string;
  titleRu: string;
  description: string;
  descriptionRu: string;
  iconType: 'google_ads' | 'facebook_ads' | 'tiktok_ads' | 'video_production' | 'ai_cinema' | 'vfx_houdini' | 'broadcast_design' | 'spatial_events';
  deliverables: string[];
  deliverablesRu: string[];
  metricStat: string;
  metricLabel: string;
  imageUrl?: string;
}

export interface StudioIdentityConfig {
  studioName: string;
  descriptor?: string;
  tagline: string;
  taglineRu: string;
  heroHeadline: string;
  heroHeadlineRu: string;
  activeThemeId: string;
  logoStyle?: 'synthese_mark' | 'geometric_3d';
  logoGeometry: 'torus' | 'prism' | 'sphere' | 'monolith' | 'vortex';
  logoFinish: 'obsidian' | 'chrome' | 'gold' | 'neon';
}

export type ButtonActionType = 'open_brief' | 'watch_reel' | 'scroll_to' | 'external_url';

export interface ButtonConfig {
  enabled: boolean;
  labelRu: string;
  labelEn: string;
  badgeText?: string;
  action: ButtonActionType;
  target?: string;
}

export interface SocialLinkItem {
  id: string;
  label: string;
  url: string;
  enabled: boolean;
}

export interface FormatItem {
  id: string;
  num: string;
  titleRu: string;
  titleEn: string;
  tagRu: string;
  tagEn: string;
  serviceNameRu: string;
  serviceNameEn: string;
  enabled: boolean;
}

export interface ProcessStepItem {
  id: string;
  step: string;
  tag: string;
  titleRu: string;
  titleEn: string;
  descRu: string;
  descEn: string;
  image: string;
  badge: string;
}

export interface CalculatorFormatConfig {
  id: string;
  labelRu: string;
  labelEn: string;
  minUsd: number;
  maxUsd: number;
  enabled: boolean;
}

export interface CalculatorSettings {
  defaultCurrency: CurrencyCode;
  enabledCurrencies: CurrencyCode[];
  rates: {
    USD: number;
    BYN: number;
    RUB: number;
  };
  formats: CalculatorFormatConfig[];
}

export interface SiteSectionsVisibility {
  scrollIndicator: boolean;
  hero: boolean;
  studio: boolean;
  services: boolean;
  projects: boolean;
  projectsMobile: boolean;
  process: boolean;
  brief: boolean;
  contacts: boolean;
  contactFormCard: boolean;
}

export interface SiteBrandingConfig {
  studioName: string;
  descriptor: string;
  logoMode: 'synthese_mark' | 'custom_image';
  customLogoUrl: string;
  activeThemeId: string;
  primaryColor: string;
  accentColor: string;
  darkBgColor: string;
}

export interface SiteHeroConfig {
  headlineRu: string;
  headlineEn: string;
  subtitleRu: string;
  subtitleEn: string;
  imageUrl: string;
  imageOpacity: number;
  showreelUrl: string;
  watermarkText: string;
}

export interface SiteStudioConfig {
  markerTitle: string;
  headlineLine1Ru: string;
  headlineLine2PrefixRu: string;
  headlineAccent1Ru: string;
  headlineAccent2Ru: string;
  headlineLine1En: string;
  headlineLine2PrefixEn: string;
  headlineAccent1En: string;
  headlineAccent2En: string;
  descriptionRu: string;
  descriptionEn: string;
  industriesLabelRu: string;
  industriesLabelEn: string;
  industries: string[];
}

export interface SiteServicesHeaderConfig {
  markerTitle: string;
  titleRu: string;
  titleEn: string;
  subtitleRu: string;
  subtitleEn: string;
  formatsBadgeRu: string;
  formatsBadgeEn: string;
  formatsTitleRu: string;
  formatsTitleEn: string;
  formatsSubtitleRu: string;
  formatsSubtitleEn: string;
  formatsConsultRu: string;
  formatsConsultEn: string;
}

export interface SiteProjectsHeaderConfig {
  markerTitle: string;
  titleRu: string;
  titleEn: string;
  subtitleRu: string;
  subtitleEn: string;
}

export interface SiteProcessConfig {
  markerTitle: string;
  titleRu: string;
  titleEn: string;
  subtitle1Ru: string;
  subtitle1En: string;
  subtitle2Ru: string;
  subtitle2En: string;
  noteRu: string;
  noteEn: string;
  steps: ProcessStepItem[];
}

export interface SiteBriefHeaderConfig {
  markerTitle: string;
  titleRu: string;
  titleEn: string;
  subtitleRu: string;
  subtitleEn: string;
}

export interface SiteContactsConfig {
  markerTitle: string;
  headline1Ru: string;
  headline2Ru: string;
  headlineAccent1Ru: string;
  headlineAccent2Ru: string;
  headline1En: string;
  headline2En: string;
  headlineAccent1En: string;
  headlineAccent2En: string;
  subtitleRu: string;
  subtitleEn: string;
  formSubtitleRu: string;
  formSubtitleEn: string;
  formTitleRu: string;
  formTitleEn: string;
  email: string;
  phone: string;
  telegramHandle: string;
  telegramUrl: string;
  locationRu: string;
  locationEn: string;
  footerDescriptionRu: string;
  footerDescriptionEn: string;
  copyrightText: string;
  socialLinks: SocialLinkItem[];
}

export interface SiteButtonsConfig {
  navbarLang: { enabled: boolean };
  navbarBrief: ButtonConfig;
  heroPrimary: ButtonConfig;
  heroShowreel: ButtonConfig;
  servicesSelect: { enabled: boolean; labelRu: string; labelEn: string };
  servicesCatalogCta: ButtonConfig;
  caseWatchReel: { enabled: boolean; labelRu: string; labelEn: string };
  caseReadMore?: { enabled: boolean; labelRu: string; labelEn: string };
  caseDiscuss: { enabled: boolean; labelRu: string; labelEn: string };
  processCta: ButtonConfig;
  briefSubmit: { enabled: boolean; labelRu: string; labelEn: string };
  contactCta: ButtonConfig;
  contactFormSubmit: { enabled: boolean; labelRu: string; labelEn: string };
}

export interface SiteSeoConfig {
  siteUrl: string;
  titleRu: string;
  titleEn: string;
  descriptionRu: string;
  descriptionEn: string;
  keywordsRu: string;
  keywordsEn: string;
  ogImageUrl: string;
  allowIndexing: boolean;
  yandexMetrikaId: string;
  googleAnalyticsId: string;
  googleTagManagerId: string;
  yandexVerification: string;
  googleVerification: string;
  vkPixelId: string;
}

export interface SiteContentConfig {
  sections: SiteSectionsVisibility;
  branding: SiteBrandingConfig;
  hero: SiteHeroConfig;
  studio: SiteStudioConfig;
  servicesHeader: SiteServicesHeaderConfig;
  formats: FormatItem[];
  projectsHeader: SiteProjectsHeaderConfig;
  process: SiteProcessConfig;
  briefHeader: SiteBriefHeaderConfig;
  contacts: SiteContactsConfig;
  buttons: SiteButtonsConfig;
  calculator: CalculatorSettings;
  seo: SiteSeoConfig;
}

export interface SiteStateBundle {
  content: SiteContentConfig;
  services: ServiceItem[];
  caseStudies: CaseStudy[];
}

export interface LeadSubmission {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  service: string;
  budget: string;
  timeline: string;
  details: string;
  studioPreset?: string;
}

export type ContactChannel = 'telegram' | 'email' | 'phone';

export interface LeadPayload {
  id: string;
  createdAt: string;
  source: 'hero_cta' | 'calculator' | 'brief_modal' | 'footer_express';
  name: string;
  contactType: ContactChannel;
  contactValue: string;
  additionalContacts?: string;
  company?: string;
  service: string;
  budget?: string;
  timeline?: string;
  details?: string;
  attachedFileNames?: string[];
  utmSource?: string;
  locale: Locale;
  status?: LeadStatus;
  notes?: string;
}

export interface AnalyticsEvent {
  id: string;
  type: string;
  label: string;
  timestamp: string;
  details?: string;
}
