'use strict';
window.christmasLocale = (() => {
  const names = {
    en:'English', id:'Bahasa Indonesia', pt:'Português (Brasil)', th:'ไทย', vi:'Tiếng Việt',
    es:'Español', ar:'العربية', da:'Dansk', de:'Deutsch', fr:'Français', hi:'हिन्दी',
    it:'Italiano', ja:'日本語', ko:'한국어', ms:'Bahasa Melayu', nl:'Nederlands', no:'Norsk',
    pl:'Polski', sv:'Svenska', tl:'Filipino', tr:'Türkçe', zh:'简体中文', 'zh-TW':'繁體中文'
  };
  // A market's default can be changed independently of the visitor, tree and brand.
  const markets = {
    en:'US GB CA AU NZ IE SG', id:'ID', pt:'BR PT AO MZ CV', th:'TH', vi:'VN',
    es:'MX ES AR BO CL CO CR CU DO EC GT HN NI PA PE PR PY SV UY VE',
    ar:'AE BH DZ EG IQ JO KW LB LY MA OM PS QA SA SD SY TN YE', da:'DK',
    de:'DE AT CH LI', fr:'FR BE LU MC CI SN', hi:'IN', it:'IT SM', ja:'JP', ko:'KR',
    ms:'MY BN', nl:'NL SR', no:'NO', pl:'PL', sv:'SE', tl:'PH', tr:'TR',
    zh:'CN', 'zh-TW':'TW HK MO'
  };
  const countries = new Map(Object.entries(markets).flatMap(([lang,list])=>list.split(' ').map(country=>[country,lang])));
  const catalogs = Object.create(null);
  const storageKey = 'christmas.language';
  let active;
  function normalize(value) {
    if (typeof value !== 'string' || !value) return null;
    const tag = value.trim().toLowerCase().replaceAll('_','-');
    if (tag.split('-')[0] === 'zh') return /(?:^|-)(tw|hk|mo|hant)(?:-|$)/.test(tag) ? 'zh-TW' : 'zh';
    const base = tag.split('-')[0];
    if (base === 'fil') return 'tl';
    if (base === 'nb' || base === 'nn') return 'no';
    return Object.hasOwn(names,base) ? base : null;
  }
  function resolve(params, browserLanguages) {
    let saved;
    try { saved = localStorage.getItem(storageKey); } catch (_) {}
    return countries.get((params.get('country') || '').trim().toUpperCase()) ||
      [params.get('lang'), saved, ...(browserLanguages || [])].map(normalize).find(Boolean) || 'en';
  }
  function remember(lang) { try { localStorage.setItem(storageKey,lang); } catch (_) {} }
  async function activate(lang) {
    if (!Object.hasOwn(names,lang)) throw Error('unsupported_language');
    if (!catalogs[lang]) {
      await new Promise((resolve,reject)=>{
        const script = document.createElement('script');
        script.src = 'assets/locales/' + lang + '.js?v=' + versions[lang];
        script.onload = () => { script.remove(); catalogs[lang] ? resolve() : reject(Error('invalid_catalog')); };
        script.onerror = () => { script.remove(); reject(Error('locale_unavailable')); };
        document.head.append(script);
      });
    }
    active = lang;
    document.documentElement.lang = ({zh:'zh-CN',pt:'pt-BR',tl:'fil'})[lang] || lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
  function text(key,values={}) {
    return catalogs[active][key].replace(/\{(\w+)\}/g, (_,name)=>values[name] ?? '');
  }
  const versions = {
  "en": "c42ab5a31a92",
  "zh": "fe052e1d88f3",
  "zh-TW": "a100dfc00cbc",
  "pt": "a42b1e0ab642",
  "es": "e0ef0272c419",
  "id": "1ab81f8dd236",
  "th": "e2458b3ca19a",
  "vi": "1ae14e1dfc2c",
  "ar": "2d4738004faf",
  "da": "df0f5175d321",
  "de": "aa9ef75ab138",
  "fr": "5f32ebe6b9bb",
  "hi": "714323cf6605",
  "it": "7bd288d03638",
  "ja": "59037435d3cc",
  "ko": "44a7326290e3",
  "ms": "6ec052d80e53",
  "nl": "1abb5d43faa2",
  "no": "b46487225d4f",
  "pl": "c022731cf24f",
  "sv": "d201de49dda9",
  "tl": "79e29a8c6352",
  "tr": "652a771f04f5"
}; // Content hashes for individual language files.
  return {names, catalogs, resolve, activate, text, remember, shortName:lang=>({zh:'简中','zh-TW':'繁中'})[lang] || lang.toUpperCase()};
})();
