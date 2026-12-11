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

test('guest trees and wishes survive account sign-in through both Join routes', async t=>{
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
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
    try { const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(data); }
    catch (_) {res.writeHead(404).end();}
  }).listen(0,'127.0.0.1');
  await once(site,'listening');
  const origin='http://127.0.0.1:'+site.address().port;
  const api=spawn(process.execPath,[path.resolve(__dirname,'../../api/server.js')],{env:{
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
  async function pageForDevice() {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    page.setDefaultTimeout(15000);
    return page;
  }
  const a=await pageForDevice(), b=await pageForDevice(), fresh=await pageForDevice();
  const me=async p=>(await (await p.request.get(origin+'/api/'+(new URL(p.url()).pathname.includes('earnnovel')?'earnnovel':'novelflow')+'/me')).json()).state;
  const act=(p,name)=>p.locator('[data-act="'+name+'"]').first();
  const home=async p=>{await p.waitForURL(url=>url.origin===origin && !url.hash && !url.searchParams.has('join'));await act(p,'settings').waitFor();};
  async function plant(p,name) {
    await act(p,'create').click();await p.locator('#newName').fill(name);await act(p,'saveCreate').click();await act(p,'copyLink').waitFor();
  }
  await a.goto(origin+'/?lang=zh');await plant(a,'冬青');
  assert.equal(await a.locator('[data-login-product="earnnovel"]').count(),0);
  await a.locator('#friend-code').fill('0aB002');
  await Promise.all([a.waitForResponse(r=>r.url().endsWith('/friend-code') && r.ok()),a.locator('[data-save-code]').click()]);
  const guest=await me(a), invite=origin+'/?view=visitor&code='+guest.code+'&lang=zh';
  await b.goto(invite);await act(b,'appInvite').click();
  await b.getByText('0aB002',{exact:true}).waitFor();await b.locator('[data-copy-friend]').click();
  await b.locator('.x-x').click();await act(b,'sendWish').click();await b.locator('#wishText').fill('原来的圣诞祝福');await b.locator('#anonBtn').click();
  await act(b,'submitWish').click();await b.locator('.x-postcard').waitFor();
  const letter=(await me(a)).wishes[0].id;
  await Promise.all([a.waitForResponse(r=>r.url()===origin+'/api/novelflow/login/finish' && r.status()===200),a.locator('[data-login-product="novelflow"]').click()]);await home(a);
  assert.equal((await me(a)).uid,guest.uid);
  assert.deepEqual([(await me(a)).linkedProduct,(await me(a)).stars,(await me(a)).wishes[0].id],['novelflow',1,letter]);

  await fresh.goto(origin+'/?join=novelflow&lang=zh');await home(fresh);
  assert.equal((await me(fresh)).code,guest.code);
  const publicTree=(await (await b.request.get(origin+'/api/tree/'+guest.code)).json()).tree;
  assert.equal(publicTree.name,'冬青'); assert.equal(publicTree.wishes[0].id,letter);
  await fresh.goto(origin+'/?join=earnnovel&lang=zh');await home(fresh);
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
  await fresh.request.post(origin+'/api/earnnovel/share',{data:{}});await fresh.reload();
  await fresh.locator('[data-tab="wishes"]').click();await fresh.locator('[data-wish]').first().click();
  await fresh.locator('#letterCard').getByText('Earn 来信',{exact:true}).waitFor();


  await act(b,'close').click();await plant(b,'小雪');
  const other=await me(b);
  await b.locator('[data-login-product="novelflow"]').click();await b.locator('[data-login-choice="guest"]').click();await home(b);
  assert.equal((await me(b)).uid,other.uid);assert.equal((await me(b)).linkedProduct,null);
  cancel=true;await b.goto(origin+'/?join=novelflow&lang=zh');await home(b);
  assert.equal((await me(b)).uid,other.uid);
  cancel=false;await b.goto(origin+'/?join=novelflow&lang=zh');await b.locator('[data-login-choice="account"]').click();await home(b);
  assert.equal((await me(b)).uid,guest.uid);
  assert.equal((await (await a.request.get(origin+'/api/tree/'+other.code)).json()).tree.name,'小雪');
  await b.request.post(origin+'/api/share',{data:{}});assert.equal((await me(b)).wishes[0].text,'原来的圣诞祝福');
});
