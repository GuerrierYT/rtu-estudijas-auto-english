(async () => {
  'use strict';

  const MANUAL_OVERRIDE_KEY = 'rtu_auto_en_manual_override';
  const AUTO_SWITCHED_KEY = 'rtu_auto_en_just_switched';
  const FAILED_PATHS_KEY = 'rtu_auto_en_forced_paths';
  const LAST_ATTEMPT_KEY = 'rtu_auto_en_last_attempt';

  const EXCLUDED_PATH_PREFIXES = [
    '/auth/',
    '/login/',
    '/pluginfile.php',
    '/draftfile.php',
    '/tokenpluginfile.php',
    '/webservice/',
    '/lib/',
    '/theme/',
    '/pix/',
    '/blocks/',
    '/mod/quiz/processattempt.php',
    '/admin/tool/oauth2/'
  ];

  function isEnglish(lang) {
    if (!lang) return false;
    const normalized = lang.trim().toLowerCase();
    return normalized === 'en' || normalized.startsWith('en-') || normalized.startsWith('en_');
  }

  function getSessionItem(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function setSessionItem(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }

  function removeSessionItem(key) {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }

  function getJsonSessionItem(key, fallback = null) {
    const raw = getSessionItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function getFailedPaths() {
    const paths = getJsonSessionItem(FAILED_PATHS_KEY, []);
    return Array.isArray(paths) ? paths : [];
  }

  function addFailedPath(pathname) {
    const paths = getFailedPaths();
    if (!paths.includes(pathname)) {
      paths.push(pathname);
      setSessionItem(FAILED_PATHS_KEY, JSON.stringify(paths));
    }
  }

  function removeFailedPath(pathname) {
    const paths = getFailedPaths();
    if (paths.includes(pathname)) {
      const updated = paths.filter((p) => p !== pathname);
      setSessionItem(FAILED_PATHS_KEY, JSON.stringify(updated));
    }
  }

  let enabled = true;
  try {
    const result = await chrome.storage.local.get({ enabled: true });
    enabled = Boolean(result.enabled);
  } catch {
    enabled = true;
  }

  if (!enabled) {
    return;
  }

  if (document.contentType && !document.contentType.toLowerCase().includes('html')) {
    return;
  }

  const url = new URL(window.location.href);
  if (EXCLUDED_PATH_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    return;
  }

  // Respect manual language changes triggered via Moodle's Valoda menu or links
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const anchor = target.closest('a[href]');
    if (!anchor) return;

    let linkUrl;
    try {
      linkUrl = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }

    if (linkUrl.origin !== window.location.origin) return;

    const clickedLang = linkUrl.searchParams.get('lang');
    if (!clickedLang) return;

    if (!isEnglish(clickedLang)) {
      setSessionItem(MANUAL_OVERRIDE_KEY, '1');
    } else {
      removeSessionItem(MANUAL_OVERRIDE_KEY);
    }
  }, true);

  const htmlLang = (document.documentElement?.getAttribute('lang') || '').trim().toLowerCase();
  const langParam = url.searchParams.get('lang');

  if (langParam) {
    if (!isEnglish(langParam)) {
      setSessionItem(MANUAL_OVERRIDE_KEY, '1');
      return;
    }

    removeSessionItem(MANUAL_OVERRIDE_KEY);

    if (isEnglish(htmlLang)) {
      removeFailedPath(url.pathname);
      if (getSessionItem(AUTO_SWITCHED_KEY) === '1') {
        removeSessionItem(AUTO_SWITCHED_KEY);
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('lang');
        window.history.replaceState(null, '', cleanUrl.toString());
      }
      return;
    }

    // URL already asked for English, yet Moodle rendered non-English (e.g., course-forced language)
    addFailedPath(url.pathname);
    removeSessionItem(AUTO_SWITCHED_KEY);
    return;
  }

  if (getSessionItem(MANUAL_OVERRIDE_KEY) === '1') {
    return;
  }

  if (!htmlLang || isEnglish(htmlLang)) {
    removeSessionItem(AUTO_SWITCHED_KEY);
    return;
  }

  if (getFailedPaths().includes(url.pathname)) {
    return;
  }

  const attemptKey = url.pathname + url.search;
  const lastAttempt = getJsonSessionItem(LAST_ATTEMPT_KEY);
  const now = Date.now();
  if (lastAttempt && lastAttempt.key === attemptKey && (now - lastAttempt.ts) < 5000) {
    // Guard against server-side redirects that strip ?lang=en without changing language
    addFailedPath(url.pathname);
    return;
  }

  let targetLang = 'en';
  const enLink = document.querySelector('a[href*="lang=en"]');
  if (enLink instanceof HTMLAnchorElement) {
    try {
      const enUrl = new URL(enLink.href, window.location.href);
      const candidate = enUrl.searchParams.get('lang');
      if (candidate && isEnglish(candidate)) {
        targetLang = candidate;
      }
    } catch {
      // Keep default 'en'
    }
  }

  const targetUrl = new URL(window.location.href);
  targetUrl.searchParams.set('lang', targetLang);

  setSessionItem(AUTO_SWITCHED_KEY, '1');
  setSessionItem(LAST_ATTEMPT_KEY, JSON.stringify({ key: attemptKey, ts: now }));
  window.location.replace(targetUrl.toString());
})();
