'use strict';
const crypto = require('node:crypto');
const PRODUCTS = ['novelflow', 'earnnovel', 'novelvio'];
const TTL = 5 * 60 * 1000;
const random = () => crypto.randomBytes(32).toString('base64url');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const validNonce = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
function validFriendCode(value) {
  return typeof value === 'string' && value.length <= 64 && !/[\s\p{C}<>]/u.test(value);
}
function error(status, message) { return Object.assign(new Error(message), {status}); }

function validatedUrl(value, loopback) {
  const url = new URL(value);
  if (url.username || url.password || url.hash ||
      !(url.protocol === 'https:' || (loopback && url.protocol === 'http:' && ['127.0.0.1','localhost'].includes(url.hostname)))) {
    throw new Error('Invalid login endpoint configuration');
  }
  return url;
}

function returnPath(value, product) {
  // Reconstruct a local route from supported activity parameters.
  const result = new URLSearchParams();
  const page = '/' + product + '.html';
  if (typeof value === 'string' && (value.startsWith('/?') || value.startsWith(page+'?')) && value.length <= 1000) {
    const q = new URLSearchParams(value.slice(value.indexOf('?')+1));
    const allowed = {lang:/^(zh|en)$/, view:/^visitor$/, code:/^[A-HJ-NP-Z2-9]{8}$/i,
      inv:/^[A-HJ-NP-Z2-9]{8}$/i, src:/^[a-z0-9_-]{1,48}$/i, tab:/^(my|wishes|ranking)$/};
    for (const [key,pattern] of Object.entries(allowed)) {
      const v = q.get(key);
      if (v && pattern.test(v)) result.set(key,v);
    }
  }
  return result.size ? page + '?' + result : page;
}

