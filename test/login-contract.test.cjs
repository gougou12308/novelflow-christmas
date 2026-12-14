'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const {createLogin}=require('../api/login');
test('login tickets are scoped to the product, guest browser and expiry window',t=>{
  const keys={};
  for (const product of ['novelflow','earnnovel']) {
    keys[product]=randomBytes(32).toString('hex');
    const prefix='XMAS_'+product.toUpperCase();
    for(const [key,value] of Object.entries({[prefix+'_LOGIN_KEY']:keys[product],[prefix+'_LOGIN_URL']:'https://'+product+'.example/login'})) {
      const before=process.env[key];process.env[key]=value;
      t.after(()=>{if(before===undefined)delete process.env[key];else process.env[key]=before;});
    }
  }
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  db.exec('CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,sid TEXT,profile_set INTEGER,shared INTEGER,vip_days INTEGER,inviter_id INTEGER,friend_code TEXT); CREATE TABLE wishes(owner_id INTEGER,sender_id INTEGER);');
  db.prepare("INSERT INTO users VALUES(1,?,?,1,0,0,NULL,'')").run('Test tree','local-sid');
  const userById=db.prepare('SELECT * FROM users WHERE id=?'), guest=userById.get(1);
  const login=createLogin({db,tx:fn=>fn(),readCookie:req=>req.browser, userById,createUser:()=>{throw Error('unexpected tree');}});
  const req={headers:{}},res={product:"novelflow",setHeader(k,v){this.cookie=v;}};
  function call(route,body,request=req) { return login.handle('/api/login/'+route,request,res,body,guest); }
  const begin=()=>{const reply=call('start',{product:'novelflow',returnTo:'/?view=visitor&code=AAAA2222&src=qr&next=external'});req.browser=res.cookie.split(';')[0].split('=')[1];return new URL(reply.url).searchParams.get('state');};
  const issue=(state,product='novelflow',subject='reader')=>call('ticket',{state,product,subject,...(product==='novelflow'?{friendCode:'00FromApp'}:{})},{headers:{authorization:'Bearer '+keys[product]}});
  let state=begin();
  assert.throws(()=>issue(state,'earnnovel'),{message:'login_expired'});
  const callback=issue(state).callback;assert.equal(issue(state).callback,callback);
  assert.throws(()=>issue(state,'novelflow','other'),{message:'subject_changed'});
  const ticket=new URLSearchParams(new URL(callback).hash.slice(1)).get('xmas_ticket');
  assert.throws(()=>call('finish',{state,ticket},{headers:{},browser:'different-browser'}),{message:'login_expired'});
  const done=call('finish',{state,ticket});
  assert.equal(done.returnTo,'/novelflow.html?view=visitor&code=AAAA2222&src=qr');assert.equal(done.status,'done');
  assert.deepEqual(call('finish',{state,ticket}),done);
  assert.equal(userById.get(guest.id).friend_code,'','legacy ticket fields are ignored');
  assert.equal(db.prepare('SELECT count(*) AS n FROM christmas_accounts').get().n,1);
  state=begin();const expired=new URL(issue(state).callback).hash;
  db.prepare('UPDATE christmas_logins SET expires=0 WHERE state=?').run(state);
  assert.throws(()=>call('finish',{state,ticket:new URLSearchParams(expired.slice(1)).get('xmas_ticket')}),{message:'login_expired'});
});
