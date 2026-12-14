'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright-core');

test('all three editions open all TG locales, allow manual switching, and localize decorating and invitations',async t=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']});
  t.after(()=>browser.close());
  const page=await browser.newPage({locale:'en-US',viewport:{width:375,height:812}});
  page.setDefaultTimeout(7000);
  await page.clock.setFixedTime(new Date('2026-12-16T12:00:00Z'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const markets={US:'en',ID:'id',BR:'pt-BR',TH:'th',VN:'vi',MX:'es',EG:'ar',DK:'da',DE:'de',FR:'fr',IN:'hi',IT:'it',JP:'ja',KR:'ko',MY:'ms',NL:'nl',NO:'no',PL:'pl',SE:'sv',PH:'fil',TR:'tr',CN:'zh-CN',TW:'zh-TW'};
  for(const brand of ['novelflow','earnnovel','novelvio']){
    const base=pathToFileURL(path.resolve(__dirname,'../../dist/'+brand+'.html')).href;
    for(const [country,tag] of Object.entries(markets)){
      await page.goto(base+'?offline=1&country='+country+'&lang=en');
      await page.locator('[data-act="settings"]').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'),tag);
      assert.equal(await page.locator('html').getAttribute('dir'),tag==='ar'?'rtl':'ltr');
      const fits=await page.evaluate(()=>{
        const tree=document.querySelector('.home-scene').getBoundingClientRect();
        const tools=document.querySelector('.home-tools-bottom').getBoundingClientRect();
        const meta=document.querySelector('[data-act="toggleMeta"]').getBoundingClientRect();
        const share=document.querySelector('.home-share').getBoundingClientRect();
        return tree.bottom<=tools.top+1 && tools.right<=innerWidth && tools.left>=0 &&
          (share.right<=meta.left || share.left>=meta.right);
      });
      assert.ok(fits, brand+' '+country+' home controls');
      assert.equal(await page.title(),'Christmas Tree');
      assert.equal(await page.locator('html').getAttribute('translate'),'no');
      assert.doesNotMatch(await page.locator('.home-wishes').innerText(),/★|undefined|\{n\}/);
      assert.equal(await page.locator('.gift-trigger').count(), brand==='novelflow'?1:0);
      if (brand==='novelflow'){
        await page.locator('.gift-trigger').click();
        assert.equal(await page.locator('.gift-code code').innerText(),'CHRISTMAS');
        assert.match(await page.locator('.gift-offer strong').innerText(),/7/);
        await page.locator('.gift-guide summary').click();
        assert.equal(await page.locator('.gift-guide[open] li').count(),3);
        assert.doesNotMatch(await page.locator('.gift-body').innerText(),/undefined|\{\w+\}/);
        assert.ok(await page.locator('.gift-sheet').evaluate(e=>e.scrollWidth<=e.clientWidth+1),country+' gift');
        await page.locator('.gift-sheet .x-x').click();
      }
      await page.locator('[data-act="share"]').first().click();
      await page.locator('#shareUnlock').waitFor();
      await page.locator('[data-act="visitor"]').click();
      await page.locator('[data-act="appInvite"]').click();
      const invite=page.locator('.app-invite');
      const expected={novelflow:'NovelFlow',earnnovel:'EarnNovel',novelvio:'Novelvio'}[brand];
      const detail=await invite.innerText();
      assert.ok(detail.includes(expected),country+' invitation');
      assert.doesNotMatch(detail.replaceAll(expected,''),/EarnNovel|NovelFlow|Novelvio|undefined|\{\w+\}/i);
      assert.equal(await invite.locator('a').count(),brand==='novelvio'?1:2);
      assert.ok(await invite.evaluate(e=>e.scrollWidth<=e.clientWidth+1),country+' stores');
      await page.locator('.x-sheet .x-x').click();
      await page.locator('[data-act="sendWish"]').click();
      await page.locator('#anonBtn').click();
      assert.equal(await page.locator('#signatureField').isVisible(),false);
      assert.equal(await page.locator('#anonBtn').getAttribute('aria-pressed'),'true');
      await page.locator('#signedBtn').click();
      assert.ok(await page.locator('label[for="wishFrom"]').isVisible());
      await page.locator('.x-sheet .x-x').click();
      await page.locator('[data-act="backMine"]').click();
      await page.locator('[data-act="share"]').first().click();
      await page.locator('#shareUnlock').waitFor();
      assert.equal(await page.locator('#friend-code,[data-save-code],[data-copy-friend]').count(),0);
      if (brand==='novelflow') assert.equal(await page.locator('.app-invite').count(),0);
      else assert.ok(await page.locator('.app-invite').innerText());
      if(brand==='novelvio'){
        // Offline previews include the absolute checkout path (novelflow-christmas on CI).
        // Keep testing the actual HTML filename, query string and all visible copy.
        const body=await page.locator('body').innerText();
        assert.ok(body.includes(base+'?'), country+' Novelvio share URL');
        const text=body.replaceAll(new URL('.',base).href,'');
        assert.match(text,/Novelvio/);
        assert.doesNotMatch(text,/EarnNovel|NovelFlow|7-Day VIP|\{brand\}/i);
        assert.match(await page.locator('.app-invite').innerText(),/Novelvio/);
      }
      const hint=await page.locator('#shareUnlock').innerText();
      assert.ok(hint && !/undefined|\{\w+\}/.test(hint), country);
      assert.equal(await page.locator('.x-sheet').evaluate(s=>s.scrollWidth<=s.clientWidth+1),true,brand+' '+country+' share');
      assert.equal(await page.locator('[data-act="confirmShare"]').isVisible(),false);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,brand+' '+country);
      // Use only the demo tree, a test share callback and fresh browser storage.
      await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async()=>{}}));
      await page.locator('[data-act="nativeShare"]').click();
      await page.locator('.x-wish').first().click();
      const preview=page.locator('.x-sheet [data-act="peek"]');
      await preview.waitFor();
      assert.match(await page.locator('#letterCard').innerText(),/🔒/);
      assert.ok(await preview.evaluate(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1),country+' peek');
      await preview.click();
      assert.match(await page.locator('#letterCard').innerText(),/Merry Christmas/);
      await page.locator('[data-letter="1"]').click();
      assert.match(await page.locator('#letterCard').innerText(),/🔒/);
      assert.equal(await preview.count(),0);
      assert.doesNotMatch(await page.locator('.x-sheet').innerText(),/undefined|\{when\}/);
      await page.locator('.x-sheet .x-x').click();
      await page.locator('[data-tab="my"]').click();
      await page.locator('[data-act="dress"]').first().click();
      await page.locator('[data-look="tree:3d-prism"]').click();
      assert.ok(await page.locator('.ward-progress').innerText().then(s=>s.includes('20')));
      assert.ok(await page.evaluate(()=>['.ward-rule','.ward-foot','.ward-done','.ward-back'].every(sel=>{
        const e=document.querySelector(sel);
        return e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().bottom<=innerHeight+1;
      })),brand+' '+country+' trial');
      await page.locator('.ward-back').click();
      assert.ok(await page.locator('.ward-return').evaluate(b=>b.clientWidth>=40 && b.getBoundingClientRect().top>=0));
      await page.locator('.ward-return').click();
      await page.locator('.home-wishes').click();
      await page.locator('.x-wish').first().waitFor();
      await page.locator('[data-tab="my"]').click();
      await page.evaluate(()=>localStorage.clear());
    }
    await page.locator('[data-act="lang"]').click();
    const picker=page.locator('#activityLanguage');
    assert.equal(await picker.locator('[data-language]').count(),23);
    assert.equal(await picker.locator('[aria-pressed="true"]').count(),1);
    await picker.locator('[data-language="ar"]').click();
    await page.waitForFunction(()=>document.documentElement.dir==='rtl' && !document.querySelector('#activityLanguage'));
    assert.equal(await page.title(),'Christmas Tree');
    await page.reload();await page.locator('[data-act="settings"]').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),'ar');
    await page.locator('[data-tab="my"]').click();
    await page.locator('[data-act="dress"]').first().click();
    await page.getByRole('button',{name:'إنهاء التزيين'}).waitFor();
    await page.locator('[data-looktab="topper"]').click();
    await page.getByText('نجمة',{exact:true}).first().waitFor();
  }
  assert.deepEqual(errors,[]);
});
