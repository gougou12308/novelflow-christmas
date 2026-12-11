'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const net = require('node:net');

test('saved profiles, private recovery, and Christmas reveal for two guests', async t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'christmas-flow-'));
  const clock = path.join(temp,'clock');
  const revealAt = Date.parse('2026-12-25T00:00:00Z');
  const setTime = ms => fs.writeFileSync(clock, String(ms));
  setTime(revealAt - 1000);
  const preload = path.join(temp,'clock.cjs');
  fs.writeFileSync(preload, "const fs=require('node:fs'); Date.now=()=>Number(fs.readFileSync(process.env.TEST_CLOCK,'utf8'));");
  const probe = net.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const api = spawn(process.execPath, ['--require', preload, path.resolve(__dirname,'../api/server.js')], {
    env:{...process.env, PORT:String(port), HOST:'127.0.0.1', DB_PATH:path.join(temp,'test.sqlite'), LOG_FILE:path.join(temp,'api.log'), TEST_CLOCK:clock},
    stdio:['ignore','pipe','inherit']
  });
  t.after(async () => {
    if (api.exitCode === null && api.signalCode === null) { const exited = once(api,'exit'); api.kill(); await exited; }
    fs.rmSync(temp,{recursive:true,force:true});
  });
  await Promise.race([once(api.stdout,'data'),once(api,'exit').then(()=>{throw Error('API stopped before startup');})]);
  function guest(){
    let cookie = '';
    return async (route, body, status=200) => {
      const response = await fetch('http://127.0.0.1:'+port+'/api/'+route,{
        method:body===undefined?'GET':'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(body)
      });
      assert.equal(response.status,status,route);
      if (response.headers.has('set-cookie')) cookie=response.headers.get('set-cookie').split(';')[0];
      return response.json();
    };
  }
  const owner=guest(), friend=guest(), otherDevice=guest();
  const {state:a}=await owner('session', {});
  assert.equal(a.profileSet,false);
  const {state:b}=await friend('session',{inv:a.code});
  assert.equal(b.inviter,a.code);
  await owner('profile',{name:'Holly',tier:'2d-cozy'});
  await friend('profile',{name:'Robin',tier:'2d-snowy'});
  await owner('profile',{name:'Wrong',tier:'3d-crystal'},409);
  const saved=(await owner('me')).state;
  assert.deepEqual([saved.name,saved.tier,saved.profileSet],['Holly','2d-cozy',true]);
  const {recoveryKey}=await owner('recovery-key',{});
  assert.match(recoveryKey,/^[0-9a-f]{32}$/);
  await otherDevice('recover',{code:a.code},403);
  await otherDevice('recover',{code:a.code,recoveryKey:(await friend('recovery-key',{})).recoveryKey},403);
  const {state:recovered}=await otherDevice('recover',{code:a.code,recoveryKey});
  assert.equal(recovered.uid,a.uid);
  assert.equal((await owner('me')).state.uid,a.uid);
  const wish={code:a.code, text:'Merry Christmas, Holly!', orn:'orn-bell', anon:true, idem:'holiday-test'};
  await friend('wishes',wish);
  await friend('wishes',wish);
  const sent=await friend('wishes',{...wish, text:'One more wish',idem:'second'});
  assert.equal(sent.ownerStars,1);
  const visitor=async()=> (await friend('tree/'+a.code)).tree;
  setTime(revealAt-1);
  const sealed=(await owner('me')).state;
  assert.equal(sealed.revealAt,revealAt);
  assert.deepEqual(sealed.wishes.map(w=>w.text),['','']);
  assert.equal(sealed.revealed,false);
  setTime(revealAt);
  const opened=(await owner('me')).state;
  assert.equal(opened.shared,false);
  assert.equal(opened.revealed,true);
  assert.deepEqual(opened.wishes.map(w=>w.text),['One more wish',wish.text]);
  assert.ok((await visitor()).wishes.every(w=>!w.text));
  assert.ok(!JSON.stringify(await visitor()).includes(recoveryKey));
  setTime(revealAt-1);
  assert.equal((await owner('share',{})).state.wishes[1].text,wish.text);
  assert.ok((await visitor()).wishes.every(w=>!w.text));
});
