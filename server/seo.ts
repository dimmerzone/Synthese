import type { Request } from 'express';
import type { SiteStateBundle } from '../src/types';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function resolvePublicOrigin(req: Request, configuredSiteUrl?: string): {
  origin: string;
  host: string;
} {
  if (configuredSiteUrl) {
    try {
      const parsed = new URL(configuredSiteUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return { origin: parsed.origin, host: parsed.host };
      }
    } catch {
      // Fallback to request headers below
    }
  }

  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = forwardedProto === 'https' || forwardedProto === 'http'
    ? forwardedProto
    : req.protocol === 'https'
    ? 'https'
    : 'http';

  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000')
    .split(',')[0]
    .trim();
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : 'localhost:3000';

  return {
    origin: `${proto}://${safeHost}`,
    host: safeHost
  };
}

function resolveAbsoluteUrl(origin: string, candidate: string): string {
  const trimmed = String(candidate || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${origin}${trimmed}`;
  }
  return '';
}

export function buildRobotsTxt(req: Request, state: SiteStateBundle): string {
  const seo = state.content.seo;
  const { origin, host } = resolvePublicOrigin(req, seo?.siteUrl);

  if (seo && seo.allowIndexing === false) {
    return ['User-agent: *', 'Disallow: /', ''].join('\n');
  }

  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    'User-agent: Yandex',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    `Host: ${host}`,
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n');
}

export function buildSitemapXml(req: Request, state: SiteStateBundle): string {
  const seo = state.content.seo;
  const { origin } = resolvePublicOrigin(req, seo?.siteUrl);
  const lastMod = new Date().toISOString().slice(0, 10);

  const imageEntries: { loc: string; title: string }[] = [];
  const heroAbsolute = resolveAbsoluteUrl(
    origin,
    seo?.ogImageUrl || state.content.hero.imageUrl || ''
  );
  if (heroAbsolute) {
    imageEntries.push({
      loc: heroAbsolute,
      title: `${state.content.branding.studioName} — ${state.content.branding.descriptor}`
    });
  }

  for (const cs of state.caseStudies) {
    if (cs.enabled === false) continue;
    const coverAbs = resolveAbsoluteUrl(origin, cs.coverImage);
    if (coverAbs) {
      imageEntries.push({
        loc: coverAbs,
        title: cs.titleRu || cs.title
      });
    }
  }

  const imageXml = imageEntries
    .slice(0, 20)
    .map(
      (img) =>
        `    <image:image>\n      <image:loc>${escapeXml(img.loc)}</image:loc>\n      <image:title>${escapeXml(img.title)}</image:title>\n    </image:image>`
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    '  <url>',
    `    <loc>${escapeXml(origin)}/</loc>`,
    `    <lastmod>${lastMod}</lastmod>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    imageXml,
    '  </url>',
    '</urlset>',
    ''
  ]
    .filter(Boolean)
    .join('\n');
}

