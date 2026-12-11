'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const assets = path.join(__dirname,'../dist/assets');

test('every country-language catalog is complete and loads under its content hash', async () => {
  const requests = [];
  const ctx = {window:{}, localStorage:{getItem:()=>null}, document:{
    documentElement:{},createElement:()=>({remove(){}}),
    head:{append(script){
      const match = /^assets\/locales\/([\w-]+)\.js\?v=([\da-f]{12})$/.exec(script.src);
      assert.ok(match,script.src);
      const bytes = fs.readFileSync(path.join(assets,'locales',match[1]+'.js'));
      assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,12),match[2]);
      requests.push(match[1]);vm.runInNewContext(bytes.toString(),ctx);script.onload();
    }}
  }};
  vm.runInNewContext(fs.readFileSync(path.join(assets,'i18n.js'),'utf8'),ctx);
  const i18n=ctx.window.christmasLocale;
  const markets={US:'en',ID:'id',BR:'pt',TH:'th',VN:'vi',MX:'es',EG:'ar',DK:'da',DE:'de',FR:'fr',IN:'hi',IT:'it',JP:'ja',KR:'ko',MY:'ms',NL:'nl',NO:'no',PL:'pl',SE:'sv',PH:'tl',TR:'tr',CN:'zh',TW:'zh-TW'};
  const params=(country,lang)=>new URLSearchParams({country,lang});
  const keys=v=>(v.match(/\{\w+\}/g)||[]).sort();
  await i18n.activate('en');
  for(const [country,locale] of Object.entries(markets)){
    assert.equal(i18n.resolve(params(country.toLowerCase(),'en'),['de']),locale);
    await i18n.activate(locale);
    const dict=i18n.catalogs[locale];
    assert.deepEqual(Object.keys(dict).sort(),Object.keys(i18n.catalogs.en).sort());
    for(const [key,value] of Object.entries(dict)){
      assert.ok(typeof value==='string' && value.trim() && !/[<>]/.test(value),locale+' '+key);
      assert.deepEqual(keys(value),keys(i18n.catalogs.en[key]),locale+' '+key);
    }
  }
  assert.equal(new Set(requests).size,23);
  assert.equal(i18n.resolve(params('ZZ','zh-Hant-HK'),['en']),'zh-TW');
  assert.equal(i18n.resolve(params('',''),['xx','fil-PH']),'tl');
  assert.equal(i18n.resolve(params('',''),['xx']),'en');
});
