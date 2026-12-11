import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT
} from '../src/data/defaultSiteContent';
import type {
  CaseStudy,
  LeadPayload,
  LeadStatus,
  ServiceItem,
  SiteContentConfig,
  SiteStateBundle
} from '../src/types';
import { sanitizeHexColor, sanitizeHref } from '../src/utils/urlSafety';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'studio.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    content_json TEXT NOT NULL,
    services_json TEXT NOT NULL,
    cases_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    source TEXT NOT NULL,
    name TEXT NOT NULL,
    company TEXT DEFAULT '',
    contact_type TEXT NOT NULL,
    contact_value TEXT NOT NULL,
    additional_contacts TEXT DEFAULT '',
    service TEXT NOT NULL,
    budget TEXT DEFAULT '',
    timeline TEXT DEFAULT '',
    details TEXT DEFAULT '',
    attached_files_json TEXT DEFAULT '[]',
    locale TEXT NOT NULL DEFAULT 'ru',
    status TEXT NOT NULL DEFAULT 'new',
    notes TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    label TEXT NOT NULL,
    details TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS backup_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    records_count INTEGER NOT NULL,
    status TEXT NOT NULL
  );
`);

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    return base;
  }
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) {
    if (key in patch) {
      const baseVal = (base as Record<string, unknown>)[key];
      const patchVal = patch[key];
      if (Array.isArray(baseVal)) {
        result[key] = Array.isArray(patchVal) ? patchVal : baseVal;
      } else if (isPlainObject(baseVal) && isPlainObject(patchVal)) {
        result[key] = deepMerge(baseVal, patchVal);
      } else if (patchVal !== undefined && patchVal !== null && typeof patchVal === typeof baseVal) {
        result[key] = patchVal;
      }
    }
  }
  return result as T;
}

export function sanitizeSiteBundle(raw: Partial<SiteStateBundle>): SiteStateBundle {
  const mergedContent = deepMerge(DEFAULT_SITE_CONTENT, raw.content || {});

  // Sanitize branding colors and URLs
  mergedContent.branding.primaryColor = sanitizeHexColor(mergedContent.branding.primaryColor, '#FF5722');
  mergedContent.branding.accentColor = sanitizeHexColor(mergedContent.branding.accentColor, '#FFA000');
  mergedContent.branding.darkBgColor = sanitizeHexColor(mergedContent.branding.darkBgColor, '#070709');
  mergedContent.branding.customLogoUrl = mergedContent.branding.customLogoUrl
    ? sanitizeHref(mergedContent.branding.customLogoUrl, '')
    : '';

  mergedContent.hero.imageUrl = mergedContent.hero.imageUrl
    ? sanitizeHref(mergedContent.hero.imageUrl, '')
    : '';
  mergedContent.hero.showreelUrl = mergedContent.hero.showreelUrl
    ? sanitizeHref(mergedContent.hero.showreelUrl, '')
    : '';
  mergedContent.hero.imageOpacity = Math.min(1, Math.max(0.1, Number(mergedContent.hero.imageOpacity) || 0.95));

  // Sanitize social links & telegram URL
  mergedContent.contacts.telegramUrl = sanitizeHref(mergedContent.contacts.telegramUrl, 'https://t.me/synthese_studio');
  mergedContent.contacts.socialLinks = (mergedContent.contacts.socialLinks || [])
    .filter((s) => s && typeof s.label === 'string')
    .map((s) => ({
      id: String(s.id || `soc-${Date.now()}`),
      label: s.label.slice(0, 60),
      url: sanitizeHref(s.url, 'https://'),
      enabled: Boolean(s.enabled)
    }));

  // Sanitize button targets
  for (const key of ['navbarBrief', 'heroPrimary', 'heroShowreel', 'servicesCatalogCta', 'processCta', 'contactCta'] as const) {
    const btn = mergedContent.buttons[key];
    if (btn && btn.target) {
      btn.target = sanitizeHref(btn.target, '#brief');
    }
  }

  // Sanitize studio industries (supports 5th+ entries)
  mergedContent.studio.industries = Array.isArray(mergedContent.studio.industries)
    ? mergedContent.studio.industries
        .map((ind) => String(ind || '').trim().slice(0, 100))
        .filter(Boolean)
        .slice(0, 20)
    : DEFAULT_SITE_CONTENT.studio.industries;

  // Sanitize process step images (supports adding 6th+ steps cleanly)
  mergedContent.process.steps = (mergedContent.process.steps || []).map((step, idx) => ({
    ...DEFAULT_SITE_CONTENT.process.steps[idx % DEFAULT_SITE_CONTENT.process.steps.length],
    ...step,
    id: String(step.id || `step-${String(idx + 1).padStart(2, '0')}`),
    step: String(step.step || String(idx + 1).padStart(2, '0')),
    image: step.image ? sanitizeHref(step.image, '') : ''
  }));

  // Sanitize calculator rates
  mergedContent.calculator.rates = {
    USD: 1,
    BYN: Math.max(0.1, Number(mergedContent.calculator.rates?.BYN) || 3.25),
    RUB: Math.max(0.1, Number(mergedContent.calculator.rates?.RUB) || 95)
  };
  if (!mergedContent.calculator.enabledCurrencies || mergedContent.calculator.enabledCurrencies.length === 0) {
    mergedContent.calculator.enabledCurrencies = ['BYN', 'USD', 'RUB'];
  }

  // Strictly validate SEO metadata & third-party analytics IDs (blocks XSS/script injection)
  const rawSeo = mergedContent.seo;
  let cleanSiteUrl = '';
  if (typeof rawSeo.siteUrl === 'string' && rawSeo.siteUrl.trim()) {
    try {
      const candidate = rawSeo.siteUrl.trim().startsWith('http')
        ? rawSeo.siteUrl.trim()
        : `https://${rawSeo.siteUrl.trim()}`;
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        cleanSiteUrl = parsed.origin;
      }
    } catch {
      cleanSiteUrl = '';
    }
  }
  const cleanYandexId = String(rawSeo.yandexMetrikaId || '').trim();
  const cleanGaId = String(rawSeo.googleAnalyticsId || '').trim().toUpperCase();
  const cleanGtmId = String(rawSeo.googleTagManagerId || '').trim().toUpperCase();
  const cleanYandexVer = String(rawSeo.yandexVerification || '').trim();
  const cleanGoogleVer = String(rawSeo.googleVerification || '').trim();
  const cleanVkId = String(rawSeo.vkPixelId || '').trim();

  mergedContent.seo = {
    siteUrl: cleanSiteUrl,
    titleRu: String(rawSeo.titleRu || '').trim().slice(0, 140),
    titleEn: String(rawSeo.titleEn || '').trim().slice(0, 140),
    descriptionRu: String(rawSeo.descriptionRu || '').trim().slice(0, 320),
    descriptionEn: String(rawSeo.descriptionEn || '').trim().slice(0, 320),
    keywordsRu: String(rawSeo.keywordsRu || '').trim().slice(0, 320),
    keywordsEn: String(rawSeo.keywordsEn || '').trim().slice(0, 320),
    ogImageUrl: rawSeo.ogImageUrl ? sanitizeHref(rawSeo.ogImageUrl, '') : '',
    allowIndexing: rawSeo.allowIndexing !== false,
    yandexMetrikaId: /^\d{5,12}$/.test(cleanYandexId) ? cleanYandexId : '',
    googleAnalyticsId: /^G-[A-Z0-9]{4,18}$/.test(cleanGaId) ? cleanGaId : '',
    googleTagManagerId: /^GTM-[A-Z0-9]{4,14}$/.test(cleanGtmId) ? cleanGtmId : '',
    yandexVerification: /^[a-zA-Z0-9._-]{6,80}$/.test(cleanYandexVer) ? cleanYandexVer : '',
    googleVerification: /^[a-zA-Z0-9._-]{6,80}$/.test(cleanGoogleVer) ? cleanGoogleVer : '',
    vkPixelId: /^\d{4,14}$/.test(cleanVkId) ? cleanVkId : ''
  };

  const servicesInput = Array.isArray(raw.services) && raw.services.length > 0 ? raw.services : DEFAULT_SERVICES;
  const services: ServiceItem[] = servicesInput.map((srv, idx) => ({
    ...srv,
    id: String(srv.id || `srv-${idx + 1}`),
    enabled: srv.enabled !== false,
    num: String(srv.num || String(idx + 1).padStart(2, '0')),
    imageUrl: srv.imageUrl ? sanitizeHref(srv.imageUrl, '') : '',
    deliverables: Array.isArray(srv.deliverables) ? srv.deliverables : [],
    deliverablesRu: Array.isArray(srv.deliverablesRu) ? srv.deliverablesRu : []
  }));

  const casesInput = Array.isArray(raw.caseStudies) && raw.caseStudies.length > 0 ? raw.caseStudies : DEFAULT_CASE_STUDIES;
  const caseStudies: CaseStudy[] = casesInput.map((cs, idx) => {
    const fallbackCase = DEFAULT_CASE_STUDIES.find((d) => d.id === cs.id);
    const galleryInput =
      cs.galleryImages !== undefined ? cs.galleryImages : fallbackCase?.galleryImages || [];

    return {
      ...cs,
      id: String(cs.id || `case-${idx + 1}`),
      enabled: cs.enabled !== false,
      category:
        typeof cs.category === 'string' && cs.category.trim()
          ? cs.category.trim().slice(0, 60)
          : 'commercials',
      year:
        typeof cs.year === 'string'
          ? cs.year.trim().slice(0, 16)
          : fallbackCase?.year || '',
      duration:
        typeof cs.duration === 'string'
          ? cs.duration.trim().slice(0, 20)
          : fallbackCase?.duration || '',
      coverImage: cs.coverImage ? sanitizeHref(cs.coverImage, '') : '',
      galleryImages: Array.isArray(galleryInput)
        ? galleryInput
            .map((img) => sanitizeHref(String(img || ''), ''))
            .filter(Boolean)
            .slice(0, 20)
        : [],
      beforeImage: cs.beforeImage ? sanitizeHref(cs.beforeImage, '') : '',
      afterImage: cs.afterImage ? sanitizeHref(cs.afterImage, '') : '',
      videoReelUrl: cs.videoReelUrl ? sanitizeHref(cs.videoReelUrl, '') : '',
      detailedDescription:
        typeof cs.detailedDescription === 'string'
          ? cs.detailedDescription.slice(0, 8000)
          : fallbackCase?.detailedDescription || '',
      detailedDescriptionRu:
        typeof cs.detailedDescriptionRu === 'string'
          ? cs.detailedDescriptionRu.slice(0, 8000)
          : fallbackCase?.detailedDescriptionRu || '',
      credits:
        typeof cs.credits === 'string'
          ? cs.credits.slice(0, 500)
          : fallbackCase?.credits || '',
      creditsRu:
        typeof cs.creditsRu === 'string'
          ? cs.creditsRu.slice(0, 500)
          : fallbackCase?.creditsRu || '',
      results: Array.isArray(cs.results) ? cs.results : [],
      chartData: Array.isArray(cs.chartData) ? cs.chartData : [20, 40, 60, 80, 100],
      pipelineTools: Array.isArray(cs.pipelineTools) ? cs.pipelineTools : []
    };
  });

  return {
    content: mergedContent,
    services,
    caseStudies
  };
}

