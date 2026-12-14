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

test('the welfare language table matches the actual country defaults and card copy', () => {
  const docs=path.resolve(assets,'../../docs');
  const welcome=JSON.parse(fs.readFileSync(path.join(docs,'welfare/welcome.json'),'utf8'));
  const guide=fs.readFileSync(path.join(docs,'welfare-christmas.md'),'utf8');
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(assets,'i18n.js'),'utf8'),ctx);
  const locale=ctx.window.christmasLocale;
  const codes=Object.keys(locale.names).sort();
  assert.deepEqual(Object.keys(welcome).sort(),codes);
  const rows=guide.split('\n').filter(s=>/^\| [A-Z]{2}(?:、| \|)/.test(s));
  assert.equal(rows.length,codes.length);
  const seen=[];
  for(const row of rows) {
    const [,markets,language,title,open]=row.split('|').map(x=>x.trim());
    const code=language.match(/ ([a-z]{2}(?:-TW)?)\b/u)[1];
    seen.push(code);
    for(const country of markets.split('、')) {
      assert.equal(locale.resolve(new URLSearchParams({country,lang:code==='en'?'fr':'en'}),[]),code,country);
    }
    assert.equal(welcome[code].title,title,code);
    assert.equal(welcome[code].open,open,code);
    assert.equal(welcome[code].steps.length,3);
  }
  assert.deepEqual(seen.sort(),codes);
});

test('all locales keep the correct product, gift code, duration and script in the invitation', () => {
  const catalogs={};
  for (const file of fs.readdirSync(path.join(assets,'locales')).filter(f=>f.endsWith('.js'))) {
    vm.runInNewContext(fs.readFileSync(path.join(assets,'locales',file),'utf8'),{window:{christmasLocale:{catalogs}}});
  }
  for(const [lang,dict] of Object.entries(catalogs)) {
    for(const k of ['novelInvitation','readTogether','giftOpen','giftStory']) assert.match(dict[k],/NovelFlow/,lang+' '+k);
    for(const k of ['earnInvitation','earnInviteFriend','earnGuest','earnOwner','earnShare']){
      assert.match(dict[k],/\{brand\}/,lang+' '+k);
      assert.doesNotMatch(dict[k],/EarnNovel|NovelFlow|Novelvio|VIP|CHRISTMAS/,lang+' '+k);
    }
    assert.match(dict.giftPaste,/\bCHRISTMAS\b/,lang);
    assert.match(dict.giftDays,/7/,lang);
    assert.match(dict.giftDays,/VIP/,lang);
    for(const [key,value] of Object.entries(dict)){
      if(!['zh','zh-TW','ja'].includes(lang)) assert.doesNotMatch(value,/\p{Script=Han}/u,lang+' '+key);
      assert.doesNotMatch(value,/\uFFFD|00[.:]00|★\s*1\s*★|\bundefined\b/,lang+' '+key);
    }
  }
});
