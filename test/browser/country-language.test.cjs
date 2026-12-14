'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright-core');

test('both editions open all TG locales, allow manual switching, and localize decorating and invitations',async t=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']});
  t.after(()=>browser.close());
  const page=await browser.newPage({locale:'en-US',viewport:{width:375,height:812}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const markets={US:'en',ID:'id',BR:'pt-BR',TH:'th',VN:'vi',MX:'es',EG:'ar',DK:'da',DE:'de',FR:'fr',IN:'hi',IT:'it',JP:'ja',KR:'ko',MY:'ms',NL:'nl',NO:'no',PL:'pl',SE:'sv',PH:'fil',TR:'tr',CN:'zh-CN',TW:'zh-TW'};
  for(const brand of ['novelflow','earnnovel']){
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
      await page.locator('[data-act="share"]').first().click();
      await page.locator('.app-invite').waitFor();
      assert.ok(await page.locator('.app-invite').innerText());
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,brand+' '+country);
    }
    await page.locator('.x-sheet .x-x').click();
    await page.locator('[data-act="lang"]').click();
    const picker=page.locator('#activityLanguage');
    assert.equal(await picker.locator('option').count(),23);
    await picker.selectOption('ar');
    await page.waitForFunction(()=>document.documentElement.dir==='rtl' && !document.querySelector('#activityLanguage'));
    await page.reload();await page.locator('[data-act="settings"]').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),'ar');
    await page.locator('[data-act="dress"]').first().click();
    await page.getByRole('button',{name:'إنهاء التزيين'}).waitFor();
    await page.locator('[data-looktab="topper"]').click();
    await page.getByText('نجمة',{exact:true}).first().waitFor();
  }
  assert.deepEqual(errors,[]);
});
