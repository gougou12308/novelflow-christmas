'use strict';
/**
 * NovelFlow Christmas 活动 API（christmas-web.service）
 * 运行：/usr/bin/node /opt/christmas/api/server.js   （Node 22，无第三方依赖）
 * 环境：PORT / HOST / DB_PATH（由 systemd EnvironmentFile 注入）
 *
 * 安全口径：
 *  - 身份只认 HttpOnly Cookie（xmas_sid），不信任前端传来的 userId / 奖励数值
 *  - 星星数、装扮档位解锁全部由服务端按 DB 计算
 *  - 留言：事务 + 幂等键；同一好友对同一棵树只算 1 颗星
 *  - 禁止自邀；每个 IP 每分钟限流
 *  - 换设备：公开树码定位树，独立的私密恢复密钥验证树主。
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {createLogin} = require('./login');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT || 4190);
const HOST = process.env.HOST || '127.0.0.1';
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'christmas.sqlite3');
const LOG_FILE = (function () {
  if (process.env.LOG_FILE) return process.env.LOG_FILE;
  const dataDir = path.dirname(DB_PATH);
  const base = path.basename(dataDir) === 'data' ? path.dirname(dataDir) : dataDir;
  return path.join(base, 'logs', 'api.log');
})();
const sessionCookie = product => ({novelflow:'xmas_sid',earnnovel:'xmas_earn_sid',novelvio:'xmas_vio_sid'})[product];
const MAX_BODY = 16 * 1024;
const NAME_MAX = 24;
const TEXT_MAX = 200;
const DAY_MS = 86400000;
const REVEAL_AT = Date.parse('2026-12-25T00:00:00Z');

/* —— 业务常量（服务端权威）—— */
const TIER_COST = {
  '2d-cozy': 0, '2d-snowy': 0, '3d-crystal': 3, '3d-aurora': 3, '3d-ruby': 8, '3d-golden': 8,
  '3d-cosmos': 15, '3d-inverted': 15, '3d-puppy': 20, '3d-prism': 20,
};
const ORNS = new Set([
  'orn-bauble', 'orn-bell', 'orn-candy', 'orn-gingerbread', 'orn-sock', 'orn-gift',
  'orn-star', 'orn-mitten', 'orn-wreath', 'orn-snowflake', 'orn-angel', 'orn-reindeer',
]);
const LOOK_IDS = {
  topper: new Set(['star', 'flake', 'bell', 'angel', 'reindeer', 'wreath', 'bauble', 'candy', 'gingerbread', 'mitten', 'sock', 'gift']),
  lights: new Set(['auto', 'warm', 'gold', 'ice', 'mint', 'pink', 'violet', 'red', 'candy', 'off']),
  gifts: new Set(['auto', 'ice', 'red', 'mint', 'pink', 'gold', 'violet', 'silver', 'kraft', 'midnight']),
  ribbon: new Set(['none', 'gold', 'red', 'silver', 'ice', 'pink', 'mint', 'violet']),
  scene: new Set(['auto', 'night', 'glade', 'dusk', 'rose', 'violet', 'aurora', 'ember', 'ocean']),
};

// Curated trees have inboxes but no user accounts. Keep slots stable across releases.
// 0 is outside the alphabet used to generate private users' public tree codes.
const FEATURED_TREES = [
  {slot:'000001', name:'Maddie', tier:'3d-aurora', count:3},
  {slot:'000002', name:'bookish.bri', tier:'3d-crystal', count:3},
  {slot:'000003', name:'Ethan', tier:'2d-snowy', count:3},
  {slot:'000004', name:'Grace L.', tier:'2d-cozy', count:2},
  {slot:'000005', name:'noahsketches', tier:'2d-snowy', count:2},
  {slot:'000006', name:'Chloe', tier:'2d-cozy', count:2},
  {slot:'000007', name:'LilyReads', tier:'2d-snowy', count:2},
  {slot:'000008', name:'Ryan B.', tier:'2d-cozy', count:2},
  {slot:'000009', name:'Sophie', tier:'2d-snowy', count:1},
  {slot:'000010', name:'jake.outside', tier:'2d-cozy', count:1},
  {slot:'000011', name:'Ava Rose', tier:'2d-snowy', count:1},
  {slot:'000012', name:'midnightpages', tier:'2d-cozy', count:1},
  {slot:'000013', name:'Owen', tier:'2d-snowy', count:1},
  {slot:'000014', name:'Nina K.', tier:'2d-cozy', count:1},
  {slot:'000015', name:'coffee.with.cam', tier:'2d-snowy', count:1},
];
const featuredPrefix = {novelflow:'NF',earnnovel:'EN',novelvio:'NV'};
const featuredByProduct = new Map(Object.entries(featuredPrefix).map(([product,prefix])=>
  [product,new Map(FEATURED_TREES.map(({slot,name,tier,count})=>{
    const code=prefix+slot;
    return [code,{code,name,tier,count}];
  }))]
));
const featuredDecorations = ['orn-bell','orn-mitten','orn-sock'];

