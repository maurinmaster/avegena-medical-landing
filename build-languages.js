const fs = require('fs');
const path = require('path');
const vm = require('vm');

// ==========================================
// CONFIGURATION
// ==========================================
const DOMAIN = 'https://www.avegena.ch'; // Replace with actual production domain

const LANGUAGES = {
  de: {
    code: 'de-CH',
    name: 'DE',
    path: '', // Root directory
    titleSuffix: 'Personalisierte Medizin',
    description: 'Avegena Medical Center – Ihr Schweizer Zentrum für personalisierte Medizin, Langlebigkeit und seltene Krankheiten. Individuelle Behandlungsansätze mit über 20 Jahren Erfahrung.',
    keywords: 'personalisierte Medizin, Langlebigkeit, seltene Krankheiten, Schweiz, Avegena',
    schemaSpecialties: ['Personalisierte Medizin', 'Langlebigkeit', 'Seltene Krankheiten', 'Cannabinoid-Therapie']
  },
  fr: {
    code: 'fr-CH',
    name: 'FR',
    path: 'fr',
    titleSuffix: 'Médecine personnalisée',
    description: 'Centre Médical Avegena – Votre centre suisse pour la médecine personnalisée, la longévité et les maladies rares. Approches thérapeutiques personnalisées avec plus de 20 ans d\'expérience.',
    keywords: 'médecine personnalisée, longévité, maladies rares, Suisse, Avegena',
    schemaSpecialties: ['Médecine personnalisée', 'Longévité', 'Maladies rares', 'Thérapie par les cannabinoïdes']
  },
  it: {
    code: 'it-CH',
    name: 'IT',
    path: 'it',
    titleSuffix: 'Medicina personalizzata',
    description: 'Avegena Medical Center – Il vostro centro svizzero per la medicina personalizzata, la longevità e le malattie rare. Approcci terapeutici personalizzati con oltre 20 anni di esperienza.',
    keywords: 'medicina personalizzata, longevità, malattie rare, Svizzera, Avegena',
    schemaSpecialties: ['Medicina personalizzata', 'Longevità', 'Malattie rare', 'Terapia con cannabinoidi']
  },
  en: {
    code: 'en-CH',
    name: 'EN',
    path: 'en',
    titleSuffix: 'Personalized Medicine',
    description: 'Avegena Medical Center – Your Swiss center for personalized medicine, longevity, and rare diseases. Individualized treatment plans backed by over 20 years of experience.',
    keywords: 'personalized medicine, longevity, rare diseases, Switzerland, Avegena',
    schemaSpecialties: ['Personalized Medicine', 'Longevity', 'Rare Diseases', 'Cannabinoid Therapy']
  },
  'pt-br': {
    code: 'pt-BR',
    name: 'PT',
    path: 'pt',
    titleSuffix: 'Medicina personalizada',
    description: 'Avegena Medical Center – Seu centro suíço de medicina personalizada, longevidade e doenças raras. Planos de tratamento individualizados com mais de 20 anos de experiência.',
    keywords: 'medicina personalizada, longevidade, doenças raras, Suíça, Avegena',
    schemaSpecialties: ['Medicina Personalizada', 'Longevidade', 'Doenças Raras', 'Terapia com Canabinoides']
  }
};

// ==========================================
// LOAD TRANSLATIONS FROM i18n.js
// ==========================================
console.log('Loading translations from assets/js/i18n.js...');
const i18nPath = path.join(__dirname, 'assets', 'js', 'i18n.js');
const i18nContent = fs.readFileSync(i18nPath, 'utf8');

const sandbox = {};
try {
  vm.runInNewContext(i18nContent + '\nexports.translations = translations;', { exports: sandbox });
} catch (err) {
  console.error('Error executing i18n.js content in sandbox:', err);
  process.exit(1);
}
const translations = sandbox.translations;

if (!translations) {
  console.error('Translations variable not defined in i18n.js');
  process.exit(1);
}

// Read index.html as a template
const templatePath = path.join(__dirname, 'index.html');
const templateHtml = fs.readFileSync(templatePath, 'utf8');

