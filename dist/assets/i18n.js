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
  "en": "b1a55db8450d",
  "zh": "9b7d2be57ea3",
  "zh-TW": "90767839c487",
  "pt": "5b4358fbf8d8",
  "es": "acbb4ee8fcf3",
  "id": "2c398dbcf514",
  "th": "098cb89b58a3",
  "vi": "86b970b9a04c",
  "ar": "7fa36849217b",
  "da": "12f978e038d4",
  "de": "20159493ccdb",
  "fr": "efd0814ec190",
  "hi": "97a8a73b30c7",
  "it": "17814982c99e",
  "ja": "f96185c00bbd",
  "ko": "f8c182ec9124",
  "ms": "7a591d2c041d",
  "nl": "de3fa642977b",
  "no": "5b23b26df29d",
  "pl": "91bfaa0b6372",
  "sv": "ee90b0fc486e",
  "tl": "f2c6607014aa",
  "tr": "15cfd41f4402"
}; // Content hashes for individual language files.
  return {names, catalogs, resolve, activate, text, remember, shortName:lang=>({zh:'简中','zh-TW':'繁中'})[lang] || lang.toUpperCase()};
})();