/* —— 数据库：SQLite WAL —— */
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
try { fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true }); } catch (_) {}
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sid TEXT UNIQUE NOT NULL,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL DEFAULT 'My Tree',
    tier TEXT NOT NULL DEFAULT '2d-snowy',
    look TEXT NOT NULL DEFAULT '{}',
    shared INTEGER NOT NULL DEFAULT 0,
    vip_days INTEGER NOT NULL DEFAULT 0,
    profile_set INTEGER NOT NULL DEFAULT 0,
    inviter_id INTEGER,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS welfare_trees (
    product TEXT NOT NULL,
    cid_hash TEXT NOT NULL,
    creator_hash TEXT NOT NULL,
    tree_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    PRIMARY KEY (product, cid_hash)
  );
  CREATE TABLE IF NOT EXISTS wishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    from_name TEXT NOT NULL,
    orn TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS ix_wishes_owner ON wishes(owner_id);
  CREATE INDEX IF NOT EXISTS ix_wishes_sender ON wishes(sender_id, owner_id);
  CREATE INDEX IF NOT EXISTS ix_users_inviter ON users(inviter_id);
  CREATE TABLE IF NOT EXISTS featured_wishes (
    id INTEGER PRIMARY KEY,
    tree_code TEXT NOT NULL,
    recipient TEXT NOT NULL,
    sender_id INTEGER NOT NULL REFERENCES users(id),
    from_name TEXT NOT NULL,
    orn TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS ix_featured_tree ON featured_wishes(tree_code, sender_id);
  CREATE INDEX IF NOT EXISTS ix_featured_sender ON featured_wishes(sender_id);
  CREATE TABLE IF NOT EXISTS daily_peeks (
    owner_id INTEGER NOT NULL REFERENCES users(id),
    utc_day INTEGER NOT NULL,
    method TEXT NOT NULL,
    shared_at INTEGER NOT NULL,
    wish_id INTEGER UNIQUE REFERENCES wishes(id),
    PRIMARY KEY(owner_id, utc_day)
  );
  CREATE TABLE IF NOT EXISTS claims (
    user_id INTEGER NOT NULL,
    level INTEGER NOT NULL,
    days INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, level)
  );
  CREATE TABLE IF NOT EXISTS idem (
    key TEXT PRIMARY KEY,
    user_id INTEGER,
    route TEXT,
    response TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
`);
// 兼容旧版排行榜的隐藏标记，找回旧树时恢复其可见性。
try { if (!db.prepare('PRAGMA table_info(users)').all().some(c => c.name === 'hidden')) db.exec('ALTER TABLE users ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0'); } catch (_) {}

// Existing public Christmas links belonged to NovelFlow. Preserve their tree IDs and cookies.
tx(() => {
  // The previous share flag unlocked every existing letter. Snapshot those rights
  // exactly once. A restart must never expose newer letters on the same tree.
  if (!db.prepare('PRAGMA table_info(wishes)').all().some(c => c.name === 'opened_at')) {
    db.exec('ALTER TABLE wishes ADD COLUMN opened_at INTEGER');
    db.prepare('UPDATE wishes SET opened_at=? WHERE owner_id IN (SELECT id FROM users WHERE shared=1)').run(Date.now());
  }
  const columns = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!columns.includes('activity')) {
    db.exec("ALTER TABLE users ADD COLUMN activity TEXT NOT NULL DEFAULT 'novelflow'");
    if (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='christmas_accounts'").get()) {
      db.exec("UPDATE users SET activity='earnnovel' WHERE id IN (SELECT tree_id FROM christmas_accounts WHERE product='earnnovel')");
    }
  }
  if (!columns.includes('entry_country')) db.exec('ALTER TABLE users ADD COLUMN entry_country TEXT');
});

const visits = require('./channels').prepareVisits(db);
const S = {
  welfareTree: db.prepare('SELECT u.*, w.creator_hash FROM welfare_trees w JOIN users u ON u.id=w.tree_id WHERE w.product=? AND w.cid_hash=?'),
  welfareById: db.prepare('SELECT 1 FROM welfare_trees WHERE tree_id=?'),
  putWelfare: db.prepare('INSERT INTO welfare_trees(product,cid_hash,creator_hash,tree_id) VALUES (?,?,?,?)'),
  userBySid: db.prepare('SELECT * FROM users WHERE sid = ?'),
  userByCode: db.prepare('SELECT * FROM users WHERE code = ?'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  insUser: db.prepare('INSERT INTO users (sid, code, name, tier, look, shared, vip_days, profile_set, inviter_id, created_at, activity) VALUES (?,?,?,?,?,0,0,0,NULL,?,?)'),
  treeInActivity: db.prepare('SELECT * FROM users WHERE code = ? AND activity = ?'),
  setCountry: db.prepare('UPDATE users SET entry_country = ? WHERE id = ?'),
  setInviter: db.prepare('UPDATE users SET inviter_id = ? WHERE id = ? AND inviter_id IS NULL'),
  setHidden: db.prepare('UPDATE users SET hidden = ? WHERE id = ?'),
  setProfile: db.prepare('UPDATE users SET name = ?, tier = ?, look = ?, profile_set = MAX(profile_set, ?) WHERE id = ?'),
  peekByDay: db.prepare('SELECT wish_id FROM daily_peeks WHERE owner_id=? AND utc_day=?'),
  grantPeek: db.prepare('INSERT INTO daily_peeks(owner_id,utc_day,method,shared_at) VALUES(?,?,?,?) ON CONFLICT(owner_id,utc_day) DO NOTHING'),
  peekLetter: db.prepare('SELECT opened_at, sender_id FROM wishes WHERE owner_id=? AND id=?'),
  usePeek: db.prepare('UPDATE daily_peeks SET wish_id=? WHERE owner_id=? AND utc_day=? AND wish_id IS NULL'),
  openLetter: db.prepare('UPDATE wishes SET opened_at=? WHERE owner_id=? AND id=?'),
  stars: db.prepare('SELECT COUNT(DISTINCT sender_id) AS n FROM wishes WHERE owner_id = ? AND sender_id <> owner_id'),
  wishCount: db.prepare('SELECT COUNT(*) AS n FROM wishes WHERE owner_id=?'),
  publicWishes: db.prepare('SELECT orn FROM wishes WHERE owner_id=? ORDER BY id DESC LIMIT 200'),
  wishesByOwner: db.prepare('SELECT id, sender_id, from_name, orn, text, created_at, opened_at FROM wishes WHERE owner_id = ? ORDER BY id DESC'),
  insWish: db.prepare('INSERT INTO wishes (owner_id, sender_id, from_name, orn, text, created_at) VALUES (?,?,?,?,?,?)'),
  wishPair: db.prepare('SELECT id FROM wishes WHERE owner_id = ? AND sender_id = ? LIMIT 1'),
  wishesBySender: db.prepare(`SELECT * FROM (
    SELECT w.id, w.orn, w.text, w.created_at, u.name AS to_name, '' AS prefix
      FROM wishes w JOIN users u ON u.id = w.owner_id WHERE w.sender_id = :sender
    UNION ALL SELECT id, orn, text, created_at, recipient, 'f'
      FROM featured_wishes WHERE sender_id = :sender
    ) ORDER BY created_at DESC, id DESC LIMIT 200`),
  featuredCounts: db.prepare('SELECT tree_code,COUNT(*) AS n FROM featured_wishes WHERE tree_code GLOB ? GROUP BY tree_code'),
  featuredOrnaments: db.prepare('SELECT orn FROM featured_wishes WHERE tree_code=? ORDER BY id DESC LIMIT 200'),
  featuredStats: db.prepare('SELECT COUNT(*) AS n, COUNT(DISTINCT sender_id) AS stars FROM featured_wishes WHERE tree_code=?'),
  featuredPair: db.prepare('SELECT 1 FROM featured_wishes WHERE tree_code=? AND sender_id=? LIMIT 1'),
  featuredSent: db.prepare('SELECT 1 FROM featured_wishes WHERE sender_id=? LIMIT 1'),
  addFeatured: db.prepare('INSERT INTO featured_wishes(tree_code,recipient,sender_id,from_name,orn,text,created_at) VALUES (?,?,?,?,?,?,?)'),
  idemGet: db.prepare('SELECT response FROM idem WHERE key = ?'),
  idemPut: db.prepare('INSERT OR IGNORE INTO idem (key, user_id, route, response, created_at) VALUES (?,?,?,?,?)'),
  rank: rankingQuery(''),
  circle: rankingQuery(`AND u.id IN (
    SELECT :me UNION SELECT inviter_id FROM users WHERE id = :me
    UNION SELECT id FROM users WHERE inviter_id = :me
    UNION SELECT owner_id FROM wishes WHERE sender_id = :me
    UNION SELECT sender_id FROM wishes WHERE owner_id = :me AND from_name <> 'Secret Santa'
  )`),
  countUsers: db.prepare('SELECT COUNT(*) AS n FROM users'),
  pruneIdem: db.prepare('DELETE FROM idem WHERE created_at < ?'),
};

function rankingQuery(scope) {
  return db.prepare(`SELECT u.id = :me AS mine, u.code, u.name, u.tier, COUNT(w.id) AS wishes,
      COUNT(DISTINCT CASE WHEN w.sender_id <> u.id THEN w.sender_id END) AS stars
    FROM users u LEFT JOIN wishes w ON w.owner_id = u.id
    WHERE u.hidden = 0 AND u.activity = :product ${scope}
    GROUP BY u.id HAVING u.profile_set = 1 OR COUNT(w.id) > 0
    ORDER BY wishes DESC, stars DESC, u.id ASC LIMIT :cap`);
}

function tx(fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { try { db.exec('ROLLBACK'); } catch (_) {} throw e; }
}

/* —— 工具 —— */
function logLine(s) {
  const line = new Date().toISOString() + ' ' + s;
  console.log(line);
  try { fs.appendFileSync(LOG_FILE, line + '\n'); } catch (_) {}
}
function safeJson(s) { try { const o = JSON.parse(s); return o && typeof o === 'object' ? o : {}; } catch (_) { return {}; } }
function clientIp(req) { return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '-'; }
function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return '';
}
function cookieHeader(sid, secure, product) {
  return sessionCookie(product) + '=' + sid + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000' + (secure ? '; Secure' : '');
}
function welfareCookieName(tree) { return 'xmas_w_' + tree.activity + '_' + tree.code; }
function setWelfareCookie(res, tree) {
  res.setHeader('Set-Cookie', welfareCookieName(tree) + '=' + tree.sid + '; Path=/api/' + tree.activity +
    '/; HttpOnly; SameSite=Lax; Max-Age=31536000' + (res.__secure ? '; Secure' : ''));
}
function genCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += A[crypto.randomInt(A.length)];
  return s;
}
function idemKey(k) { return typeof k === 'string' && /^[\w-]{1,100}$/.test(k) ? k : ''; }
function fail(status, msg) { const e = new Error(msg); e.status = status; return e; }

/* —— 限流：每 IP 每分钟 —— */
const hits = new Map();
function rl(name, ip, max, win) {
  win = win || 60000;
  const k = name + '|' + ip, now = Date.now();
  let a = hits.get(k);
  if (!a) { a = []; hits.set(k, a); }
  while (a.length && a[0] < now - win) a.shift();
  if (a.length >= max) throw fail(429, 'rate_limited');
  a.push(now);
}
setInterval(() => {
  const now = Date.now();
  for (const [k, a] of hits) { while (a.length && a[0] < now - 120000) a.shift(); if (!a.length) hits.delete(k); }
  try { S.pruneIdem.run(now - 7 * 864e5); } catch (_) {}
}, 300000).unref();

/* —— 会话 —— */
function sessionUser(req, res) {
  if (res.welfareTree) return res.welfareTree;
  const sid = readCookie(req, sessionCookie(res.product));
  const u = sid ? S.userBySid.get(sid) : null;
  return u && u.activity === res.product ? u : null;
}
function ensureUser(req, res) {
  const existing = sessionUser(req, res);
  if (existing) return existing;
  const u = createUser(res.product);
  res.__sid = u.sid;
  return u;
}
function createUser(product) {
  const nsid = crypto.randomBytes(32).toString('hex');
  let code = '';
  for (let i = 0; i < 8; i++) { code = genCode(); if (!S.userByCode.get(code)) break; }
  S.insUser.run(nsid, code, 'My Tree', '2d-snowy', '{}', Date.now(), product);
  return S.userBySid.get(nsid);
}

const login = createLogin({db, tx, createUser, readCookie, userById:S.userById, hasFeaturedMail:id=>!!S.featuredSent.get(id)});

function recoveryKey(u) {
  // A purpose-specific credential, distinct from both the public code and the session cookie.
  return crypto.createHmac('sha256', u.sid).update('christmas:owner-recovery:v1').digest('hex').slice(0, 32);
}

function stateOf(u) {
  const serverTime = Date.now();
  const open = serverTime >= REVEAL_AT;
  const day = Math.floor(serverTime / DAY_MS);
  const daily = S.peekByDay.get(u.id, day);
  const peek = {
    day, resetAt: (day + 1) * DAY_MS,
    status: open ? 'open' : !daily ? 'locked' : daily.wish_id == null ? 'ready' : 'used'
  };
  const wishes = S.wishesByOwner.all(u.id).map(r => {
    const mine = r.sender_id === u.id;
    const readable = open || mine || r.opened_at != null;
    return {
      id: 'w' + r.id, from: readable ? r.from_name : '', orn: r.orn,
      text: readable ? r.text : '', t: r.created_at, mine, readable
    };
  });
  const inv = u.inviter_id ? S.userById.get(u.inviter_id) : null;
  return {
    uid: u.id, linkedProduct: login.identity(u.id), activity:u.activity, loginProducts:login.products.filter(p=>p===u.activity), code: u.code, name: u.name, tier: u.tier, look: safeJson(u.look),
    peek, shared: false, revealed: open, revealAt: REVEAL_AT, serverTime,
    stars: S.stars.get(u.id).n, wishes, profileSet: !!u.profile_set || !!S.welfareById.get(u.id), inviter: inv ? inv.code : null,
    sent: S.wishesBySender.all({sender:u.id}).map(r => ({ id: 's' + r.prefix + r.id, to: r.to_name, orn: r.orn, text: r.text, t: r.created_at })),
  };
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let n = 0; const chunks = [];
    req.on('data', c => { n += c.length; if (n > MAX_BODY) { reject(fail(413, 'body_too_large')); req.destroy(); return; } chunks.push(c); });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { const o = JSON.parse(Buffer.concat(chunks).toString('utf8')); resolve(o && typeof o === 'object' ? o : {}); }
      catch (_) { reject(fail(400, 'bad_json')); }
    });
    req.on('error', reject);
  });
}

/* —— 路由 —— */
async function route(req, res) {
  const url = new URL(req.url, 'http://x');
  const scoped = /^\/api\/(novelflow|earnnovel|novelvio)(\/.*)$/.exec(url.pathname);
  const product = res.product = scoped ? scoped[1] : 'novelflow';
  const p = scoped ? '/api' + scoped[2] : url.pathname;
  const ip = clientIp(req);

  if (req.method === 'GET' && p === '/api/health') {
    return { status: 200, body: { ok: true, service: 'christmas-web', time: new Date().toISOString(), db: 'ok', users: S.countUsers.get().n } };
  }
  if (!p.startsWith('/api/')) return { status: 404, body: { error: 'not_found' } };

  if (scoped && req.method === 'POST' && p === '/api/welfare-entry') {
    if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') throw fail(415,'json_required');
    rl('welfare-entry', ip, 90);
    const {cid} = await readJson(req);
    if (typeof cid !== 'string' || !/^[a-f0-9]{32,33}$/i.test(cid)) throw fail(400,'invalid_cid');
    const hash = crypto.createHash('sha256').update(product + ':' + cid.toLowerCase()).digest('hex');
    const deviceCookie = 'xmas_w_device_' + product;
    const device = readCookie(req, deviceCookie);
    if (!/^[0-9a-f]{64}$/.test(device)) {
      res.setHeader('Set-Cookie', deviceCookie + '=' + crypto.randomBytes(32).toString('hex') +
        '; Path=/api/' + product + '/; HttpOnly; SameSite=Lax; Max-Age=31536000' + (res.__secure ? '; Secure' : ''));
      return {status:200, body:{prepare:true}};
    }
    const creatorHash = crypto.createHash('sha256').update(device).digest('hex');
    const entry = tx(() => {
      const existing = S.welfareTree.get(product, hash);
      if (existing) return {tree:existing, created:false};
      const tree = createUser(product);
      S.putWelfare.run(product, hash, creatorHash, tree.id);
      return {tree, created:true};
    });
    const {tree, created} = entry;
    const owner = created || tree.creator_hash === creatorHash || readCookie(req, welfareCookieName(tree)) === tree.sid;
    if (owner) setWelfareCookie(res, tree);
    return {status:200, body:{code:tree.code, owner}};
  }

  // Each tab selects a tree, while the HttpOnly cookie proves ownership on this device.
  const scope = req.headers['x-christmas-tree'];
  if (scope !== undefined) {
    const tree = scoped && S.treeInActivity.get(scope, product);
    if (!tree || !S.welfareById.get(tree.id) || readCookie(req, welfareCookieName(tree)) !== tree.sid) {
      throw fail(403,'welfare_owner_required');
    }
    if (p.startsWith('/api/login/')) throw fail(400,'wrong_activity');
    res.welfareTree = tree;
  }

  if (req.method === 'GET' && p === '/api/login/options') return {status:200,body:{products:login.products.filter(p=>p===product)}};

  if (req.method === 'GET' && p === '/api/ranking') {
    rl('ranking', ip, 120);
    const limit = Math.min(50, Math.max(1, Math.trunc(Number(url.searchParams.get('limit'))) || 20));
    const circle = url.searchParams.get('scope') === 'circle';
    const me = circle ? ensureUser(req, res) : sessionUser(req, res);
    // Include only public tree codes. Visiting from the ranking never binds a referral.
    const rows = (circle ? S.circle : S.rank).all({me: me?.id ?? 0, cap: limit, product})
      .map(({code, name, tier, wishes, mine}) => ({code, name, tier, wishes, me: Boolean(mine)}));
    if (circle) return {status:200, body:{rows}};
    const catalog = featuredByProduct.get(product);
    const prefix = featuredPrefix[product];
    const counts = new Map(S.featuredCounts.all(prefix+'*').map(r=>[r.tree_code,r.n]));
    const featured = Array.from(catalog.values(), ({code,name,tier,count}) =>
      ({code,name,tier,wishes:count+(counts.get(code)||0),featured:true}));
    return {status:200, body:{rows,featured}};
  }
  if (req.method === 'GET' && p.startsWith('/api/tree/')) {
    rl('tree', ip, 120);
    const code = p.slice('/api/tree/'.length).toUpperCase().slice(0, 16);
    const curated = featuredByProduct.get(product).get(code);
    if (curated) {
      const {name,tier,count}=curated;
      const {n,stars}=S.featuredStats.get(code);
      const decorations=S.featuredOrnaments.all(code).map(r=>r.orn);
      decorations.push(...featuredDecorations.slice(0,count));
      return {status:200,body:{tree:{
        code,name,tier,stars,featured:true,mine:false,total:n+count,
        wishes:decorations.slice(0,200).map((orn,i)=>({id:'decoration-'+i,orn}))
      }}};
    }
    const t = S.treeInActivity.get(code, product);
    if (!t) return { status: 404, body: { error: 'tree_not_found' } };
    const me = ensureUser(req, res);
    return { status: 200, body: { tree: {
      code: t.code, name: t.name, tier: t.tier, look: safeJson(t.look), stars: S.stars.get(t.id).n,
      mine: t.id === me.id, total:S.wishCount.get(t.id).n,
      wishes: S.publicWishes.all(t.id).map(({orn}, i) => ({id: 'decoration-' + i, orn})),
    } } };
  }
  if (req.method === 'GET' && p === '/api/me') {
    rl('me', ip, 120);
    return { status: 200, body: { state: stateOf(ensureUser(req, res)) } };
  }
  if (req.method !== 'POST') return { status: 404, body: { error: 'not_found' } };

  if (p.startsWith('/api/login/')) {
    if (!['/api/login/start','/api/login/ticket','/api/login/finish','/api/login/leave'].includes(p)) return {status:404,body:{error:'not_found'}};
    if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') throw fail(415,'json_required');
    rl(p,ip,120);
    const body = await readJson(req);
    if ((p === '/api/login/start' || p === '/api/login/ticket') && body.product !== product) throw fail(400,'wrong_activity');
    if (p === '/api/login/start' && !login.products.includes(body.product) && !readCookie(req,sessionCookie(product))) throw fail(503,'login_unavailable');
    const me = p === '/api/login/ticket' ? null : ensureUser(req,res);
    return {status:200,body:login.handle(p,req,res,body,me)};
  }
  const body = await readJson(req);
  const me = ensureUser(req, res);

  if (p === '/api/session') {
    rl('session', ip, 60);
    const inv = String(body.inv || '').toUpperCase().slice(0, 16);
    if (!inv && typeof body.country === 'string' && /^[A-Za-z]{2}$/.test(body.country.trim())) {
      const country = body.country.trim().toUpperCase();
      if (country !== me.entry_country) S.setCountry.run(country, me.id);
    }
    let bound = false;
    const target = inv && S.treeInActivity.get(inv, product);
    const friend = target && target.id !== me.id;
    if (friend && !me.inviter_id) bound = S.setInviter.run(target.id, me.id).changes > 0;
    const visitId = visits.open(me.id,body,!!res.welfareTree,friend);
    return { status: 200, body: { state: stateOf(S.userById.get(me.id)), invited: bound, visitId } };
  }

  if (p === '/api/profile') {
    rl('profile', ip, 60);
    const name = body.name == null ? me.name : (String(body.name).trim().slice(0, NAME_MAX) || me.name);
    let tier = me.tier;
    if (body.tier != null) {
      const t = String(body.tier);
      if (!Object.hasOwn(TIER_COST, t)) return { status: 400, body: { error: 'bad_tier' } };
      if (S.stars.get(me.id).n < TIER_COST[t]) return { status: 409, body: { error: 'tier_locked' } };
      tier = t;
    }
    let look = safeJson(me.look);
    if (body.look && typeof body.look === 'object') {
      const o = {};
      for (const k of Object.keys(LOOK_IDS)) {
        if (body.look[k] == null) { o[k] = null; continue; }
        const v = String(body.look[k]);
        if (!LOOK_IDS[k].has(v)) return { status: 400, body: { error: 'bad_look', slot: k } };
        o[k] = v;
      }
      look = o;
    }
    const submitted = typeof body.name==='string' && body.name.trim().length>0;
    tx(() => {
      S.setProfile.run(name, tier, JSON.stringify(look), submitted ? 1 : 0, me.id);
      if (submitted && !me.profile_set && !res.welfareTree) visits.plant(me.id,body.visitId);
    });
    return { status: 200, body: { state: stateOf(S.userById.get(me.id)) } };
  }

  if (p === '/api/wishes') {
    rl('wishes', ip, 20);
    const key = idemKey(body.idem);
    const code = String(body.code || '').toUpperCase().slice(0, 16);
    const curated = featuredByProduct.get(product).get(code);
    const full = key ? me.id + (curated ? ':featured:'+code+':' : ':wishes:') + key : '';
    const target = curated || S.treeInActivity.get(code, product);
    if (!target) return { status: 404, body: { error: 'tree_not_found' } };
    const text = String(body.text || '').trim().slice(0, TEXT_MAX);
    if (!text) return { status: 400, body: { error: 'empty_wish' } };
    const orn = ORNS.has(body.orn) ? body.orn : 'orn-bauble';
    const self = target.id === me.id;
    const from = self ? me.name : (body.anon ? 'Secret Santa' : (String(body.from || '').trim().slice(0, NAME_MAX) || 'Secret Santa'));
    const now = Date.now();
    const result = tx(() => {
      const hit = full && S.idemGet.get(full);
      if (hit) {
        const {wish, first} = JSON.parse(hit.response);
        return {wish, first};
      }
      const first = curated ? !S.featuredPair.get(code,me.id) : !self && !S.wishPair.get(target.id,me.id);
      const ins = curated ? S.addFeatured.run(code,curated.name,me.id,from,orn,text,now)
        : S.insWish.run(target.id,me.id,from,orn,text,now);
      if (!self && !curated) visits.note(me.id,body.visitId);
      const result = {wish:{id:(curated?'wf':'w')+ins.lastInsertRowid,from,orn,text,t:now},first};
      if (full) S.idemPut.run(full, me.id, 'wishes', JSON.stringify(result), now);
      return result;
    });
    const ownerStars = curated ? S.featuredStats.get(code).stars : S.stars.get(target.id).n;
    const out = {ok:true,...result,ownerStars,state:stateOf(me)};
    return { status: 200, body: out };
  }

  if (p === '/api/recovery-key') {
    rl('owner_key', ip, 20);
    return { status: 200, body: { recoveryKey: recoveryKey(me) } };
  }

  if (p === '/api/recover') {
    rl('recover', ip, 10);
    const code = String(body.code || '').toUpperCase().replace(/[\s-]/g, '');
    const key = String(body.recoveryKey || '').trim().toLowerCase();
    const t = S.treeInActivity.get(code, product);
    if (!t || !/^[0-9a-f]{32}$/.test(key) || !crypto.timingSafeEqual(Buffer.from(key), Buffer.from(recoveryKey(t)))) {
      return { status: 403, body: { error: 'recovery_denied' } };
    }
    if (S.welfareById.get(t.id)) {
      setWelfareCookie(res, t);
      return {status:200, body:{ok:true, same:t.id === me.id, welfareTree:t.code, state:stateOf(t)}};
    }
    if (t.id === me.id) return { status: 200, body: { ok: true, same: true, state: stateOf(me) } };
    S.setHidden.run(0, t.id);  // 恢复旧版隐藏过的目标树；切换设备不改变其他树的可见性。
    res.__sid = t.sid;                                                    // 当前设备改绑到目标树；原设备仍用原 Cookie，不受影响
    return { status: 200, body: { ok: true, same: false, state: stateOf(S.userById.get(t.id)) } };
  }

  if (p === '/api/share' || p === '/api/peek') {
    rl(p, ip, 40);
    if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') throw fail(415,'json_required');
    if (body.code !== me.code) throw fail(409, 'tree_changed');
    tx(() => {
      const now = Date.now();
      const day = Math.floor(now / DAY_MS);
      if (now >= REVEAL_AT) return;
      // Reject actions replayed after midnight rather than spending tomorrow's credit.
      if (body.day !== day) throw fail(409,'day_changed');
      if (p === '/api/share') {
        if (!['native','confirmed'].includes(body.method)) throw fail(400,'share_method_required');
        S.grantPeek.run(me.id,day,body.method,now);
        return;
      }
      if (typeof body.id !== 'string' || !/^w[1-9]\d{0,14}$/.test(body.id)) throw fail(400,'invalid_letter');
      const id = Number(body.id.slice(1));
      const letter = S.peekLetter.get(me.id,id);
      if (!letter) throw fail(404,'letter_not_found');
      if (letter.sender_id === me.id || letter.opened_at != null) return;
      if (!S.usePeek.run(id,me.id,day).changes) throw fail(409,'peek_unavailable');
      S.openLetter.run(now,me.id,id);
    });
    return {status:200, body:{ok:true,state:stateOf(me)}};
  }

  if (p === '/api/claim') return {status:410, body:{error:'activity_rewards_closed'}};

  return { status: 404, body: { error: 'not_found' } };
}

function send(res, status, body) {
  const data = JSON.stringify(body);
  const h = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': Buffer.byteLength(data),
  };
  if (res.__sid) h['Set-Cookie'] = [...[res.getHeader('Set-Cookie')].filter(Boolean), cookieHeader(res.__sid, res.__secure, res.product)];
  res.writeHead(status, h);
  res.end(data);
}

const server = http.createServer((req, res) => {
  const t0 = Date.now();
  res.__secure = String(req.headers['x-forwarded-proto'] || '').includes('https');
  route(req, res)
    .then(r => send(res, r.status, r.body))
    .catch(e => {
      const st = e.status || 500;
      if (st >= 500 && e.message !== 'login_unavailable') logLine('ERR ' + (e && e.stack ? e.stack : e));
      send(res, st, { error: st >= 500 && st !== 503 ? 'internal' : e.message });
    })
    .finally(() => logLine(req.method + ' ' + req.url.split('?')[0] + ' ' + res.statusCode + ' ' + (Date.now() - t0) + 'ms ip=' + clientIp(req)));
});
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;
server.listen(PORT, HOST, () => logLine('christmas-web listening on ' + HOST + ':' + PORT + ' db=' + DB_PATH));
process.on('SIGTERM', () => { try { db.close(); } catch (_) {} process.exit(0); });
