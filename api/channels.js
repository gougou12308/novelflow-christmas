'use strict';

const sources = new Map(Object.entries({
  fb:'fb', facebook:'fb', ig:'ig', ins:'ig', instagram:'ig',
  discord: 'discord', tg:'tg', telegram:'tg', wa:'wa', whatsapp:'wa', x:'x', twitter:'x',
  tt:'tiktok', tiktok:'tiktok', yt:'youtube', youtube:'youtube', threads:'threads'
}));
const languages = new Set('en id pt th vi es ar da de fr hi it ja ko ms nl no pl sv tl tr zh zh-TW'.split(' '));

function prepareVisits(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS activity_visits (
      id INTEGER PRIMARY KEY, tree_id INTEGER NOT NULL REFERENCES users(id),
      source TEXT NOT NULL, lang TEXT NOT NULL, opened_at INTEGER NOT NULL,
      planted INTEGER NOT NULL DEFAULT 0, notes INTEGER NOT NULL DEFAULT 0,
      is_test INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS activity_share_sources (
      visit_id INTEGER PRIMARY KEY REFERENCES activity_visits(id) ON DELETE CASCADE, channel TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS visits_by_date ON activity_visits(opened_at);
  `);
  const add=db.prepare('INSERT INTO activity_visits(tree_id,source,lang,opened_at) VALUES (?,?,?,?)');
  const ref=db.prepare('INSERT INTO activity_share_sources(visit_id,channel) VALUES (?,?)');
  const plant=db.prepare('UPDATE activity_visits SET planted=1 WHERE id=? AND tree_id=?');
  const note=db.prepare('UPDATE activity_visits SET notes=notes+1 WHERE id=? AND tree_id=?');
  return {
    open(treeId,body,welfare,friend) {
      const tag=typeof body.src==='string' ? body.src.trim().toLowerCase() : '';
      const source=welfare ? 'welfare' : friend ? 'friend' : sources.get(tag) || 'direct';
      const lang=languages.has(body.lang) ? body.lang : 'unknown';
      const id=add.run(treeId,source,lang,Date.now()).lastInsertRowid;
      // Keep campaign visits and friend referrals separate, even if they carry the same tag.
      if (source==='friend' && sources.has(tag)) ref.run(id,sources.get(tag));
      return id;
    },
    // A visit belongs to one tab and one authenticated tree, never to a global “last source”.
    plant(treeId,id) { if (Number.isSafeInteger(id)) plant.run(id,treeId); },
    note(treeId,id) { if (Number.isSafeInteger(id)) note.run(id,treeId); }
  };
}

function totals(db,day='',byLanguage=false,product='',byFriendSource=false) {
  if (product && !['novelflow','earnnovel','novelvio'].includes(product)) throw Error('Unknown product');
  const dimensions=(byLanguage?',v.lang':'')+(byFriendSource?',s.channel':'');
  const start=day ? Date.parse(day+'T00:00:00+08:00') : 0;
  if (day && (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(start) ||
    new Date(start+28800000).toISOString().slice(0,10)!==day)) throw Error('Expected a date in YYYY-MM-DD format');
  return db.prepare(`SELECT u.activity AS product, v.source${dimensions},
      COUNT(*) AS opens, COUNT(DISTINCT v.tree_id) AS visitors,
      SUM(v.planted) AS trees, COUNT(DISTINCT CASE WHEN v.notes>0 THEN v.tree_id END) AS writers,
      SUM(v.notes) AS wishes
    FROM activity_visits v JOIN users u ON u.id=v.tree_id
    ${byFriendSource?'LEFT JOIN activity_share_sources s ON s.visit_id=v.id':''}
    WHERE v.is_test=0 AND v.opened_at>=? AND v.opened_at<?
    ${product?'AND u.activity=?':''}
    GROUP BY u.activity,v.source${dimensions}
    ORDER BY u.activity,v.source${dimensions}`).all(start,day?start+86400000:Number.MAX_SAFE_INTEGER,...(product?[product]:[]));
}

// Operator-only report. No public endpoint or individual identifiers.
if (require.main === module) {
  const {DatabaseSync}=require('node:sqlite');
  const path=require('node:path');
  const db=new DatabaseSync(process.env.DB_PATH || path.join(__dirname,'../data/christmas.sqlite3'),{readOnly:true});
  const args=process.argv.slice(2);
  try {
    const product=args.find(a=>a.startsWith('--product='))?.slice(10);
    const rows=totals(db,args.find(a=>!a.startsWith('--')),args.includes('--languages'),product,args.includes('--friend-sources'));
    if (args.includes('--json')) console.log(JSON.stringify(rows));
    else console.table(rows);
  } finally { db.close(); }
}
module.exports={prepareVisits,totals};
