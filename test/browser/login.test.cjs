'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {randomBytes} = require('node:crypto');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {chromium} = require('playwright-core');

test('three welfare brands and sign-in via two configured upstream providers', async t=>{
  const temp = await fs.mkdtemp(path.join(os.tmpdir(),'xmas-login-'));
  const keys = {novelflow:randomBytes(32).toString('hex'),earnnovel:randomBytes(32).toString('hex')};
  const subject = 'test-reader';
  let cancel = false;
  // Only the two upstream account providers are simulated. The Christmas API, DB and browser are real.
  const provider = http.createServer(async (req,res)=>{
    try {
      const url = new URL(req.url,'http://localhost');
      const product = url.pathname.slice(1);
      if (!Object.hasOwn(keys,product)) { res.writeHead(404).end();return; }
      if (cancel) { res.writeHead(302,{Location:url.searchParams.get('cancel_uri')}).end();return; }
      const response = await fetch(origin+'/api/'+product+'/login/ticket',{
        method:'POST',headers:{Authorization:'Bearer '+keys[product],'Content-Type':'application/json'},
        body:JSON.stringify({product,subject,state:url.searchParams.get('state')})
      });
      const ticket = await response.json();
      assert.equal(response.status,200);
      res.writeHead(302,{Location:ticket.callback}).end();
    } catch (e) { res.writeHead(500).end(String(e)); }
  }).listen(0,'127.0.0.1');
  await once(provider,'listening');
  const issuer='http://127.0.0.1:'+provider.address().port;
  const probe=http.createServer().listen(0,'127.0.0.1');
  await once(probe,'listening');
  const port=probe.address().port;
  await new Promise(resolve=>probe.close(resolve));
  const root=path.resolve(__dirname,'../../dist');
  const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp'};
  const site=http.createServer(async(req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    if(pathname.startsWith('/api/')) {
      const upstream=http.request({hostname:'127.0.0.1',port,path:req.url,method:req.method,headers:req.headers},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res);});
      upstream.on('error',()=>res.writeHead(502).end());req.pipe(upstream);return;
    }
    const file=path.resolve(root,'.'+(/^\/(?:[a-z]+\/?)?$/i.test(pathname)?'/index.html':pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
    try { const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(data); }
    catch (_) {res.writeHead(404).end();}
  }).listen(0,'127.0.0.1');
  await once(site,'listening');
  const origin='http://127.0.0.1:'+site.address().port;
  // Keep pre-Christmas behavior testable after the event without changing production time.
  const preload=path.join(temp,'calendar.cjs');
  await fs.writeFile(preload, "const real=Date.now.bind(Date),start=real(); Date.now=()=>Date.UTC(2026,11,15,12)+real()-start;");
  const api=spawn(process.execPath,['--require',preload,path.resolve(__dirname,'../../api/server.js')],{env:{
    ...process.env,NODE_ENV:'test',HOST:'127.0.0.1',PORT:String(port),DB_PATH:path.join(temp,'test.sqlite'),
    LOG_FILE:path.join(temp,'api.log'),XMAS_PUBLIC_ORIGIN:origin,
    XMAS_NOVELFLOW_LOGIN_URL:issuer+'/novelflow',XMAS_NOVELFLOW_LOGIN_KEY:keys.novelflow,
    XMAS_EARNNOVEL_LOGIN_URL:issuer+'/earnnovel',XMAS_EARNNOVEL_LOGIN_KEY:keys.earnnovel
  },stdio:['ignore','pipe','inherit']});
  t.after(async()=>{
    site.closeAllConnections();await new Promise(resolve=>site.close(resolve));
    provider.closeAllConnections();await new Promise(resolve=>provider.close(resolve));
    if(api.exitCode===null && api.signalCode===null){const stop=once(api,'exit');api.kill();await stop;}
    await fs.rm(temp,{recursive:true,force:true});
  });
  await Promise.race([once(api.stdout,'data'),once(api,'exit').then(()=>{throw Error('Login API stopped');})]);
  const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']}); t.after(()=>browser.close());
  // The local proxy models separate devices so testing all brands in a minute does not merge their quotas.
  let testClient=0;
  async function pageForDevice() {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.setExtraHTTPHeaders({'X-Forwarded-For':'192.0.2.'+(++testClient)});
    page.setDefaultTimeout(15000);
    return page;
  }
  const a=await pageForDevice(), b=await pageForDevice(), fresh=await pageForDevice();
  const me=async p=>(await (await p.request.get(origin+'/api/'+(new URL(p.url()).pathname.match(/^\/(earnnovel|novelvio)\.html$/)?.[1]||'novelflow')+'/me')).json()).state;
  const act=(p,name)=>p.locator('[data-act="'+name+'"]').first();
  const home=async p=>{await p.waitForURL(url=>url.origin===origin && !url.hash && !url.searchParams.has('join'));await act(p,'settings').waitFor();};
  async function plant(p,name) {
    await act(p,'create').click();await p.locator('#newName').fill(name);await act(p,'saveCreate').click();await act(p,'copyLink').waitFor();
  }
  async function signIn(page, product) {
    await page.goto(origin+'/'+product+'.html?lang=zh');
    await act(page,'settings').click();
    await Promise.all([
      page.waitForURL(url=>url.hash.includes('xmas_'),{waitUntil:'commit'}),
      page.locator('[data-login-product="'+product+'"]').click()
    ]);
  }
  await t.test('welfare entry, guest cookies and public links stay separate', async () => {
    const cid = randomBytes(16).toString('hex'), cidB = randomBytes(16).toString('hex');
    const deviceContext = await browser.newContext({viewport:{width:390,height:844}});
    await deviceContext.setExtraHTTPHeaders({'X-Forwarded-For':'192.0.2.'+(++testClient)});
    const device = await deviceContext.newPage(), tab = await deviceContext.newPage();
    const visitor = await pageForDevice();
    let novelCode;
    try {
      for (const product of ['novelflow','earnnovel','novelvio']) {
        const pageUrl = origin+'/'+product+'.html?lang=en';
        const join = pageUrl+'&cid='+cid;
        const open = async (page, url) => {
          const reply = page.waitForResponse(r=>r.url()===origin+'/api/'+product+'/session' && r.ok());
          await page.goto(url);
          const state = (await (await reply).json()).state;
          await act(page,'settings').waitFor();
          return state;
        };
        const guest = await open(device,pageUrl+'&join='+product);
        const entryPath = product==='novelflow' ? '/' : '/'+product+'.html';
        assert.equal(new URL(device.url()).pathname,entryPath);
        const rootJoin = origin+'/?join='+product+'&country=MX&cid='+cid+'&src=welfare';
        const fromRoot = await open(device,rootJoin);
        const clean = new URL(device.url());
        assert.equal(clean.pathname,entryPath);
        assert.equal(clean.searchParams.get('src'),'welfare');
        assert.equal(clean.searchParams.get('lang'),'es');
        assert.equal(clean.searchParams.has('cid'),false);
        const owner = await open(device,join+'&country=mx');
        assert.equal(owner.code,fromRoot.code);
        assert.equal(await device.locator('html').getAttribute('lang'),'es');
        const brazil = await open(device,join+'&country=BR');
        assert.equal(brazil.code,owner.code);
        assert.equal(await device.locator('html').getAttribute('lang'),'pt-BR');
        assert.notEqual(guest.code,owner.code);
        assert.equal(owner.profileSet,true);
        const changes=[];
        const watch=req=>{if(req.url().endsWith('/profile'))changes.push(req.method());};
        device.on('request',watch);
        await act(device,'dress').first().click();
        for(const [style,need] of [['crystal',3],['ruby',8],['cosmos',15],['puppy',20]]){
          await device.locator('[data-look="tree:3d-'+style+'"]').click();
          assert.ok((await device.locator('.ward-progress').innerText()).includes(String(need)));
        }
        await device.locator('.ward-done[data-act="share"]').click();
        await act(device,'copyLink').waitFor();
        assert.match(await device.locator('#tree > img').getAttribute('src'),/preview-snowy/);
        await device.locator('.x-sheet .x-x').click();
        device.off('request',watch);
        assert.deepEqual(changes,[]);
        await act(device,'writeWish').waitFor();
        assert.equal(new URL(device.url()).searchParams.has('cid'),false);
        assert.equal((await open(tab,pageUrl)).code,guest.code);
        const friend = await open(tab,pageUrl+'&cid='+cidB);
        assert.notEqual(friend.code,owner.code);
        await act(device,'settings').click();
        await device.locator('#visitCode').fill(friend.code);
        await act(device,'visitCode').click();
        await act(device,'sendWish').waitFor();
        assert.equal(await device.evaluate(()=>history.state?.welfareTree),owner.code);
        await act(device,'backMine').click();
        await act(device,'writeWish').waitFor();
        assert.equal(await device.evaluate(()=>history.state.welfareTree),owner.code);
        const response = device.waitForResponse(r=>r.url().endsWith('/session'));
        await device.reload();assert.equal((await (await response).json()).state.code,owner.code);
        assert.equal((await open(tab,join)).code,owner.code);
        const publicLink = pageUrl+'&view=visitor&code='+owner.code;
        await open(visitor,publicLink+'&cid='+cid);
        assert.equal(await visitor.locator('.gift-trigger').count(),product==='novelflow'?1:0);
        assert.equal(await visitor.title(),'Christmas Tree');
        if (product==='novelvio') {
          await act(visitor,'appInvite').click();
          assert.equal(await visitor.locator('.stores a').count(),1);
          assert.equal(await visitor.locator('.stores a').getAttribute('href'),'https://play.google.com/store/apps/details?id=com.novelvio.cash');
          assert.doesNotMatch(await visitor.locator('body').innerText(),/NovelFlow|EarnNovel|7-Day VIP/i);
          await visitor.locator('.x-sheet .x-x').click();
        }
        await act(visitor,'sendWish').click();await visitor.locator('#wishText').fill('December letter');await visitor.locator('#wishFrom').fill('Holly');
        await act(visitor,'submitWish').click();await visitor.locator('.x-postcard').waitFor();
        await visitor.getByText('Your note added a star to the tree!',{exact:true}).waitFor();
        if (product==='novelflow') {
          await visitor.locator('.wish-gift').click();
          await visitor.locator('.gift-sheet .x-x').click();
          await visitor.locator('.x-postcard').waitFor();
        } else assert.equal(await visitor.locator('.wish-gift').count(),0);
        await act(visitor,'close').click();
        const decoration=visitor.locator('#tree .x-orn').first();
        await decoration.waitFor({state:'attached'});
        assert.equal(await visitor.locator('#tree :is([data-wish],button.x-orn,.tag)').count(),0);
        await decoration.dispatchEvent('click');
        assert.equal(await visitor.locator('.x-sheet,#letterCard').count(),0);
        assert.doesNotMatch(await visitor.locator('body').innerText(),/December letter|Holly/);
        const longLetter = 'Warm wishes '.repeat(15) + '🎄';
        await act(visitor,'sendWish').click();
        await visitor.locator('#wishText').fill(longLetter);
        await visitor.locator('#wishFrom').fill('Do not reveal');
        await visitor.locator('#anonBtn').click();
        assert.equal(await visitor.locator('#signatureField').isVisible(),false);
        await visitor.locator('#signedBtn').click();
        assert.equal(await visitor.locator('#wishFrom').inputValue(),'Do not reveal');
        await visitor.locator('#anonBtn').click();
        const send=visitor.waitForRequest(req=>req.url().endsWith('/wishes')&&req.method()==='POST');
        await act(visitor,'submitWish').click();
        const posted=(await send).postDataJSON();
        assert.equal(posted.anon,true);
        assert.equal(posted.from,'Secret Santa');
        assert.doesNotMatch(JSON.stringify(posted),/Do not reveal/);
        await visitor.locator('.x-postcard').waitFor();
        await visitor.getByText('Your note is on the tree. Each friend adds one star.',{exact:true}).waitFor();
        await act(visitor,'close').click();
        await visitor.locator('[data-tab="wishes"]').click();
        await visitor.locator('[data-wishtab="sent"]').click();
        await visitor.locator('.x-wish').first().click();
        assert.equal(await visitor.locator('#letterCard').textContent(),longLetter);
        assert.equal(await visitor.locator('[data-mailbox]').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
        await visitor.locator('[data-letter="1"]').click();
        assert.equal(await visitor.locator('#letterCard').textContent(),'December letter');
        assert.equal(await visitor.locator('[data-letter="1"]').isDisabled(),true);
        const visitorState = await open(visitor,join);
        assert.notEqual(visitorState.code,owner.code);await act(visitor,'sendWish').waitFor();
        await act(visitor,'recover').waitFor();
        const base = origin+'/api/'+product;
        const headers = {'X-Christmas-Tree':owner.code};
        assert.equal((await visitor.request.get(base+'/me',{headers})).status(),403);
        const beforePeek=(await (await device.request.get(base+'/me',{headers})).json()).state;
        assert.equal(beforePeek.peek.status,'locked');
        assert.ok(beforePeek.wishes.every(w=>!w.text && !w.from));
        const grant=await device.request.post(base+'/share',{headers,data:{code:owner.code,day:beforePeek.peek.day,method:'confirmed'}});
        assert.equal((await grant.json()).state.peek.status,'ready');
        const returned = await open(device,join);
        assert.deepEqual(returned.wishes.map(w=>w.text),['','']);
        assert.equal(returned.stars,1);
        await device.locator('[data-tab="wishes"]').click();
        await device.locator('[data-wishtab="received"]').click();
        await device.locator('.x-wish').first().click();
        assert.match(await device.locator('#letterCard').textContent(),/🔒/);
        await device.locator('[data-letter="1"]').click();
        await device.locator('[data-letter="-1"]').click();
        await act(device,'peek').click();
        await device.locator('#letterCard').getByText(longLetter).waitFor();
        await device.locator('[data-letter="1"]').click();
        assert.match(await device.locator('#letterCard').textContent(),/🔒/);
        assert.equal(await act(device,'peek').count(),0);
        assert.doesNotMatch(await device.locator('body').innerText(),/December letter/);
        await device.locator('[data-letter="-1"]').click();
        assert.equal(await device.locator('#letterCard').textContent(),longLetter);
        const persistent=await open(device,join);
        assert.equal(persistent.peek.status,'used');
        assert.deepEqual(persistent.wishes.map(w=>w.text),[longLetter,'']);
        assert.equal((await open(device,pageUrl)).code,guest.code);
        const recovery = await (await tab.request.post(base+'/recovery-key',{headers,data:{}})).json();
        await act(visitor,'recover').click();
        assert.equal(await visitor.locator('#findCode').inputValue(),owner.code);
        await visitor.locator('#findKey').fill(recovery.recoveryKey);
        await act(visitor,'findTree').click();await act(visitor,'writeWish').waitFor();
        assert.equal((await open(visitor,join)).code,owner.code);
        assert.equal((await open(visitor,pageUrl)).code,visitorState.code);
        if (product==='novelflow') novelCode = owner.code;
        else assert.notEqual(owner.code,novelCode);
      }
      await device.goto(origin+'/novelflow.html?cid=bad&lang=en');
      await device.getByText('This welfare link has an invalid CID.').waitFor();
    } finally { await deviceContext.close();await visitor.close(); }
  });
  await t.test('social links, native share, cancellation and poster fallback respect the sharing boundary',async () => {
    for (const product of ['novelflow','earnnovel','novelvio']) {
      const page = await pageForDevice();
      const shareCalls = [];
      page.on('request',r=>{ if (r.url().endsWith('/share')) shareCalls.push(r); });
      try {
        const cid = randomBytes(16).toString('hex');
        const base = origin+'/'+product+'.html';
        await page.goto(base+'?join='+product+'&cid='+cid+'&country=US');
        await act(page,'share').click();
        const code = await page.evaluate(()=>history.state.welfareTree);
        const link = (product==='novelflow' ? origin+'/' : base)+'?src=share&view=visitor&code='+code;
        assert.ok(code);
        await act(page,'visitor').click();
        await act(page,'backMine').waitFor();
        assert.equal(await act(page,'create').count(),0);
        await act(page,'backMine').click();
        await act(page,'writeWish').waitFor();
        assert.equal(await page.evaluate(()=>history.state.welfareTree),code);
        await act(page,'share').click();
        assert.equal(await page.locator('.x-sheet h2').first().innerText(),'My Christmas Tree');
        const links = await page.locator('a[data-app]').evaluateAll(nodes=>nodes.map(a=>[a.dataset.app,a.href,a.rel,a.target]));
        assert.equal(links.length,5);
        for (const [app,href,rel,target] of links) {
          const social = new URL(href);
          assert.equal(social.protocol,'https:');
          assert.equal(target,'_blank');
          assert.ok(rel.includes('noreferrer'));
          assert.doesNotMatch(decodeURIComponent(href),/My Tree|cid=|welfare=|join=|country=|NovelFlow|EarnNovel/);
          const via=link.replace('src=share','src='+({facebook:'fb',telegram:'tg',whatsapp:'wa',x:'x',threads:'threads'})[app]);
          if (app==='facebook') assert.equal(social.searchParams.get('u'),via);
          else if (['x','telegram'].includes(app)) assert.equal(social.searchParams.get('url'),via);
          else assert.ok(social.searchParams.get('text').endsWith(via));
        }
        await page.evaluate(()=>{
          navigator.share = async data=>{window.lastShare=data;throw new DOMException('cancel','AbortError');};
          navigator.canShare = ()=>false;
        });
        await act(page,'nativeShare').click();
        assert.equal(await page.evaluate(()=>window.lastShare.url),link);
        assert.doesNotMatch(await page.evaluate(()=>window.lastShare.text),/My Tree/);
        await act(page,'poster').click();
        const [download] = await Promise.all([page.waitForEvent('download'),act(page,'sharePoster').click()]);
        assert.equal(download.suggestedFilename(),'christmas-tree-'+code+'.png');
        assert.equal(await download.failure(),null);
        await download.delete();
        assert.equal(shareCalls.length,0);
        await page.evaluate(()=>{
          navigator.canShare = data=>data.files?.length===1;
          navigator.share = async data=>{window.lastShare=data;};
        });
        const [shared] = await Promise.all([page.waitForResponse(r=>r.url().endsWith('/share')),act(page,'sharePoster').click()]);
        assert.equal((await shared.json()).state.peek.status,'ready');
        assert.equal(shareCalls.length,1);
        assert.equal(await page.evaluate(()=>window.lastShare.files[0].type),'image/png');
        assert.equal(await page.evaluate(()=>window.lastShare.url),link);
      } finally { await page.close(); }
    }
  });
  await t.test('NovelFlow opens directly at the root and preserves old invitations and browser trees',async () => {
    const owner = await pageForDevice(), visitor = await pageForDevice();
    try {
      const docs = [];
      owner.on('request',r=>{ if (r.isNavigationRequest()) docs.push(r.url()); });
      await owner.goto(origin+'/');
      await act(owner,'settings').waitFor();
      assert.deepEqual(docs,[origin+'/']);
      assert.equal(owner.url(),origin+'/');
      const code=(await me(owner)).code;
      await owner.goto(origin+'/novelflow.html?lang=zh&src=old#top');
      await act(owner,'settings').waitFor();
      assert.equal(owner.url(),origin+'/?lang=zh&src=old#top');
      assert.equal((await me(owner)).code,code);
      await owner.reload();await act(owner,'settings').waitFor();
      assert.equal((await me(owner)).code,code);
      for (const path of ['/novelflow.html','/']) {
        const query='?view=visitor&code='+code+'&lang=en';
        await visitor.goto(origin+path+query);
        await act(visitor,'sendWish').waitFor();
        assert.equal(visitor.url(),origin+'/'+query);
        assert.equal((await me(visitor)).inviter,code);
        await visitor.reload();await act(visitor,'sendWish').waitFor();
        assert.notEqual((await me(visitor)).code,code);
      }
    } finally { await owner.close();await visitor.close(); }
  });
  await t.test('fixed campaign languages override Chinese preferences without leaking campaign data into invites', async () => {
    const page=await browser.newPage({locale:'zh-CN',viewport:{width:390,height:844}});
    page.setDefaultTimeout(8000);
    try {
      await page.addInitScript(()=>localStorage.setItem('christmas.language','zh'));
      for (const [path,source,lang,product] of [
        ['/fb?lang=en&fbclid=sample','fb','en','novelflow'],
        ['/ig/?lang=id','ig','id','novelflow'],
        ['/fb?lang=ar','fb','ar','novelflow'],
        ['/discord?lang=en','discord','en','novelflow'],
        ['/novelvio.html?src=tg&lang=th','tg','th','novelvio'],
        ['/earnnovel.html?src=ig&lang=vi','ig','vi','earnnovel']
      ]) {
        const ready=page.waitForResponse(r=>r.url()===origin+'/api/'+product+'/session');
        await page.goto(origin+path);
        const response=await ready, state=await response.json();
        assert.ok(state.visitId,JSON.stringify({path,status:response.status(),error:state.error}));
        assert.deepEqual(response.request().postDataJSON(),{src:source,lang});
        await act(page,'share').click();
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
        const link=new URL(await page.locator('a[data-app="x"]').getAttribute('href')).searchParams.get('url');
        const prefix=origin+(product==='novelflow'?'/':'/'+product+'.html')+'?src=';
        const suffix='&view=visitor&code='+state.state.code;
        assert.equal(link,prefix+'x'+suffix);
        await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin});
        await act(page,'copyLink').click();
        await page.waitForFunction(url=>navigator.clipboard.readText().then(t=>t===url),prefix+source+suffix);
      }
    } finally {await page.close();}
  });
  await t.test('rankings open real and curated trees for writing, never for reading other letters',async()=>{
    for (const product of ['novelflow','earnnovel','novelvio']) {
      const page=await pageForDevice(), owner=await pageForDevice();
      try {
        const url=origin+'/'+product+'.html?lang=en';
        await owner.goto(url);await plant(owner,'Pine Grove');
        const target=await me(owner);
        await page.goto(url);
        await act(page,'settings').click();
        assert.equal(await page.locator('[data-act="remind"],a[download]').count(),0);
        assert.equal(await act(page,'copyCode').isVisible(),true);
        assert.equal(await act(page,'showKey').isVisible(),true);
        await page.locator('.x-sheet .x-x').click();
        const before=await me(page);
        const ranking=async(button,scope='global')=>{
          const response=page.waitForResponse(r=>r.url().includes('/ranking?') && r.url().includes('scope='+scope));
          await button.click();
          const payload=await (await response).json();
          const expected=payload.rows.concat(payload.featured||[]).sort((a,b)=>b.wishes-a.wishes);
          await page.waitForFunction(n=>document.querySelectorAll('.rank-list button.x-rank').length===n,expected.length);
          const rows=page.locator('.rank-list .x-rank');
          await rows.locator('.rank-tree').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
          const rendered=await rows.evaluateAll(nodes=>nodes.map(el=>({
            n:Number(el.querySelector('.n')?.innerText||0),count:parseInt(el.querySelector('small').textContent,10),
            src:el.querySelector('img').getAttribute('src'),code:el.dataset.visitTree||''
          })));
          assert.deepEqual(rendered,expected.map(r=>({
            n:r.featured?0:payload.rows.indexOf(r)+1,count:r.wishes,
            src:'assets/gen/preview-'+r.tier.slice(3)+'.webp?v=bare1',code:r.me?'':r.code
          })));
          assert.equal(await page.locator('.rank-list :is(details,summary,blockquote,.rank-snippet)').count(),0);
          return payload;
        };
        const {featured}=await ranking(page.locator('[data-tab="ranking"]'));
        assert.equal(await page.locator('.sample-tree').count(),15);
        assert.equal(await page.locator('#examples-title').innerText(),'Featured Wishes');
        const enter=async code=>{
          await page.locator('[data-visit-tree="'+code+'"] .rank-tree').click();
          await act(page,'sendWish').waitFor();
          assert.equal(await page.locator('#tree :is([data-wish],button.x-orn,.tag),#letterCard').count(),0);
          assert.equal(await act(page,'backRanking').isVisible(),true);
        };
        const write=async(text,anon)=>{
          await act(page,'sendWish').click();
          await page.locator('#wishText').fill(text);
          if(anon) await page.locator('#anonBtn').click();
          else await page.locator('#wishFrom').fill('Robin');
          await act(page,'submitWish').click();
          await page.locator('.x-postcard').waitFor();
          await act(page,'close').click();
        };
        await enter(target.code);
        await write('Private for Pine Grove',false);
        const received=(await me(owner)).wishes;
        assert.equal(received.length,1);assert.equal(received[0].text,'');
        const updated=await ranking(act(page,'backRanking'));
        assert.equal(updated.rows.find(r=>r.code===target.code).wishes,1);
        const sample=featured[0];
        await enter(sample.code);
        assert.equal(await page.locator('#tree .x-orn').count(),sample.wishes);
        await write('Warmest December',true);
        const after=await ranking(act(page,'backRanking'));
        assert.equal(after.featured.find(r=>r.code===sample.code).wishes,sample.wishes+1);
        await enter(sample.code);
        assert.equal(await page.locator('#tree .x-orn').count(),sample.wishes+1);
        assert.doesNotMatch(await page.locator('body').innerText(),/Warmest December|Private for Pine Grove/);
        await ranking(act(page,'backRanking'));
        await ranking(page.locator('[data-ranktab="circle"]'),'circle');
        assert.equal(await page.locator('.sample-tree').count(),0);
        await enter(target.code);
        assert.doesNotMatch(await page.locator('body').innerText(),/Private for Pine Grove|Robin/);
        await ranking(act(page,'backRanking'),'circle');
        const state=await me(page);
        assert.equal(state.uid,before.uid);assert.equal(state.inviter,before.inviter);
        assert.deepEqual(state.sent.map(x=>x.text),['Warmest December','Private for Pine Grove']);
        await page.locator('[data-tab="wishes"]').click();
        await page.locator('[data-wishtab="sent"]').click();
        await page.locator('.x-wish').first().click();
        assert.equal(await page.locator('#letterCard').textContent(),'Warmest December');
      } finally {await page.close();await owner.close();}
    }
  });
  await t.test('gift opens one attributed link on desktop and mobile without sharing identity',async ()=>{
    const desktop=await pageForDevice();
    const phone=await browser.newPage({viewport:{width:320,height:568},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4)'});
    phone.setDefaultTimeout(6000);
    try {
      for (const page of [phone,desktop]) {
        await page.clock.setFixedTime(new Date('2026-12-16T10:00:00Z'));
        await page.goto(origin+'/?offline=1&lang=th');
        await act(page,'gift').click();
        const destination='https://social.novelplatform.vip/s/JN9af8';
        assert.equal(await page.locator('.gift-sheet a').count(),1);
        assert.equal(await page.locator('#gift-qr, [data-act="giftQR"]').count(),0);
        assert.equal(await page.locator('a.gift-open').getAttribute('href'),destination);
        if (page===phone) {
          await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin});
          await act(page,'giftCopy').click();
          await page.locator('.gift-code .copied').waitFor();
          assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'CHRISTMAS');
        }
        // Assert a single click navigates; CI must not send live attribution events.
        await page.route(destination,r=>r.fulfill({contentType:'text/html',body:'<main>App</main>'}));
        await page.locator('a.gift-open').click();
        await page.waitForURL(destination);
        await page.goBack();
        await page.clock.setFixedTime(new Date('2027-01-01T00:00:00Z'));
        await page.reload();await act(page,'settings').waitFor();
        assert.equal(await act(page,'gift').count(),0);
      }
    } finally {await desktop.close();await phone.close();}
  });
  await t.test('countdown advances and an open sealed card refreshes at midnight UTC', async () => {
    const page = await pageForDevice();
    try {
      const revealAt = Date.parse('2026-12-25T00:00:00Z');
      const start = revealAt - 90000;
      await page.clock.install({time:new Date(start)});
      await page.route(/\/api\/novelflow\/(session|me)$/, async route => {
        const serverTime = await page.evaluate(()=>Date.now());
        const revealed = serverTime >= revealAt;
        const wishes = [{id:'w1',from:'Holly',orn:'orn-bell',text:revealed?'Merry Christmas!':'',t:start}];
        await route.fulfill({json:{state:{code:'TESTABCD',name:'Ivy',tier:'2d-snowy',profileSet:true,
          shared:false,stars:1,wishes,sent:[],revealAt,serverTime,revealed}}});
      });
      await page.goto(origin+'/novelflow.html?lang=en');
      const countdown = page.locator('#countdown');
      await countdown.getByText(/2m$/).waitFor();
      await page.clock.fastForward(60000);
      await countdown.getByText(/1m$/).waitFor();
      await page.locator('[data-tab="wishes"]').click();
      await page.locator('.x-wish').first().click();
      assert.match(await page.locator('#letterCard').innerText(),/🔒/);
      assert.doesNotMatch(await page.locator('body').innerText(),/Merry Christmas!/);
      await page.clock.fastForward(31000);
      await page.locator('#letterCard').getByText('Merry Christmas!').waitFor();
      assert.doesNotMatch(await page.locator('[data-mailbox]').innerText(),/🔒/);
      await page.locator('.x-x').click();
      await act(page,'share').click();
      assert.equal(await page.locator('#shareUnlock').innerText(),'Christmas wishes are open');
    } finally { await page.close(); }
  });
  await a.goto(origin+'/?lang=zh');await plant(a,'冬青');
  assert.equal(await a.locator('[data-login-product="earnnovel"]').count(),0);
  assert.equal(await a.locator('#friend-code,[data-save-code],.app-invite').count(),0);
  const guest=await me(a), invite=origin+'/?view=visitor&code='+guest.code+'&lang=zh';
  await b.goto(invite);await act(b,'appInvite').click();
  assert.equal(await b.locator('[data-copy-friend],.code-row').count(),0);
  assert.equal(await b.locator('.app-invite .stores a').count(),2);
  // Intercept popup navigation before it reaches live attribution.
  await b.context().route('https://novelflow.onelink.me/**',r=>r.fulfill({contentType:'text/html',body:'<main>Store</main>'}));
  for (const [label,id,store] of [
    ['App Store','6b1fb383342b3dc09ec93898','https://apps.apple.com/app/id1627205148'],
    ['Google Play','6b1fb3844c152313b4398f28','https://play.google.com/store/apps/details?id=com.rnovel.android.app']
  ]) {
    const button=b.locator('.app-invite').getByRole('link',{name:label});
    assert.equal(new URL(await button.getAttribute('href')).hostname,'novelflow.onelink.me');
    const [popup]=await Promise.all([b.waitForEvent('popup'),button.click()]);
    await popup.waitForLoadState();
    const params=new URL(popup.url()).searchParams;
    assert.equal(params.get('af_ad_id'),id);
    assert.equal(params.get('af_web_dp'),store);
    assert.equal(await popup.evaluate(()=>document.referrer),'');
    await popup.close();
  }
  await b.context().unroute('https://novelflow.onelink.me/**');
  await b.locator('.x-x').click();await act(b,'sendWish').click();await b.locator('#wishText').fill('原来的圣诞祝福');await b.locator('#anonBtn').click();
  await act(b,'submitWish').click();await b.locator('.x-postcard').waitFor();
  const letter=(await me(a)).wishes[0].id;
  await Promise.all([a.waitForResponse(r=>r.url()===origin+'/api/novelflow/login/finish' && r.status()===200),a.locator('[data-login-product="novelflow"]').click()]);await home(a);
  assert.equal((await me(a)).uid,guest.uid);
  assert.deepEqual([(await me(a)).linkedProduct,(await me(a)).stars,(await me(a)).wishes[0].id],['novelflow',1,letter]);

  await signIn(fresh,'novelflow');await home(fresh);
  assert.equal((await me(fresh)).code,guest.code);
  const publicTree=(await (await b.request.get(origin+'/api/tree/'+guest.code)).json()).tree;
  assert.equal(publicTree.name,'冬青');
  const privateLetter=(await me(fresh)).wishes[0];
  assert.equal(privateLetter.id,letter);
  assert.deepEqual(publicTree.wishes,[{id:'decoration-0',orn:privateLetter.orn}]);
  await signIn(fresh,'earnnovel');await home(fresh);
  const earn=await me(fresh);assert.equal(earn.linkedProduct,'earnnovel');assert.notEqual(earn.uid,guest.uid);
  assert.equal((await me(a)).code,guest.code);
  await act(fresh,'settings').click();await Promise.all([fresh.waitForResponse(r=>r.url()===origin+'/api/earnnovel/login/leave'),fresh.locator('[data-login-leave]').click()]);await home(fresh);
  await fresh.waitForFunction(()=>!document.querySelector('[data-login-leave]'));
  assert.equal((await me(fresh)).linkedProduct,null);
  await fresh.setViewportSize({width:1440,height:900});
  await plant(fresh,'Earn Tree'); await fresh.getByText('邀请好友注册 EarnNovel',{exact:true}).waitFor();
  assert.equal(await fresh.locator('#friend-code').count(),0);
  const earnInvite=origin+'/earnnovel.html?view=visitor&code='+(await me(fresh)).code+'&lang=zh';
  const earnVisitor=await pageForDevice();await earnVisitor.goto(earnInvite);
  await act(earnVisitor,'appInvite').click(); await earnVisitor.getByRole('link',{name:'Google Play'}).waitFor();
  assert.doesNotMatch(await earnVisitor.locator('body').innerText(),/NovelFlow|VIP|好友分享码/);
  await earnVisitor.locator('.x-x').click();await act(earnVisitor,'sendWish').click();
  await earnVisitor.locator('#wishText').fill('Earn 来信');await earnVisitor.locator('#wishFrom').fill('小王');await act(earnVisitor,'submitWish').click();
  await earnVisitor.locator('.x-postcard').waitFor();
  await fresh.reload();
  await fresh.locator('[data-tab="wishes"]').click();await fresh.locator('[data-wish]').first().click();
  const sheet=fresh.locator('.x-sheet');
  await sheet.locator('[data-act="share"]').click();
  assert.equal(await act(fresh,'confirmShare').isVisible(),false);
  await fresh.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}}));
  await act(fresh,'copyLink').click();
  assert.equal((await me(fresh)).peek.status,'locked');
  await act(fresh,'confirmShare').click();
  await act(fresh,'peek').click();
  await fresh.locator('#letterCard').getByText('Earn 来信',{exact:true}).waitFor();


  await act(b,'close').click();await plant(b,'小雪');
  const other=await me(b);
  await b.locator('[data-login-product="novelflow"]').click();await b.locator('[data-login-choice="guest"]').click();await home(b);
  assert.equal((await me(b)).uid,other.uid);assert.equal((await me(b)).linkedProduct,null);
  cancel=true;await signIn(b,'novelflow');await home(b);
  assert.equal((await me(b)).uid,other.uid);
  cancel=false;await signIn(b,'novelflow');await b.locator('[data-login-choice="account"]').click();await home(b);
  assert.equal((await me(b)).uid,guest.uid);
  assert.equal((await (await a.request.get(origin+'/api/tree/'+other.code)).json()).tree.name,'小雪');
  const linked=await me(b), context={code:linked.code,day:linked.peek.day};
  await b.request.post(origin+'/api/share',{data:{...context,method:'native'}});
  assert.equal((await me(b)).wishes[0].text,'');
  await b.request.post(origin+'/api/peek',{data:{...context,id:linked.wishes[0].id}});
  assert.equal((await me(b)).wishes[0].text,'原来的圣诞祝福');
});
