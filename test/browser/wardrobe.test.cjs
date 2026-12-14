'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {readFile} = require('node:fs/promises');
const path = require('node:path');
const {once} = require('node:events');
const {chromium} = require('playwright-core');
const root = path.resolve(__dirname, '../../dist');
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};

test('wardrobe preview and controls stay usable across screen sizes', async t => {
  const server = http.createServer(async (req,res) => {
    const url = new URL(req.url,'http://localhost');
    const file = path.resolve(root,'.'+(url.pathname==='/' ? '/index.html' : url.pathname));
    if (!file.startsWith(root+path.sep)) { res.writeHead(404).end(); return; }
    try {
      const data = await readFile(file);
      res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(data);
    } catch (_) { res.writeHead(404).end(); }
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const browser = await chromium.launch({channel:'chrome', headless:true, args:process.platform === 'linux' ? ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] : []});
  t.after(()=>browser.close());
  const url = 'http://127.0.0.1:'+server.address().port+'/?offline=1&lang=zh';
  for (const [width,height,sideBySide] of [[320,568,false],[390,844,false],[844,390,true],[768,1024,true],[1440,900,true]]) {
    await t.test(width+' × '+height, async () => {
      const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000});
      page.setDefaultTimeout(12000);
      const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      try {
        await page.goto(url);
        const shortcuts = page.locator('.home-tools-bottom button');
        assert.equal(await shortcuts.count(),2);
        assert.ok(await shortcuts.evaluateAll(buttons=>buttons.every(b=>{
          const box=b.getBoundingClientRect(), icon=b.querySelector('svg').getBoundingClientRect();
          return box.width>=48 && box.height>=48 && icon.width>=24 && icon.height>=24 &&
            parseFloat(getComputedStyle(b.querySelector('span')).fontSize)>=13;
        })));
        const notes = page.locator('[data-act="danmaku"]');
        await notes.click();
        assert.equal(await notes.innerText(),'弹幕关');
        await notes.click();
        assert.equal(await notes.innerText(),'弹幕开');
        await page.locator('[data-act="dress"].group').click();
        const preview = page.locator('.ward-tree');
        // A canvas can exist even when its animation crashed before drawing a frame.
        await preview.locator('canvas[data-angle]').waitFor();
        await page.waitForFunction(()=>document.querySelector('.ward-tree .tree-still').hidden);
        await page.waitForFunction(()=>[...document.querySelectorAll('.ward-trees img')].every(i=>i.complete && i.naturalWidth));
        const tree=await preview.boundingBox(), panel=await page.locator('.ward-panel').boundingBox();
        assert.ok(sideBySide ? tree.x+tree.width<=panel.x+1 : tree.y+tree.height<=panel.y+1);
        assert.ok(tree.height>100 && (await page.locator('.ward-list').boundingBox()).height>100);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        const done = page.getByRole('button',{name:'完成换装'});
        const button = await done.boundingBox(), list = page.locator('.ward-list');
        const catalogue = await list.boundingBox();
        assert.ok(button.y >= catalogue.y+catalogue.height-1 && button.y+button.height <= height);
        assert.ok(button.width >= panel.width*.78 && button.height >= 48);
        await list.locator('button').last().scrollIntoViewIfNeeded();
        assert.deepEqual(await done.boundingBox(), button);
        await page.locator('[data-look="tree:3d-prism"]').click();
        await page.getByText('预览 · 还差 20 ★ 解锁').waitFor();
        assert.match(await page.locator('.ward-rule').innerText(),/每位好友首次留言/);
        assert.match(await page.locator('.ward-caption').innerText(),/棱镜光树/);
        assert.equal(await page.locator('.ward-tree img').getAttribute('src').then(s=>s.includes('preview-prism')),true);
        await page.locator('[data-looktab="topper"]').click();
        await page.locator('[data-look="topper:mitten"]').click();
        assert.match(await preview.locator('image').getAttribute('href'),/orn-mitten/);
        await page.locator('.ward-back').click();
        assert.match(await preview.locator('image').getAttribute('href'),/orn-star/);
        assert.equal(await page.locator('.ward-progress').count(),0);
        assert.match(await page.locator('.ward-caption').innerText(),/雪夜糖霜杉/);
        await page.locator('[data-look="topper:bell"]').click();
        await page.locator('[data-look="topper:bell"][aria-pressed="true"]').waitFor();
        await preview.locator('canvas[data-angle]').waitFor();
        await page.locator('.ward-done').click();
        await page.locator('[data-act="dress"].group').waitFor();
        await page.locator('[data-act="share"]').first().click();
        await page.locator('[data-act="copyLink"]').waitFor();
        assert.deepEqual(errors,[]);
      } finally { await page.close(); }
    });
  }
  await t.test('letters support touch paging, keep sent and received separate, and respect RTL',async()=>{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    page.setDefaultTimeout(8000);
    try {
      await page.goto(url+'&tab=wishes&opened=1');
      await page.locator('.x-wish').first().tap();
      const card=page.locator('#letterCard');
      const cdp=await page.context().newCDPSession(page);
      async function swipe(direction) {
        const {x,y,width,height}=await card.boundingBox();
        const finger=offset=>[{x:x+width/2+direction*offset,y:y+height/2}];
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:finger(-60)});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:finger(60)});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }
      assert.match(await card.textContent(),/Merry Christmas/);
      await swipe(-1);
      await card.getByText(/helping me move/).waitFor();
      await swipe(1);
      await card.getByText(/Merry Christmas/).waitFor();
      await page.locator('.x-x').tap();
      await page.locator('[data-wishtab="sent"]').tap();
      await page.locator('.x-wish').first().tap();
      assert.equal(await card.textContent(),'圣诞快乐，明年见。');
      assert.equal(await page.locator('[data-letter]').count(),0);
      await page.locator('.x-x').tap();
      await page.locator('[data-tab="my"]').tap();
      await page.locator('[data-tab="wishes"]').tap();
      await page.locator('[data-wishtab="received"]').tap();
      await page.goto(url+'&tab=wishes&opened=1&country=EG');
      await page.locator('.x-wish').first().tap();
      await swipe(1);
      await card.getByText(/helping me move/).waitFor();
    } finally { await page.close(); }
  });
  await t.test('all 12 toppers have depth and rotate with the tree in the wardrobe and on the home screen',async()=>{
    const page=await browser.newPage({viewport:{width:990,height:720}});
    page.setDefaultTimeout(12000);
    try {
      await page.goto(url+'&angle=0.01');
      await page.locator('canvas[data-angle]').waitFor();
      await page.evaluate(()=>{
        const add=THREE.Object3D.prototype.add;
        THREE.Object3D.prototype.add=function(...children){
          for (const child of children) if (child.name==='tree-topper') window.lastTopper=child;
          return add.apply(this,children);
        };
      });
      await page.locator('[data-act="dress"].group').click();
      await page.locator('[data-looktab="topper"]').click();
      const options=page.locator('[data-look^="topper:"]');
      assert.equal(await options.count(),12);
      for (const i of [1,2,3,4,5,6,7,8,9,10,11,0]){
        await page.evaluate(()=>window.lastTopper=null);
        await options.nth(i).click();
        await page.waitForFunction(()=>{
          const cap=window.lastTopper;
          if (!cap?.isMesh || !cap.parent?.parent) return false;
          cap.geometry.computeBoundingBox();
          const {min,max}=cap.geometry.boundingBox;
          return max.z-min.z>.035;
        });
      }
      for (const stage of ['.ward-tree','#tree']) {
        const canvas=page.locator(stage+' canvas[data-angle]');
        const box=await canvas.boundingBox(),x=box.x+.28*box.width,y=box.y+.36*box.height;
        const before=Number(await canvas.getAttribute('data-angle'));
        await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+110,y,{steps:4});
        await page.waitForFunction(start=>{
          const m=window.lastTopper.matrixWorld.elements;
          const a=Number(document.querySelector('canvas[data-angle]').dataset.angle);
          return a-start>.8 && Math.abs(m[0]-Math.cos(a))<.002 && Math.abs(m[8]-Math.sin(a))<.002;
        },before);
        await page.mouse.up();
        if (stage==='.ward-tree') await page.locator('.ward-done').click();
      }
    } finally {await page.close();}
  });
  await t.test('static preview when WebGL is unavailable',async()=>{
    const page=await browser.newPage({viewport:{width:375,height:667}});
    page.setDefaultTimeout(12000);
    try {
      await page.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return type.includes('webgl') ? null : get.call(this,type,...args);
        };
      });
      await page.goto(url);
      await page.locator('.home-actions').getByText('静态树型预览').waitFor();
      await page.locator('[data-act="dress"].group').click();
      await page.getByText('静态树型预览').waitFor();
      await page.waitForFunction(()=>document.querySelector('.tree-still')?.naturalWidth>0);
      assert.ok(await page.locator('.tree-still').isVisible());
      await page.locator('[data-looktab="topper"]').click();
      await page.locator('[data-look="topper:mitten"]').click();
      const topper=page.locator('.ward-tree .tree-cap image');
      assert.ok(await topper.isVisible());
      assert.match(await topper.getAttribute('href'),/orn-mitten/);
      await page.locator('.ward-done').click();
      assert.match(await page.locator('#tree .tree-cap image').getAttribute('href'),/orn-mitten/);
    } finally {await page.close();}
  });
});