export function injectSeoAndAnalyticsHtml(
  templateHtml: string,
  req: Request,
  state: SiteStateBundle
): string {
  const isAdminPage = req.originalUrl.startsWith('/admin');
  const { branding, contacts, hero, seo } = state.content;
  const { origin } = resolvePublicOrigin(req, seo?.siteUrl);

  let headTags = '';
  let bodyNoscriptTags = '';

  if (isAdminPage) {
    headTags = [
      `<title>Админ-панель · ${escapeHtmlAttr(branding.studioName)}</title>`,
      '<meta name="robots" content="noindex, nofollow, noarchive" />',
      '<meta name="description" content="Панель управления сайтом и CRM" />'
    ].join('\n    ');
  } else {
    const title =
      seo?.titleRu || `${branding.studioName} | ${branding.descriptor}`;
    const description =
      seo?.descriptionRu ||
      `${branding.studioName} — ${hero.subtitleRu}`;
    const keywords = seo?.keywordsRu || '';
    const robotsDirective =
      seo?.allowIndexing === false
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    const firstCaseCover =
      state.caseStudies.find((c) => c.enabled !== false && c.coverImage)?.coverImage || '';
    const ogImage =
      resolveAbsoluteUrl(origin, seo?.ogImageUrl || hero.imageUrl || firstCaseCover) ||
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80';

    const canonicalUrl = `${origin}/`;
    const activeServices = state.services.filter((s) => s.enabled !== false);
    const sameAsLinks = contacts.socialLinks
      .filter((s) => s.enabled && s.url && s.url.startsWith('http'))
      .map((s) => s.url);

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: `${branding.studioName} — ${branding.descriptor}`,
      url: canonicalUrl,
      image: ogImage,
      description,
      email: contacts.email,
      telephone: contacts.phone,
      address: {
        '@type': 'PostalAddress',
        addressLocality: contacts.locationEn.split('\n')[0] || 'Minsk',
        addressCountry: 'BY'
      },
      sameAs: sameAsLinks,
      serviceType: activeServices.map((s) => s.titleRu || s.title),
      knowsAbout: state.content.studio.industries
    };

    const metaParts: string[] = [
      `<title>${escapeHtmlAttr(title)}</title>`,
      `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
      keywords ? `<meta name="keywords" content="${escapeHtmlAttr(keywords)}" />` : '',
      `<meta name="robots" content="${robotsDirective}" />`,
      `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:locale" content="ru_RU" />`,
      `<meta property="og:locale:alternate" content="en_US" />`,
      `<meta property="og:site_name" content="${escapeHtmlAttr(branding.studioName)}" />`,
      `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
      `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
      `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
      `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
      `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`
    ];

    if (seo?.yandexVerification && /^[a-zA-Z0-9._-]{6,80}$/.test(seo.yandexVerification)) {
      metaParts.push(
        `<meta name="yandex-verification" content="${escapeHtmlAttr(seo.yandexVerification)}" />`
      );
    }
    if (seo?.googleVerification && /^[a-zA-Z0-9._-]{6,80}$/.test(seo.googleVerification)) {
      metaParts.push(
        `<meta name="google-site-verification" content="${escapeHtmlAttr(seo.googleVerification)}" />`
      );
    }

    metaParts.push(
      `<script type="application/ld+json">${safeJsonForHtmlScript(jsonLd)}</script>`
    );

    // Verified Analytics & Pixel scripts (strictly ID-validated, never arbitrary raw scripts)
    if (seo?.yandexMetrikaId && /^\d{5,12}$/.test(seo.yandexMetrikaId)) {
      const ymId = seo.yandexMetrikaId;
      metaParts.push(`<script type="text/javascript">
      (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
      (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
      ym(${ymId}, "init", { clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:true });
    </script>`);
      bodyNoscriptTags += `<noscript><div><img src="https://mc.yandex.ru/watch/${ymId}" style="position:absolute; left:-9999px;" alt="" /></div></noscript>`;
    }

    if (seo?.googleAnalyticsId && /^G-[A-Z0-9]{4,18}$/.test(seo.googleAnalyticsId)) {
      const gaId = seo.googleAnalyticsId;
      metaParts.push(
        `<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`,
        `<script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');</script>`
      );
    }

    if (seo?.googleTagManagerId && /^GTM-[A-Z0-9]{4,14}$/.test(seo.googleTagManagerId)) {
      const gtmId = seo.googleTagManagerId;
      metaParts.push(`<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');</script>`);
      bodyNoscriptTags += `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
    }

    if (seo?.vkPixelId && /^\d{4,14}$/.test(seo.vkPixelId)) {
      const vkId = seo.vkPixelId;
      metaParts.push(`<script type="text/javascript">
      var _tmr = window._tmr || (window._tmr = []);
      _tmr.push({id: "${vkId}", type: "pageView", start: (new Date()).getTime()});
      (function (d, w, id) {
        if (d.getElementById(id)) return;
        var ts = d.createElement("script"); ts.type = "text/javascript"; ts.async = true; ts.id = id;
        ts.src = "https://top-fwz1.mail.ru/js/code.js";
        var f = function () {var s = d.getElementsByTagName("script")[0]; s.parentNode.insertBefore(ts, s);};
        if (w.opera == "[object Opera]") { d.addEventListener("DOMContentLoaded", f, false); } else { f(); }
      })(document, window, "tmr-code");
    </script>`);
      bodyNoscriptTags += `<noscript><div><img src="https://top-fwz1.mail.ru/counter?id=${vkId};js=na" style="position:absolute;left:-9999px;" alt="Top.Mail.Ru" /></div></noscript>`;
    }

    headTags = metaParts.filter(Boolean).join('\n    ');
  }

  let output = templateHtml.replace(
    /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
    `<!-- SEO_HEAD_START -->\n    ${headTags}\n    <!-- SEO_HEAD_END -->`
  );

  output = output.replace(
    /<!-- ANALYTICS_NOSCRIPT_START -->[\s\S]*?<!-- ANALYTICS_NOSCRIPT_END -->/,
    bodyNoscriptTags
      ? `<!-- ANALYTICS_NOSCRIPT_START -->\n    ${bodyNoscriptTags}\n    <!-- ANALYTICS_NOSCRIPT_END -->`
      : '<!-- ANALYTICS_NOSCRIPT_START --><!-- ANALYTICS_NOSCRIPT_END -->'
  );

  return output;
}
