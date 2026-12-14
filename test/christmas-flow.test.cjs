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
  let client=0;
  function guest(){
    const clientIP="192.0.2."+(++client);
    const jar = new Map();
    return async (route, body, status=200) => {
      const cookie = [...jar.values()].join('; ');
      const response = await fetch('http://127.0.0.1:'+port+'/api/'+route,{
        method:body===undefined?'GET':'POST',headers:{cookie,'content-type':'application/json','X-Forwarded-For':clientIP},body:JSON.stringify(body)
      });
      if (Array.isArray(status)) assert.ok(status.includes(response.status),route+' '+response.status);
      else assert.equal(response.status,status,route);
      for (const pair of response.headers.getSetCookie()) jar.set(pair.split('=')[0],pair.split(';')[0]);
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
  const [first, replay] = await Promise.all([friend('wishes',wish), friend('wishes',wish)]);
  assert.equal(first.first,true);
  assert.equal(first.wish.id,replay.wish.id);
  const sent=await friend('wishes',{...wish, text:'One more wish',idem:'second'});
  assert.equal(sent.ownerStars,1);
  assert.equal(sent.first,false);
  assert.equal(sent.state.sent.length,2);
  await t.test('rank by letter count before limiting; circle uses actual relationships', async () => {
    const outsider = guest();
    const {state:c} = await outsider('session',{});
    const initial = (await owner('ranking')).rows;
    assert.deepEqual(initial, [
      {code:a.code, name:'Holly', tier:'2d-cozy', wishes:2, me:true},
      {code:b.code, name:'Robin', tier:'2d-snowy', wishes:0, me:false}
    ]);
    assert.ok((await guest()('ranking')).rows.every(row=>row.me===false));
    await outsider('profile',{name:'Outside'});
    for (let n=0; n<3; n++) {
      const own = await outsider('wishes',{code:c.code,text:'Personal note '+n,idem:'own-'+n});
      assert.equal(own.first,false);
      assert.equal(own.ownerStars,0);
    }
    assert.deepEqual((await owner('ranking?limit=1.7')).rows,[{code:c.code,name:'Outside',tier:'2d-snowy',wishes:3,me:false}]);
    assert.deepEqual((await owner('ranking?scope=circle')).rows,initial);
    assert.deepEqual((await outsider('ranking?scope=circle')).rows,[{code:c.code,name:'Outside',tier:'2d-snowy',wishes:3,me:true}]);
    const anonymous = guest();
    await anonymous('session',{});
    await anonymous('profile',{name:'Anonymous guest'});
    await anonymous('wishes',{code:c.code,text:'Anonymous note',anon:true});
    assert.ok(!(await outsider('ranking?scope=circle')).rows.some(r=>r.name === 'Anonymous guest'));
  });
  await t.test('separate products keep trees, codes, rankings and recovery private to each activity', async () => {
    await owner('claim',{level:1},410);
    assert.equal('vipDays' in (await owner('me')).state,false);
    await owner('novelflow/friend-code',{friendCode:'old-client'},404);
    assert.equal('friendCode' in (await owner('me')).state,false);
    assert.equal('friendCode' in (await friend('tree/'+a.code)).tree,false);
    const en=guest();
    const {state:e}=await en('earnnovel/session',{inv:a.code});
    assert.equal(e.inviter,null);
    assert.equal('friendCode' in e,false);
    await en('earnnovel/profile',{name:'Earn tree'});
    await en('earnnovel/tree/'+a.code,undefined,404);
    await friend('novelflow/tree/'+e.code,undefined,404);
    await en('earnnovel/wishes',wish,404);
    await en('earnnovel/recover',{code:a.code,recoveryKey},403);
    await en('earnnovel/friend-code',{friendCode:'00xY2'},404);
    await en('earnnovel/claim',{level:1},410);
    assert.deepEqual((await en('earnnovel/ranking')).rows,[{code:e.code,name:'Earn tree',tier:'2d-snowy',wishes:0,me:true}]);
    assert.ok(!(await owner('ranking')).rows.some(r=>r.name==='Earn tree'));
  });
  await t.test('curated inboxes keep letters private, isolate brands and handle retries',async()=>{
    const author=guest(), observer=guest();
    const getList=async product=>(await observer(product+'/ranking')).featured;
    const seen=new Set();
    for(const product of ['novelflow','earnnovel','novelvio']){
      const list=await getList(product);
      assert.equal(list.length,15);
      for(const r of list){
        assert.ok(r.featured && !seen.has(r.code)); seen.add(r.code);
        assert.deepEqual(Object.keys(r).sort(),['code','featured','name','tier','wishes']);
        const {tree}=await observer(product+'/tree/'+r.code);
        assert.ok(!tree.mine && tree.featured);
        assert.equal(tree.name,r.name);
        assert.equal(tree.wishes.length,r.wishes);
      }
      const {code,wishes,name}=list[0];
      const other=product==='novelflow'?'earnnovel':'novelflow';
      const msg={code,from:'Snow Visitor',orn:'orn-gift',text:'Private memory',idem:'curated-1'};
      await author(other+'/tree/'+code,undefined,404);
      await author(other+'/wishes',msg,404);
      await author(product+'/recover',{code,recoveryKey},403);
      const [one,again]=await Promise.all([author(product+'/wishes',msg),author(product+'/wishes',msg)]);
      assert.equal(one.wish.id,again.wish.id); assert.ok(one.first);
      assert.equal(one.ownerStars,1);
      const second=await author(product+'/wishes',{...msg,anon:true,idem:'curated-2',text:'A second wish'});
      assert.equal(second.first,false);
      assert.equal(second.ownerStars,1);
      const state=(await author(product+'/me')).state;
      assert.deepEqual(state.sent.map(w=>[w.to,w.text]),[[name,'A second wish'],[name,msg.text]]);
      assert.equal(state.stars,0);assert.equal(state.inviter,null);
      assert.equal((await getList(product))[0].wishes,wishes+2);
      assert.equal((await getList(product))[1].wishes,list[1].wishes);
      assert.equal((await author(product+'/ranking?scope=circle')).rows.length,0);
      assert.equal((await observer(product+'/me')).state.sent.length,0);
      for(const when of [revealAt-1,revealAt]){
        setTime(when);
        const {tree}=await observer(product+'/tree/'+code);
        assert.equal(tree.total,wishes+2);
        assert.equal(tree.wishes.length,wishes+2);
        assert.equal(tree.wishes[0].orn,'orn-gift');
        assert.ok(tree.wishes.every(w=>Object.keys(w).sort().join(',')==='id,orn'));
        assert.doesNotMatch(JSON.stringify(tree),/Snow Visitor|Private memory|A second wish/);
      }
      setTime(revealAt-1);
    }
  });
  const visitor=async()=> (await friend('tree/'+a.code)).tree;
  async function ornamentsOnly() {
    const tree=await visitor();
    assert.ok(tree.wishes.length>0);
    tree.wishes.forEach((w,i)=>assert.deepEqual(w,{id:'decoration-'+i,orn:w.orn}));
  }
  setTime(revealAt-1);
  const sealed=(await owner('me')).state;
  assert.equal(sealed.revealAt,revealAt);
  assert.deepEqual(sealed.wishes.map(w=>w.text),['','']);
  assert.equal(sealed.revealed,false);
  await ornamentsOnly();
  setTime(revealAt);
  const opened=(await owner('me')).state;
  assert.equal(opened.shared,false);
  assert.equal(opened.revealed,true);
  assert.deepEqual(opened.wishes.map(w=>w.text),['One more wish',wish.text]);
  assert.ok((await visitor()).wishes.every(w=>!w.text));
  assert.ok(!JSON.stringify(await visitor()).includes(recoveryKey));
  setTime(revealAt-1);
  await t.test('UTC peek credits expire, never stack and only open a selected letter across devices',async()=>{
    const dayMs=86400000;
    const firstDay=Math.floor(revealAt/dayMs)-3;
    const action=(day,more={})=>({code:a.code,day,...more});
    const share=(day)=>action(day,{method:'native'});
    const peek=(day,id)=>action(day,{id});
    const ids=sealed.wishes.map(w=>w.id);
    setTime(firstDay*dayMs);
    assert.ok((await visitor()).wishes.every(w=>!w.from && !w.text));
    assert.ok(sealed.wishes.every(w=>!w.from && !w.readable));
    await owner('peek',peek(firstDay,ids[0]),409);
    await owner('share',action(firstDay),400);
    await owner('share',{...share(firstDay),code:b.code},409);
    const ready=(await owner('share',share(firstDay))).state;
    assert.equal(ready.peek.status,'ready');
    assert.equal(ready.revealed,false);
    assert.ok(ready.wishes.every(w=>!w.text));
    const today=firstDay+1;
    setTime(today*dayMs);
    assert.equal((await owner('me')).state.peek.status,'locked');
    await owner('share',share(firstDay),409);
    await owner('peek',peek(today,ids[0]),409);
    await Promise.all([owner('share',share(today)),otherDevice('share',share(today))]);
    await owner('peek',peek(today,'w999999999'),404);
    await friend('peek',peek(today,ids[0]),409);
    await friend('peek',{...peek(today,ids[0]),code:b.code},404);
    const raced=await Promise.all([owner('peek',peek(today,ids[0]),[200,409]),otherDevice('peek',peek(today,ids[1]),[200,409])]);
    assert.equal(raced.filter(x=>x.ok).length,1);
    assert.equal(raced.filter(x=>x.error==='peek_unavailable').length,1);
    const read=(await owner('share',share(today))).state;
    assert.equal(read.peek.status,'used');
    assert.equal(read.wishes.filter(w=>w.text).length,1);
    const selected=read.wishes.find(w=>w.readable), other=read.wishes.find(w=>!w.readable);
    assert.equal(selected.from,'Secret Santa');
    await owner('peek',peek(today,other.id),409);
    await owner('peek',peek(today,selected.id));
    assert.equal((await otherDevice('me')).state.wishes.find(w=>w.id===selected.id).text,selected.text);
    setTime(revealAt-1);
    assert.equal((await owner('me')).state.peek.status,'locked');
    assert.equal((await owner('share',action(today+1,{method:'confirmed'}))).state.peek.status,'ready');
    assert.equal((await owner('peek',peek(today+1,selected.id))).state.peek.status,'ready');
    const all=(await owner('peek',peek(today+1,other.id))).state;
    assert.equal(all.peek.status,'used');
    assert.deepEqual(all.wishes.map(w=>w.text),['One more wish',wish.text]);
    const third=guest();
    await third('session',{});
    await third('wishes',{code:a.code,text:'New arrival',from:'Snow'});
    const incoming=(await owner('me')).state.wishes[0];
    assert.equal(incoming.text,'');assert.equal(incoming.from,'');
    setTime(revealAt);
    const final=(await owner('me')).state;
    assert.equal(final.peek.status,'open');
    assert.deepEqual(final.wishes.map(w=>w.text),['New arrival','One more wish',wish.text]);
    assert.equal(final.wishes[0].from,'Snow');
    await ornamentsOnly();
    assert.ok((await friend('ranking')).rows.every(r=>Object.keys(r).sort().join(',')==='code,me,name,tier,wishes'));
    setTime(revealAt-1);
  });
  assert.ok((await visitor()).wishes.every(w=>!w.text));
  await t.test('channel attribution stays with each tab and counts only successful non-self wishes',async () => {
    const {DatabaseSync}=require('node:sqlite');
    const {totals}=require('../api/channels');
    const db=new DatabaseSync(path.join(temp,'test.sqlite'),{readOnly:true});
    try {
      const arrivals=guest(), sender=guest();
      const fb=await arrivals('novelflow/session',{src:'Facebook',lang:'en'});
      const ig=await arrivals('novelflow/session',{src:'INS',lang:'id'});
      assert.equal(fb.state.code,ig.state.code);
      assert.notEqual(fb.visitId,ig.visitId);
      await arrivals('novelflow/session',{src:'fb',lang:'en'});
      const styled=await arrivals('novelflow/profile',{tier:'2d-cozy'});
      assert.equal(styled.state.profileSet,false);
      await arrivals('novelflow/profile',{name:'Cedar',visitId:fb.visitId});
      await arrivals('novelflow/profile',{name:'Fern',visitId:ig.visitId});
      await arrivals('novelflow/wishes',{code:fb.state.code,text:'Self',visitId:fb.visitId});
      const post={code:a.code,text:'For Holly',visitId:ig.visitId,idem:'channel-dedup-test'};
      await arrivals('novelflow/wishes',post);await arrivals('novelflow/wishes',post);
      const inbound=await sender('novelflow/session',{inv:fb.state.code,src:'fb',lang:'zh-TW'});
      await sender('novelflow/wishes',{code:fb.state.code,text:'Friend',visitId:inbound.visitId});
      await sender('novelflow/wishes',{code:fb.state.code,text:'Mismatched',visitId:fb.visitId});
      await sender('earnnovel/session',{src:'ig',lang:'en'});
      await sender('novelflow/session',{src:'personal-string',lang:'unknown-value'});
      const violet=await sender('novelvio/session',{src:'telegram',lang:'en'});
      assert.equal(violet.state.activity,'novelvio');
      assert.notEqual(violet.state.code,inbound.state.code);
      assert.equal((await sender('novelvio/session',{src:'WhatsApp',lang:'en'})).state.code,violet.state.code);
      assert.equal((await sender('novelflow/session',{src:'Discord',lang:'en'})).state.code,inbound.state.code);
      await arrivals('novelvio/session',{src:'wa',inv:violet.state.code,lang:'en'});
      const via=totals(db,'',true,'novelvio',true);
      assert.ok(via.every(r=>r.product==='novelvio'));
      assert.ok(via.some(r=>r.source==='friend'&&r.channel==='wa'&&r.opens===1));
      assert.throws(()=>totals(db,'',true,'invalid'));
      const rows=totals(db,'',true);
      const row=(product,source,lang)=>rows.find(v=>v.product===product&&v.source===source&&v.lang===lang);
      const counts=r=>[r.opens,r.visitors,r.trees,r.writers,r.wishes];
      assert.deepEqual(counts(row('novelflow','fb','en')),[2,1,1,0,0]);
      assert.deepEqual(counts(row('novelflow','ig','id')),[1,1,0,1,1]);
      assert.deepEqual(counts(row('novelflow','friend','zh-TW')),[1,1,0,1,1]);
      assert.deepEqual(counts(row('earnnovel','ig','en')),[1,1,0,0,0]);
      assert.deepEqual(counts(row('novelflow','discord','en')),[1,1,0,0,0]);
      assert.deepEqual(counts(row('novelvio','tg','en')),[1,1,0,0,0]);
      assert.deepEqual(counts(row('novelvio','wa','en')),[1,1,0,0,0]);
      assert.ok(row('novelflow','direct','unknown'));
      assert.doesNotMatch(JSON.stringify(rows),/personal-string|unknown-value/);
      assert.equal(totals(db,'2026-12-25').find(r=>r.source==='fb').visitors,1);
      assert.equal(totals(db,'2026-12-23').length,0);
      assert.throws(()=>totals(db,'2026-13-40'));
    } finally { db.close(); }
  });
  await t.test('switching this device to a recovered tree preserves the previous tree', async () => {
    const friendKey = (await friend('recovery-key',{})).recoveryKey;
    assert.equal((await friend('recover',{code:a.code,recoveryKey})).state.uid,a.uid);
    assert.ok((await owner('ranking')).rows.some(row=>row.name==='Robin' && !row.me));
    const original = (await friend('recover',{code:b.code,recoveryKey:friendKey})).state;
    assert.equal(original.uid,b.uid);
    assert.equal(original.sent.length,2);
    assert.equal((await owner('me')).state.uid,a.uid);
  });

  await t.test('the first wish per friend unlocks each pair of trees at 3, 8, 15 and 20 stars',async()=>{
    const levels=new Map([[3,['3d-crystal','3d-aurora']],[8,['3d-ruby','3d-golden']],
      [15,['3d-cosmos','3d-inverted']],[20,['3d-puppy','3d-prism']]]);
    for (const product of ['novelflow/','earnnovel/']){
      setTime(revealAt + (product==='novelflow/'?2:3)*86400000);
      const tree=guest();
      const {state:{code}}=await tree(product+'session',{});
      for(let n=1;n<=20;n++){
        const pair=levels.get(n);
        if(pair) for(const tier of pair) await tree(product+'profile',{tier},409);
        const sender=guest();
        const result=await sender(product+'wishes',{code,text:'Wish '+n,anon:n%2===0,from:'Friend'});
        assert.equal(result.ownerStars,n);
        if(pair) for(const tier of pair){
          const {state}=await tree(product+'profile',{tier});
          assert.equal(state.stars,n);
          assert.equal(state.tier,tier);
        }
      }
    }
  });
});
