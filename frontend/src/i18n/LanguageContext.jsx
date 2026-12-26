import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from './languages';
import { translations } from './translations';
import { lookupStaticOrPattern, shouldSkipTextForTranslation } from './siteDictionary';
import { api } from '../api';

const LanguageContext = createContext(null);

const STORAGE_KEY = 'agriwise_preferred_language';
const DYN_CACHE_PREFIX = 'agriwise_dyn_tx_v1_';

function loadDynCache(langCode) {
  if (!langCode || langCode === 'en') return {};
  try {
    const raw = localStorage.getItem(`${DYN_CACHE_PREFIX}${langCode}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage read error
  }
  return {};
}

function saveDynCache(langCode, cacheObj) {
  if (!langCode || langCode === 'en') return;
  try {
    // Keep cache bounded at 1200 most recent entries per language
    const entries = Object.entries(cacheObj);
    const trimmed = entries.length > 1200 ? Object.fromEntries(entries.slice(-1200)) : cacheObj;
    localStorage.setItem(`${DYN_CACHE_PREFIX}${langCode}`, JSON.stringify(trimmed));
  } catch {
    // ignore quota error
  }
}

export function LanguageProvider({ children, currentUser }) {
  // Determine initial language from localStorage -> currentUser -> default
  const [currentLang, setCurrentLang] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) {
        return stored;
      }
      if (currentUser?.preferred_language && SUPPORTED_LANGUAGES.some((l) => l.code === currentUser.preferred_language)) {
        return currentUser.preferred_language;
      }
    } catch {
      // fallback
    }
    return DEFAULT_LANGUAGE;
  });

  // Sync only if no explicit browser selection exists yet
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) {
        return;
      }
    } catch {
      // ignore
    }
    if (currentUser?.preferred_language && SUPPORTED_LANGUAGES.some((l) => l.code === currentUser.preferred_language)) {
      if (currentUser.preferred_language !== currentLang) {
        setCurrentLang(currentUser.preferred_language);
        try {
          localStorage.setItem(STORAGE_KEY, currentUser.preferred_language);
        } catch {
          // ignore
        }
      }
    }
  }, [currentUser, currentLang]);

  // Update HTML tag lang attribute
  useEffect(() => {
    document.documentElement.lang = currentLang;
    document.documentElement.setAttribute('data-agri-lang', currentLang);
  }, [currentLang]);

  // Translation function for explicit t(key, fallback) calls
  const t = useCallback(
    (path, fallback = '') => {
      if (!path) return fallback;
      const parts = path.split('.');

      // 1. Try current language
      let current = translations[currentLang];
      let found = true;
      for (const p of parts) {
        if (current && typeof current === 'object' && p in current) {
          current = current[p];
        } else {
          found = false;
          break;
        }
      }
      if (found && typeof current === 'string') {
        return current;
      }

      // 2. Try English fallback
      let enCurrent = translations['en'];
      let enFound = true;
      for (const p of parts) {
        if (enCurrent && typeof enCurrent === 'object' && p in enCurrent) {
          enCurrent = enCurrent[p];
        } else {
          enFound = false;
          break;
        }
      }
      if (enFound && typeof enCurrent === 'string') {
        return enCurrent;
      }

      return fallback || path;
    },
    [currentLang]
  );

  // Language switcher
  const changeLanguage = useCallback(async (newLangCode) => {
    if (!SUPPORTED_LANGUAGES.some((l) => l.code === newLangCode)) {
      return;
    }

    setCurrentLang(newLangCode);
    try {
      localStorage.setItem(STORAGE_KEY, newLangCode);
    } catch (err) {
      console.warn('Could not save language to localStorage:', err);
    }

    // Sync preference to user account if authenticated
    const token = api.getToken();
    if (token) {
      try {
        await api.updatePreferences({ preferred_language: newLangCode });
        const cachedUser = api.getUser();
        if (cachedUser) {
          cachedUser.preferred_language = newLangCode;
          api.setUser(cachedUser);
        }
      } catch (err) {
        console.warn('Could not sync language preference to backend:', err);
      }
    }
  }, []);

  const currentLanguageObj = useMemo(() => {
    return SUPPORTED_LANGUAGES.find((l) => l.code === currentLang) || SUPPORTED_LANGUAGES[0];
  }, [currentLang]);

  // --- Whole-Site DOM Translation Engine (Static Dictionary + Live LLM Batch Cache) ---
  const originalTextMapRef = useRef(new WeakMap());
  const translatedTextMapRef = useRef(new WeakMap());
  const originalAttrMapRef = useRef(new WeakMap());
  const dynCacheRef = useRef({});
  const pendingTextsRef = useRef(new Set());
  const retryCountRef = useRef(new Map());
  const batchTimerRef = useRef(null);
  const scanTimerRef = useRef(null);
  const origDocTitleRef = useRef(typeof document !== 'undefined' ? document.title : '');
  const activeLangRef = useRef(currentLang);
  activeLangRef.current = currentLang;

  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;

    dynCacheRef.current = loadDynCache(currentLang);
    pendingTextsRef.current.clear();
    retryCountRef.current.clear();

    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'SVG']);

    const isInsideSkippedAncestor = (node) => {
      let el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      while (el) {
        if (SKIP_TAGS.has(el.tagName)) return true;
        if (el.getAttribute && el.getAttribute('data-no-translate') === 'true') return true;
        if (el.isContentEditable) return true;
        el = el.parentElement;
      }
      return false;
    };

    const translateString = (raw, langCode, enqueueMissing) => {
      const m = raw.match(/^(\s*)(.*?)(\s*)$/s);
      if (!m) return raw;
      const [, lead, core, trail] = m;
      if (!core || shouldSkipTextForTranslation(core)) return raw;

      const hit = lookupStaticOrPattern(core, langCode, dynCacheRef.current);
      if (hit) {
        return `${lead}${hit}${trail}`;
      }

      const retries = retryCountRef.current.get(core) || 0;
      if (enqueueMissing && core.length <= 1000 && retries < 3) {
        pendingTextsRef.current.add(core);
      }
      return raw;
    };

    const processTextNode = (node, langCode, enqueueMissing) => {
      if (!node || node.nodeType !== Node.TEXT_NODE) return;
      if (isInsideSkippedAncestor(node)) return;

      const curVal = node.nodeValue || '';
      const lastWritten = translatedTextMapRef.current.get(node);
      let orig = originalTextMapRef.current.get(node);

      // Capture fresh React-written source text whenever the value differs from our last write
      if (orig === undefined || curVal !== lastWritten) {
        orig = curVal;
        originalTextMapRef.current.set(node, orig);
      }

      if (langCode === 'en') {
        if (curVal !== orig) {
          translatedTextMapRef.current.set(node, orig);
          node.nodeValue = orig;
        }
        return;
      }

      const nextVal = translateString(orig, langCode, enqueueMissing);
      if (nextVal !== curVal) {
        translatedTextMapRef.current.set(node, nextVal);
        node.nodeValue = nextVal;
      } else {
        translatedTextMapRef.current.set(node, curVal);
      }
    };

    const ATTRS = ['placeholder', 'title', 'aria-label'];
    const processElementAttrs = (el, langCode, enqueueMissing) => {
      if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
      if (SKIP_TAGS.has(el.tagName) || el.getAttribute?.('data-no-translate') === 'true') return;

      let record = originalAttrMapRef.current.get(el);
      if (!record) {
        record = { orig: {}, written: {} };
        originalAttrMapRef.current.set(el, record);
      }

      for (const attr of ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const curAttr = el.getAttribute(attr) || '';
        if (record.orig[attr] === undefined || curAttr !== record.written[attr]) {
          record.orig[attr] = curAttr;
        }

        const origAttr = record.orig[attr];
        if (langCode === 'en') {
          if (curAttr !== origAttr) {
            record.written[attr] = origAttr;
            el.setAttribute(attr, origAttr);
          }
          continue;
        }

        const nextAttr = translateString(origAttr, langCode, enqueueMissing);
        if (nextAttr !== curAttr) {
          record.written[attr] = nextAttr;
          el.setAttribute(attr, nextAttr);
        } else {
          record.written[attr] = curAttr;
        }
      }
    };

    const scanSubtree = (root, langCode, enqueueMissing = true) => {
      if (!root) return;
      if (root.nodeType === Node.TEXT_NODE) {
        processTextNode(root, langCode, enqueueMissing);
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE) return;

      processElementAttrs(root, langCode, enqueueMissing);
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
      );
      let current = walker.nextNode();
      while (current) {
        if (current.nodeType === Node.TEXT_NODE) {
          processTextNode(current, langCode, enqueueMissing);
        } else if (current.nodeType === Node.ELEMENT_NODE) {
          processElementAttrs(current, langCode, enqueueMissing);
        }
        current = walker.nextNode();
      }
    };

    const flushBatchQueue = async () => {
      const langCode = activeLangRef.current;
      if (langCode === 'en' || pendingTextsRef.current.size === 0) return;

      const batch = Array.from(pendingTextsRef.current).slice(0, 60);
      batch.forEach((s) => pendingTextsRef.current.delete(s));

      const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
      try {
        const res = await api.translateTexts(langCode, `${langObj?.nativeName || ''} (${langObj?.name || langCode})`, batch);
        if (activeLangRef.current !== langCode) return;

        const map = res?.translations || {};
        let added = 0;
        for (const orig of batch) {
          if (map[orig] && map[orig].trim()) {
            dynCacheRef.current[orig] = map[orig].trim();
            retryCountRef.current.delete(orig);
            added += 1;
          } else {
            retryCountRef.current.set(orig, (retryCountRef.current.get(orig) || 0) + 1);
          }
        }
        if (added > 0) {
          saveDynCache(langCode, dynCacheRef.current);
          scanSubtree(document.body, langCode, false);
        }
      } catch {
        batch.forEach((s) => retryCountRef.current.set(s, (retryCountRef.current.get(s) || 0) + 1));
      }

      if (pendingTextsRef.current.size > 0 && activeLangRef.current === langCode) {
        batchTimerRef.current = setTimeout(flushBatchQueue, 220);
      }
    };

    const scheduleBatchFlush = () => {
      if (batchTimerRef.current) clearTimeout(batchTimerRef.current);
      if (pendingTextsRef.current.size > 0 && activeLangRef.current !== 'en') {
        batchTimerRef.current = setTimeout(flushBatchQueue, 120);
      }
    };

    // Translate document title cleanly
    if (origDocTitleRef.current) {
      document.title =
        currentLang === 'en'
          ? origDocTitleRef.current
          : translateString(origDocTitleRef.current, currentLang, true);
    }

    // Initial full DOM pass
    scanSubtree(document.body, currentLang, true);
    scheduleBatchFlush();

    // Observe dynamic UI changes (tab switches, modals, async API data)
    const pendingRoots = new Set();
    const observer = new MutationObserver((mutations) => {
      const langCode = activeLangRef.current;
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target) {
          const curVal = m.target.nodeValue || '';
          if (curVal !== translatedTextMapRef.current.get(m.target)) {
            pendingRoots.add(m.target);
          }
        } else if (m.type === 'attributes' && m.target && m.attributeName) {
          const record = originalAttrMapRef.current.get(m.target);
          const curAttr = m.target.getAttribute(m.attributeName) || '';
          if (!record || curAttr !== record.written?.[m.attributeName]) {
            pendingRoots.add(m.target);
          }
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => pendingRoots.add(n));
        }
      }

      if (pendingRoots.size === 0) return;
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      scanTimerRef.current = setTimeout(() => {
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();
        for (const r of roots) {
          if (r.isConnected) {
            scanSubtree(r, langCode, true);
          }
        }
        scheduleBatchFlush();
      }, 24);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });

    return () => {
      observer.disconnect();
      if (batchTimerRef.current) clearTimeout(batchTimerRef.current);
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, [currentLang]);

  const value = useMemo(
    () => ({
      currentLang,
      currentLanguageObj,
      setLanguage: changeLanguage,
      t,
      languages: SUPPORTED_LANGUAGES,
      greeting: currentLanguageObj.greeting,
    }),
    [currentLang, currentLanguageObj, changeLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