// Clean up existing build files in subdirectories (keep it clean)
Object.keys(LANGUAGES).forEach((langKey) => {
  const cfg = LANGUAGES[langKey];
  if (cfg.path) {
    const dir = path.join(__dirname, cfg.path);
    if (fs.existsSync(dir)) {
      console.log(`Cleaning old files in directory: ${cfg.path}`);
      fs.readdirSync(dir).forEach(file => {
        fs.unlinkSync(path.join(dir, file));
      });
    } else {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
});

// ==========================================
// GENERATION LOOP
// ==========================================
Object.keys(LANGUAGES).forEach((langKey) => {
  const cfg = LANGUAGES[langKey];
  console.log(`Generating pre-rendered HTML for: ${cfg.code} (${langKey})`);

  let html = templateHtml;

  // 0. Clean up existing injected blocks so we don't duplicate them
  html = html.replace(/<!-- Language Preference Detection & Root Redirection -->\s*<script>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<!-- Language Preference Preservation -->\s*<script>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<link rel="canonical"[^>]*>/gi, '');
  html = html.replace(/<link rel="alternate"[^>]*>/gi, '');
  html = html.replace(/<!-- Swiss Geo-Targeting Tags -->\s*<meta name="geo\.region"[^>]*>\s*<meta name="geo\.placename"[^>]*>\s*<meta name="geo\.position"[^>]*>\s*<meta name="ICBM"[^>]*>/gi, '');
  html = html.replace(/<!-- Localized Schema\.org JSON-LD Structured Data -->\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

  // 1. Set html lang attribute
  html = html.replace(/<html lang="[^"]+"/, `<html lang="${cfg.code === 'pt-BR' ? 'pt-BR' : cfg.code.split('-')[0]}"`);

  // 2. Set translated head metadata (title, description, keywords)
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>Avegena Medical Center | ${cfg.titleSuffix}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${cfg.description}"`);
  html = html.replace(/<meta name="keywords" content="[^"]*"/, `<meta name="keywords" content="${cfg.keywords}"`);

  // 3. Inject SEO Geotargeting and Canonical/Hreflang Tags
  const alternateLinks = Object.keys(LANGUAGES).map((key) => {
    const lCfg = LANGUAGES[key];
    const urlPath = lCfg.path ? `/${lCfg.path}/` : '/';
    return `  <link rel="alternate" hreflang="${lCfg.code}" href="${DOMAIN}${urlPath}" />`;
  }).join('\n');

  const defaultAlternate = `  <link rel="alternate" hreflang="x-default" href="${DOMAIN}/" />`;
  const selfUrlPath = cfg.path ? `/${cfg.path}/` : '/';
  const canonicalLink = `  <link rel="canonical" href="${DOMAIN}${selfUrlPath}" />`;

  const geotargetingTags = `
  <!-- Swiss Geo-Targeting Tags -->
  <meta name="geo.region" content="CH-LU" />
  <meta name="geo.placename" content="Geuensee" />
  <meta name="geo.position" content="47.1994;8.1189" />
  <meta name="ICBM" content="47.1994, 8.1189" />`;

  const seoHeaderBlock = `\n${canonicalLink}\n${alternateLinks}\n${defaultAlternate}${geotargetingTags}`;

  // Insert before </head>
  html = html.replace('</head>', `${seoHeaderBlock}\n</head>`);

  // 4. Inject Localized Schema.org Structured Data
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    'name': 'Avegena Medical Center',
    'image': `${DOMAIN}/assets/images/logo-avegena.png`,
    '@id': `${DOMAIN}/#medicalcenter`,
    'url': `${DOMAIN}/`,
    'telephone': '+41 41 921 66 66',
    'priceRange': 'CHF',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': 'Postmatte 4',
      'addressLocality': 'Geuensee',
      'postalCode': '6232',
      'addressRegion': 'LU',
      'addressCountry': 'CH'
    },
    'geo': {
      '@type': 'GeoCoordinates',
      'latitude': 47.1994,
      'longitude': 8.1189
    },
    'openingHoursSpecification': {
      '@type': 'OpeningHoursSpecification',
      'dayOfWeek': [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday'
      ],
      'opens': '08:00',
      'closes': '18:00'
    },
    'areaServed': {
      '@type': 'AdministrativeArea',
      'name': 'Zentralschweiz'
    },
    'knowsAbout': cfg.schemaSpecialties
  };

  const schemaScript = `\n  <!-- Localized Schema.org JSON-LD Structured Data -->\n  <script type="application/ld+json">\n  ${JSON.stringify(schemaData, null, 2)}\n  </script>`;
  html = html.replace('</head>', `${schemaScript}\n</head>`);

  // 5. Inject Client-Side Language Preference Preservation & Redirection Code
  let loaderScript = '';
  if (cfg.path === '') {
    // Root index.html: Redirect user if a non-German preference exists in localStorage
    loaderScript = `
  <!-- Language Preference Detection & Root Redirection -->
  <script>
    (function() {
      var savedLang = localStorage.getItem("preferredLanguage");
      var currentLang = "de";
      if (savedLang && savedLang !== currentLang) {
        var validLangs = ${JSON.stringify(Object.keys(LANGUAGES))};
        if (validLangs.indexOf(savedLang) !== -1) {
          var target = savedLang === "de" ? "" : savedLang.split("-")[0] + "/";
          var path = window.location.pathname;
          if (path === "/" || path.endsWith("/index.html") || path.endsWith("/")) {
            window.location.href = window.location.origin + "/" + target;
          }
        }
      } else if (!savedLang) {
        var browserLang = (navigator.language || navigator.userLanguage).toLowerCase();
        var targetLang = null;
        if (browserLang.startsWith("fr")) targetLang = "fr";
        else if (browserLang.startsWith("it")) targetLang = "it";
        else if (browserLang.startsWith("en")) targetLang = "en";
        else if (browserLang.startsWith("pt")) targetLang = "pt";
        
        if (targetLang) {
          localStorage.setItem("preferredLanguage", targetLang === "pt" ? "pt-br" : targetLang);
          window.location.href = window.location.origin + "/" + targetLang + "/";
        }
      }
    })();
  </script>`;
  } else {
    // Localized subdirectory pages: Save current language selection when visited
    loaderScript = `
  <!-- Language Preference Preservation -->
  <script>
    localStorage.setItem("preferredLanguage", "${langKey}");
  </script>`;
  }
  html = html.replace('<head>', `<head>${loaderScript}`);

  // 6. Static Translations Replacement (data-i18n & data-i18n-placeholder)
  const langTranslations = translations[langKey];

  // Match tags like: <span data-i18n="key">content</span>
  const dataI18nRegex = /(<[a-zA-Z0-9\-]+[^>]*data-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/([a-zA-Z0-9\-]+)>)/g;
  html = html.replace(dataI18nRegex, (match, openTag, key, innerText, closeTag) => {
    if (langTranslations && langTranslations[key] !== undefined) {
      return openTag + langTranslations[key] + closeTag;
    }
    return match;
  });

  // Match tags with placeholder data-i18n-placeholder
  const placeholderRegex = /(<[a-zA-Z0-9\-]+[^>]*data-i18n-placeholder="([^"]+)"[^>]*>)/g;
  html = html.replace(placeholderRegex, (match, tagContent, key) => {
    if (langTranslations && langTranslations[key] !== undefined) {
      const val = langTranslations[key];
      if (tagContent.includes('placeholder=')) {
        return tagContent.replace(/placeholder="[^"]*"/, `placeholder="${val}"`);
      } else {
        return tagContent.replace(/>$/, ` placeholder="${val}">`);
      }
    }
    return match;
  });

  // 7. Re-write Language Switches to absolute clean anchor links instead of JavaScript clicks
  // This lets bots index all versions naturally.
  // We'll replace buttons inside elements with specific data-lang values.
  
  // Desktop Menu Switchers replacement
  const dropdownButtonRegex = /<(?:button|a)[^>]*class="flex w-full items-center px-4 py-2[^>]*data-lang="([^"]+)"[^>]*>([\s\S]*?)<\/(?:button|a)>/g;
  html = html.replace(dropdownButtonRegex, (match, targetLang, labelText) => {
    const targetCfg = LANGUAGES[targetLang];
    const targetUrl = cfg.path ? `../${targetCfg.path ? targetCfg.path + '/index.html' : 'index.html'}` : (targetCfg.path ? `${targetCfg.path}/index.html` : 'index.html');
    const isActive = targetLang === langKey;
    const classes = isActive 
      ? 'flex w-full items-center px-4 py-2 text-sm text-left text-foreground hover:bg-secondary font-semibold'
      : 'flex w-full items-center px-4 py-2 text-sm text-left text-muted-foreground hover:bg-secondary';
    return `<a href="${targetUrl}" data-lang="${targetLang}" class="${classes}" role="menuitem">${labelText}</a>`;
  });

  // Mobile Menu Switchers replacement
  const mobileButtonRegex = /<(?:button|a)[^>]*class="mobile-lang-btn[^>]*data-lang="([^"]+)"[^>]*>([\s\S]*?)<\/(?:button|a)>/g;
  html = html.replace(mobileButtonRegex, (match, targetLang, labelText) => {
    const targetCfg = LANGUAGES[targetLang];
    const targetUrl = cfg.path ? `../${targetCfg.path ? targetCfg.path + '/index.html' : 'index.html'}` : (targetCfg.path ? `${targetCfg.path}/index.html` : 'index.html');
    const isActive = targetLang === langKey;
    const classes = isActive
      ? 'mobile-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white border border-border text-foreground font-semibold'
      : 'mobile-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white/10 border border-border/50 text-muted-foreground hover:bg-secondary hover:text-foreground';
    return `<a href="${targetUrl}" data-lang="${targetLang}" class="${classes}">${labelText}</a>`;
  });

  // Footer Switchers replacement
  const footerButtonRegex = /<(?:button|a)[^>]*class="footer-lang-btn[^>]*data-lang="([^"]+)"[^>]*>([\s\S]*?)<\/(?:button|a)>/g;
  html = html.replace(footerButtonRegex, (match, targetLang, labelText) => {
    const targetCfg = LANGUAGES[targetLang];
    const targetUrl = cfg.path ? `../${targetCfg.path ? targetCfg.path + '/index.html' : 'index.html'}` : (targetCfg.path ? `${targetCfg.path}/index.html` : 'index.html');
    const isActive = targetLang === langKey;
    const classes = isActive
      ? 'footer-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white text-foreground font-semibold'
      : 'footer-lang-btn px-3 py-1.5 text-sm rounded-md transition-colors bg-white/10 text-white/70 hover:bg-white/20';
    return `<a href="${targetUrl}" data-lang="${targetLang}" class="${classes}" ${isActive ? 'aria-current="page"' : ''}>${labelText}</a>`;
  });

  // Also replace the main Desktop Dropdown Button Label text: e.g. "DE" with active language name
  html = html.replace(/<button type="button" class="[^"]*" id="lang-menu-btn"[\s\S]*?<span>[A-Z]+<\/span>/, (match) => {
    return match.replace(/<span>[A-Z]+<\/span>/, `<span>${cfg.name}</span>`);
  });

  // 8. Fix Relative Asset & Internal Section Links for Subdirectories
  if (cfg.path) {
    // We are in a subdirectory (e.g. "fr/index.html")
    // All relative assets starting with "assets/" need to be prefixed with "../"
    html = html.replace(/(href|src)="assets\//g, '$1="../assets/');
    
    // Also anchor links inside the menu, footer, CTAs that target sections on the main landing (e.g., href="#ueber-uns")
    // must point back to the local page if it's the same localized page, which works perfectly since it's a single page landing!
    // So anchor links like href="#ueber-uns" still work perfectly on their localized relative path.
  }

  // 9. Write the translated output to file
  const outDir = cfg.path ? path.join(__dirname, cfg.path) : __dirname;
  const outFile = path.join(outDir, 'index.html');
  fs.writeFileSync(outFile, html, 'utf8');
  console.log(`Successfully compiled: ${outFile}`);
});

console.log('Static localized generation finished successfully.');