function seedInitialData() {
  const existingSite = db.prepare('SELECT id FROM site_state WHERE id = 1').get();
  if (!existingSite) {
    db.prepare(
      'INSERT INTO site_state (id, content_json, services_json, cases_json, updated_at) VALUES (1, ?, ?, ?, ?)'
    ).run(
      JSON.stringify(DEFAULT_SITE_CONTENT),
      JSON.stringify(DEFAULT_SERVICES),
      JSON.stringify(DEFAULT_CASE_STUDIES),
      new Date().toISOString()
    );
  }

  const leadsCountRow = db.prepare('SELECT COUNT(*) as cnt FROM leads').get() as { cnt: number };
  if (!leadsCountRow || leadsCountRow.cnt === 0) {
    const insertLead = db.prepare(`
      INSERT INTO leads (
        id, created_at, source, name, company, contact_type, contact_value,
        additional_contacts, service, budget, timeline, details, attached_files_json, locale, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertLead.run(
      'lead-demo-001',
      new Date(Date.now() - 3600000 * 36).toISOString(),
      'calculator',
      'Александр Воронов',
      'AURA Botanica',
      'telegram',
      '@voronov_brand',
      'TG: @voronov_brand | Email: a.voronov@aurabotanica.by',
      'Рекламный / имиджевый фильм',
      '25 – 60 тыс. BYN',
      '3–4 недели (оптимально)',
      'Запуск линейки премиальной парфюмерии, нужна макросъёмка флакона + CG-жидкости.',
      '[]',
      'ru',
      'new',
      'Отправить тритмент и смету до среды'
    );

    insertLead.run(
      'lead-demo-002',
      new Date(Date.now() - 3600000 * 14).toISOString(),
      'brief_modal',
      'Elena Rostova',
      'TechFin Global',
      'email',
      'elena.rostova@techfin.io',
      'Email: elena.rostova@techfin.io',
      '3D CGI & VFX',
      '$8 000 – $18 000',
      '1–2 месяца',
      'Full 3D product launch film and kinetic visual identity package.',
      '[]',
      'en',
      'in_progress',
      'Согласовали созвон с арт-директором'
    );
  }

  const backupRow = db.prepare('SELECT COUNT(*) as cnt FROM backup_logs').get() as { cnt: number };
  if (!backupRow || backupRow.cnt === 0) {
    db.prepare('INSERT INTO backup_logs (timestamp, records_count, status) VALUES (?, ?, ?)').run(
      new Date().toISOString(),
      2,
      'SQLite Initialized (Ready)'
    );
  }
}

seedInitialData();

export function getAdminCredential(): { password_hash: string; salt: string } | null {
  const row = db
    .prepare('SELECT password_hash, salt FROM admin_auth WHERE id = 1')
    .get() as { password_hash: string; salt: string } | undefined;
  return row || null;
}

export function setAdminCredential(passwordHash: string, salt: string) {
  db.prepare(`
    INSERT INTO admin_auth (id, password_hash, salt, updated_at)
    VALUES (1, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      password_hash = excluded.password_hash,
      salt = excluded.salt,
      updated_at = excluded.updated_at
  `).run(passwordHash, salt, new Date().toISOString());
}

export function getSiteState(): SiteStateBundle {
  const row = db
    .prepare('SELECT content_json, services_json, cases_json FROM site_state WHERE id = 1')
    .get() as { content_json: string; services_json: string; cases_json: string } | undefined;

  if (!row) {
    return {
      content: DEFAULT_SITE_CONTENT,
      services: DEFAULT_SERVICES,
      caseStudies: DEFAULT_CASE_STUDIES
    };
  }

  try {
    return sanitizeSiteBundle({
      content: JSON.parse(row.content_json) as SiteContentConfig,
      services: JSON.parse(row.services_json) as ServiceItem[],
      caseStudies: JSON.parse(row.cases_json) as CaseStudy[]
    });
  } catch {
    return {
      content: DEFAULT_SITE_CONTENT,
      services: DEFAULT_SERVICES,
      caseStudies: DEFAULT_CASE_STUDIES
    };
  }
}

export function saveSiteState(bundle: Partial<SiteStateBundle>): SiteStateBundle {
  const sanitized = sanitizeSiteBundle(bundle);
  db.prepare(`
    INSERT INTO site_state (id, content_json, services_json, cases_json, updated_at)
    VALUES (1, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      content_json = excluded.content_json,
      services_json = excluded.services_json,
      cases_json = excluded.cases_json,
      updated_at = excluded.updated_at
  `).run(
    JSON.stringify(sanitized.content),
    JSON.stringify(sanitized.services),
    JSON.stringify(sanitized.caseStudies),
    new Date().toISOString()
  );
  return sanitized;
}

export function resetSiteState(): SiteStateBundle {
  return saveSiteState({
    content: DEFAULT_SITE_CONTENT,
    services: DEFAULT_SERVICES,
    caseStudies: DEFAULT_CASE_STUDIES
  });
}

export interface StoredLeadRow extends LeadPayload {
  status: LeadStatus;
  notes: string;
}

function mapLeadRow(row: Record<string, unknown>): StoredLeadRow {
  let attachedFileNames: string[] = [];
  try {
    attachedFileNames = JSON.parse(String(row.attached_files_json || '[]'));
  } catch {
    attachedFileNames = [];
  }

  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    source: (String(row.source) as LeadPayload['source']) || 'calculator',
    name: String(row.name),
    company: String(row.company || ''),
    contactType: (String(row.contact_type) as LeadPayload['contactType']) || 'telegram',
    contactValue: String(row.contact_value),
    additionalContacts: String(row.additional_contacts || ''),
    service: String(row.service),
    budget: String(row.budget || ''),
    timeline: String(row.timeline || ''),
    details: String(row.details || ''),
    attachedFileNames,
    locale: String(row.locale) === 'en' ? 'en' : 'ru',
    status: (String(row.status) as LeadStatus) || 'new',
    notes: String(row.notes || '')
  };
}

export function listLeads(): StoredLeadRow[] {
  const rows = db
    .prepare('SELECT * FROM leads ORDER BY created_at DESC')
    .all() as Record<string, unknown>[];
  return rows.map(mapLeadRow);
}

export function createLead(input: Partial<LeadPayload> & { contact?: string }): StoredLeadRow {
  const id = `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString();
  const name = String(input.name || '').trim().slice(0, 120);
  const contactValue = String(input.contactValue || input.contact || '').trim().slice(0, 200);
  const contactType =
    input.contactType === 'email' || input.contactType === 'phone' || input.contactType === 'telegram'
      ? input.contactType
      : contactValue.includes('@') && !contactValue.startsWith('@')
      ? 'email'
      : contactValue.startsWith('@') || contactValue.toLowerCase().includes('t.me')
      ? 'telegram'
      : 'phone';

  const source =
    input.source === 'hero_cta' ||
    input.source === 'calculator' ||
    input.source === 'brief_modal' ||
    input.source === 'footer_express'
      ? input.source
      : 'calculator';

  const attachedFiles = Array.isArray(input.attachedFileNames)
    ? input.attachedFileNames.map((f) => String(f).slice(0, 120)).slice(0, 20)
    : [];

  const locale = input.locale === 'en' ? 'en' : 'ru';
  const service = String(input.service || 'General Commercial Inquiry').slice(0, 180);
  const budget = String(input.budget || '').slice(0, 120);
  const timeline = String(input.timeline || '').slice(0, 120);
  const details = String(input.details || '').slice(0, 4000);
  const company = String(input.company || '').slice(0, 120);
  const additionalContacts = String(input.additionalContacts || '').slice(0, 300);

  db.prepare(`
    INSERT INTO leads (
      id, created_at, source, name, company, contact_type, contact_value,
      additional_contacts, service, budget, timeline, details, attached_files_json, locale, status, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '')
  `).run(
    id,
    createdAt,
    source,
    name,
    company,
    contactType,
    contactValue,
    additionalContacts,
    service,
    budget,
    timeline,
    details,
    JSON.stringify(attachedFiles),
    locale
  );

  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM leads').get() as { cnt: number };
  db.prepare('INSERT INTO backup_logs (timestamp, records_count, status) VALUES (?, ?, ?)').run(
    createdAt,
    countRow?.cnt || 1,
    'Lead Saved to SQLite'
  );

  return {
    id,
    createdAt,
    source,
    name,
    company,
    contactType,
    contactValue,
    additionalContacts,
    service,
    budget,
    timeline,
    details,
    attachedFileNames: attachedFiles,
    locale,
    status: 'new',
    notes: ''
  };
}

export function updateLead(id: string, patch: { status?: LeadStatus; notes?: string }): boolean {
  const existing = db.prepare('SELECT id, status, notes FROM leads WHERE id = ?').get(id) as
    | { id: string; status: string; notes: string }
    | undefined;
  if (!existing) return false;

  const allowedStatuses: LeadStatus[] = ['new', 'in_progress', 'quoted', 'archived'];
  const nextStatus = patch.status && allowedStatuses.includes(patch.status) ? patch.status : existing.status;
  const nextNotes = typeof patch.notes === 'string' ? patch.notes.slice(0, 2000) : existing.notes;

  db.prepare('UPDATE leads SET status = ?, notes = ? WHERE id = ?').run(nextStatus, nextNotes, id);
  return true;
}

export function deleteLead(id: string): boolean {
  const res = db.prepare('DELETE FROM leads WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function logAnalyticsEvent(type: string, label: string, details = '') {
  const id = `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString();
  db.prepare('INSERT INTO analytics_events (id, type, label, details, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    String(type || 'event').slice(0, 60),
    String(label || '').slice(0, 240),
    String(details || '').slice(0, 500),
    createdAt
  );
  return { id, type, label, timestamp: createdAt };
}

export function getAnalyticsSummary() {
  const totalRow = db.prepare('SELECT COUNT(*) as cnt FROM analytics_events').get() as { cnt: number };
  const grouped = db
    .prepare('SELECT type, COUNT(*) as cnt FROM analytics_events GROUP BY type')
    .all() as { type: string; cnt: number }[];
  const recent = db
    .prepare('SELECT id, type, label, details, created_at FROM analytics_events ORDER BY created_at DESC LIMIT 40')
    .all() as { id: string; type: string; label: string; details: string; created_at: string }[];
  const leadsStats = db
    .prepare('SELECT status, COUNT(*) as cnt FROM leads GROUP BY status')
    .all() as { status: string; cnt: number }[];
  const backups = db
    .prepare('SELECT id, timestamp, records_count as count, status FROM backup_logs ORDER BY id DESC LIMIT 15')
    .all() as { id: number; timestamp: string; count: number; status: string }[];

  const countsByType: Record<string, number> = {};
  for (const row of grouped) {
    countsByType[row.type] = row.cnt;
  }

  const leadsByStatus: Record<string, number> = {};
  for (const row of leadsStats) {
    leadsByStatus[row.status] = row.cnt;
  }

  return {
    totalEvents: totalRow?.cnt || 0,
    countsByType,
    leadsByStatus,
    recentEvents: recent.map((r) => ({
      id: r.id,
      type: r.type,
      label: r.label,
      details: r.details,
      timestamp: r.created_at
    })),
    backups
  };
}

export function exportFullBackup() {
  const site = getSiteState();
  const leads = listLeads();
  const backups = db
    .prepare('SELECT timestamp, records_count as count, status FROM backup_logs ORDER BY id DESC LIMIT 20')
    .all();

  return {
    exportedAt: new Date().toISOString(),
    version: '3.0.0',
    studio: site.content.branding.studioName,
    site,
    leads,
    backupHistory: backups
  };
}

export function importFullBackup(payload: Record<string, unknown>) {
  if (isPlainObject(payload.site)) {
    saveSiteState(payload.site as Partial<SiteStateBundle>);
  }

  let importedLeads = 0;
  if (Array.isArray(payload.leads)) {
    const upsert = db.prepare(`
      INSERT INTO leads (
        id, created_at, source, name, company, contact_type, contact_value,
        additional_contacts, service, budget, timeline, details, attached_files_json, locale, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        status = excluded.status,
        notes = excluded.notes
    `);

    for (const item of payload.leads) {
      if (!isPlainObject(item) || !item.name) continue;
      const id = String(item.id || `lead-${Date.now().toString(36)}-${importedLeads}`);
      const contactValue = String(item.contactValue || item.contact || '').trim();
      if (!contactValue) continue;
      upsert.run(
        id,
        String(item.createdAt || new Date().toISOString()),
        String(item.source || 'calculator'),
        String(item.name).slice(0, 120),
        String(item.company || '').slice(0, 120),
        String(item.contactType || 'telegram'),
        contactValue.slice(0, 200),
        String(item.additionalContacts || '').slice(0, 300),
        String(item.service || 'Commercial Inquiry').slice(0, 180),
        String(item.budget || '').slice(0, 120),
        String(item.timeline || '').slice(0, 120),
        String(item.details || '').slice(0, 4000),
        JSON.stringify(Array.isArray(item.attachedFileNames) ? item.attachedFileNames : []),
        item.locale === 'en' ? 'en' : 'ru',
        ['new', 'in_progress', 'quoted', 'archived'].includes(String(item.status)) ? String(item.status) : 'new',
        String(item.notes || '').slice(0, 2000)
      );
      importedLeads++;
    }
  }

  db.prepare('INSERT INTO backup_logs (timestamp, records_count, status) VALUES (?, ?, ?)').run(
    new Date().toISOString(),
    importedLeads,
    'Restored from JSON Snapshot'
  );

  return { importedLeads };
}