function createLogin({db, tx, createUser, readCookie, userById}) {
  const local = process.env.NODE_ENV === 'test';
  const origin = validatedUrl(process.env.XMAS_PUBLIC_ORIGIN || 'https://christmas.novelflow.top',local).origin;
  const providers = new Map();
  for (const product of PRODUCTS) {
    const prefix = 'XMAS_' + product.toUpperCase();
    const entry = process.env[prefix + '_LOGIN_URL'], key = process.env[prefix + '_LOGIN_KEY'];
    if (!entry && !key) continue;
    if (!entry || !key || key.length < 32 || [...providers.values()].some(p=>p.key===key)) {
      throw new Error('Incomplete or overlapping login configuration for ' + product);
    }
    providers.set(product,{entry:validatedUrl(entry,local).href,key});
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS christmas_accounts(
      product TEXT NOT NULL, subject TEXT NOT NULL, tree_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
      PRIMARY KEY(product,subject));
    CREATE TABLE IF NOT EXISTS christmas_logins(
      state TEXT PRIMARY KEY, browser_hash TEXT NOT NULL, product TEXT NOT NULL, guest_id INTEGER NOT NULL,
      return_path TEXT NOT NULL, expires INTEGER NOT NULL, subject TEXT, ticket_hash TEXT, result_tree INTEGER);
    CREATE INDEX IF NOT EXISTS ix_christmas_login_expiry ON christmas_logins(expires);
  `);
  if (!db.prepare('PRAGMA table_info(christmas_logins)').all().some(c=>c.name==='friend_code')) {
    db.exec('ALTER TABLE christmas_logins ADD COLUMN friend_code TEXT');
  }
  const account = db.prepare('SELECT tree_id FROM christmas_accounts WHERE product=? AND subject=?');
  const treeAccount = db.prepare('SELECT product FROM christmas_accounts WHERE tree_id=?');
  const bind = db.prepare('INSERT INTO christmas_accounts(product,subject,tree_id) VALUES(?,?,?)');
  const get = db.prepare('SELECT * FROM christmas_logins WHERE state=? AND expires>?');
  const prune = db.prepare('DELETE FROM christmas_logins WHERE expires<=?');
  const start = db.prepare('INSERT INTO christmas_logins(state,browser_hash,product,guest_id,return_path,expires) VALUES(?,?,?,?,?,?)');
  const issue = db.prepare('UPDATE christmas_logins SET subject=?,ticket_hash=?,friend_code=? WHERE state=?');
  const finish = db.prepare('UPDATE christmas_logins SET result_tree=? WHERE state=?');
  const hasActivity = db.prepare(`SELECT profile_set OR shared OR friend_code<>'' OR vip_days>0 OR inviter_id IS NOT NULL
    OR EXISTS(SELECT 1 FROM wishes WHERE owner_id=users.id OR sender_id=users.id)
    OR EXISTS(SELECT 1 FROM users child WHERE child.inviter_id=users.id) AS active FROM users WHERE id=?`);
  function identity(treeId) { return treeAccount.get(treeId)?.product || null; }

  function handle(path, req, res, body, me) {
    const product = res.product;
    const cookie = 'xmas_login_' + product;
    const now = Date.now();
    if (path === '/api/login/ticket') {
      const provider = providers.get(body.product);
      const bearer = req.headers.authorization || '';
      if (!provider || !crypto.timingSafeEqual(Buffer.from(hash('Bearer '+provider.key)),Buffer.from(hash(bearer)))) {
        throw error(401,'issuer_denied');
      }
      if (!validNonce(body.state) || typeof body.subject !== 'string' || !/^[A-Za-z0-9._:@-]{1,128}$/.test(body.subject)) throw error(400,'bad_ticket_request');
      return tx(()=>{
        const flow = get.get(body.state,now);
        if (!flow || flow.product !== body.product || flow.result_tree) throw error(409,'login_expired');
        if (flow.subject && flow.subject !== body.subject) throw error(409,'subject_changed');
        // Identical issuer retries must return the same receipt even when delivered out of order.
        const ticket = crypto.createHmac('sha256',provider.key).update('xmas-login-v1\n'+flow.state+'\n'+body.subject).digest('base64url');
        let code = flow.friend_code;
        if (body.friendCode !== undefined) {
          if (flow.product !== 'novelflow' || !validFriendCode(body.friendCode)) throw error(400,'bad_friend_code');
          if (flow.subject && code !== body.friendCode) throw error(409,'ticket_changed');
          code = body.friendCode;
        }
        issue.run(body.subject,hash(ticket),code,flow.state);
        return {callback:origin+flow.return_path+'#xmas_state='+flow.state+'&xmas_ticket='+ticket};
      });
    }
    if (req.headers.origin && req.headers.origin !== origin) throw error(403,'origin_denied');
    if (path === '/api/login/leave') {
      res.setHeader('Set-Cookie',cookie+'=; Path=/api/; HttpOnly; SameSite=Lax; Max-Age=0'+(origin.startsWith('https:')?'; Secure':''));
      res.__sid = createUser(product).sid;
      return {status:'guest'};
    }
    if (path === '/api/login/start') {
      if (!PRODUCTS.includes(body.product)) throw error(400,'unknown_product');
      const provider = providers.get(body.product);
      // A shared WebView may still have the previous App member's tree cookie.
      if (body.entry === 'join' && identity(me.id)) {
        me = createUser(product);
        res.__sid = me.sid;
      }
      if (!provider) throw error(503,'login_unavailable');
      const state = random(), browser = random(), dest = returnPath(body.returnTo, product);
      tx(()=>{prune.run(now); start.run(state,hash(browser),body.product,me.id,dest,now+TTL);});
      res.setHeader('Set-Cookie',cookie+'='+browser+'; Path=/api/; HttpOnly; SameSite=Lax; Max-Age=300'+(origin.startsWith('https:')?'; Secure':''));
      const url = new URL(provider.entry);
      url.searchParams.set('state',state);
      url.searchParams.set('cancel_uri',origin+dest+'#xmas_cancel=1');
      return {url:url.href};
    }
    if (path !== '/api/login/finish') throw error(404,'not_found');
    if (!validNonce(body.state) || !validNonce(body.ticket)) throw error(403,'login_expired');
    const browser = readCookie(req,cookie);
    return tx(()=>{
      const flow = get.get(body.state,now);
      if (!flow || flow.product !== product || !validNonce(browser) || flow.browser_hash !== hash(browser) ||
          flow.ticket_hash !== hash(body.ticket) || (me.id !== flow.guest_id && me.id !== flow.result_tree)) {
        throw error(403,'login_expired');
      }
      // Receipt can be re-delivered on this device if the previous response was lost.
      if (flow.result_tree) {
        res.__sid = userById.get(flow.result_tree).sid;
        return {status:'done',returnTo:flow.return_path};
      }
      const linked = account.get(flow.product,flow.subject);
      const prior = identity(me.id);
      let target = me;
      if (linked) {
        const existing = userById.get(linked.tree_id);
        if (existing.id !== me.id && !prior && hasActivity.get(me.id).active) {
          if (body.choice === 'guest') {
            db.prepare('DELETE FROM christmas_logins WHERE state=?').run(flow.state);
            return {status:'guest',returnTo:flow.return_path};
          }
          if (body.choice !== 'account') return {status:'choose',guestName:me.name,guestCode:me.code,accountName:existing.name};
        }
        target = existing;
      } else {
        if (prior) target = createUser(product);
        bind.run(flow.product,flow.subject,target.id);
      }
      if (flow.product === 'novelflow' && flow.friend_code !== null) {
        db.prepare('UPDATE users SET friend_code=? WHERE id=?').run(flow.friend_code,target.id);
      }
      finish.run(target.id,flow.state);
      res.__sid = target.sid;
      return {status:'done',returnTo:flow.return_path};
    });
  }
  return {handle,identity,products:[...providers.keys()]};
}
module.exports = {createLogin,validFriendCode};
