(() => {
'use strict';
/* ================= 数据 ================= */
const Q = new URLSearchParams(location.search);
const DEMO = location.protocol === 'file:' || Q.get('offline') === '1';
const BRAND = window.christmasBrand;
const PRODUCT = BRAND.id;
// The domain opens NovelFlow. Resolve approved welfare entries before loading any account or local tree.
const entry = location.pathname;
if (PRODUCT === 'novelflow' && ['earnnovel','novelvio'].includes(Q.get('join')) && !entry.endsWith('/novelflow.html')) {
  location.replace(new URL(Q.get('join') + '.html' + location.search + location.hash, location.href));
  return;
}
const PAGE = PRODUCT === 'novelflow' && location.protocol !== 'file:' ? '/' : PRODUCT + '.html';
if (PAGE === '/' && entry === '/novelflow.html') {
  history.replaceState(history.state, '', PAGE + location.search + location.hash);
}
const localization = window.christmasLocale;
const KEY = (DEMO ? 'xmasAny.demo.v3' : 'xmasAny.v3') + (PRODUCT === 'novelflow' ? '' : '.' + PRODUCT);
const TIERS = [
  { id:'2d-cozy', lv:1, level:1, style:'cozy', dim:'3D', cost:0, img:'assets/gen/tree-forest-trim.webp', bg:'#05150E', top:['#04120C',.9,.45], nav:'#061810', navBorder:'rgba(230,199,139,.25)', accent:'#F2D399', accentBorder:'rgba(230,199,139,.35)', diamond:'#F2D399', sp1:'rgba(255,236,179,.28)', sp2:'rgba(134,239,172,.12)', card:'rgba(8,31,21,.9)' },
  { id:'2d-snowy', lv:2, level:1, style:'snowy', dim:'3D', cost:0, img:'assets/gen/tree-snow-trim.webp', bg:'#061325', top:['#051020',.9,.45], nav:'#07162B', navBorder:'rgba(186,230,253,.25)', accent:'#F5DEB3', accentBorder:'rgba(186,230,253,.35)', diamond:'#F5DEB3', sp1:'rgba(224,242,254,.30)', sp2:'rgba(253,224,71,.13)', card:'rgba(9,28,54,.9)' },
  { id:'3d-crystal', lv:3, level:2, style:'crystal', dim:'3D', cost:3, img:'assets/gen/any-tree-natural.webp', bg:'#040C09', top:['#040C09',.9,.45], nav:'#061510', navBorder:'rgba(240,206,139,.30)', accent:'#F3D79B', accentBorder:'rgba(240,206,139,.40)', diamond:'#F3D79B', sp1:'rgba(255,240,186,.35)', sp2:'rgba(60,163,122,.17)', card:'rgba(9,32,24,.9)' },
  { id:'3d-aurora', lv:4, level:2, style:'aurora', dim:'3D', cost:3, img:'assets/gen/any-tree-aurora.webp', bg:'#040914', top:['#040914',.9,.45], nav:'#071326', navBorder:'rgba(139,185,225,.30)', accent:'#DEF6FF', accentBorder:'rgba(139,185,225,.40)', diamond:'#91D7FF', sp1:'rgba(222,246,255,.35)', sp2:'rgba(57,126,211,.20)', card:'rgba(10,27,51,.9)' },
  { id:'3d-ruby', lv:5, level:3, style:'ruby', dim:'3D', cost:8, img:'assets/gen/tree-lavender-trim.webp', bg:'#11060D', top:['#11060D',.9,.45], nav:'#1D0B16', navBorder:'rgba(255,148,184,.30)', accent:'#FFDCA9', accentBorder:'rgba(255,148,184,.40)', diamond:'#FF94B8', sp1:'rgba(255,220,169,.34)', sp2:'rgba(177,69,104,.22)', card:'rgba(39,16,30,.9)' },
  { id:'3d-golden', lv:6, level:3, style:'golden', dim:'3D', cost:8, img:'assets/gen/any-tree-gold.webp', bg:'#0D0604', top:['#0D0604',.9,.45], nav:'#1A0D07', navBorder:'rgba(255,196,93,.35)', accent:'#FFE2A0', accentBorder:'rgba(255,196,93,.45)', diamond:'#FFC45D', sp1:'rgba(255,226,160,.38)', sp2:'rgba(203,116,37,.22)', card:'rgba(36,19,10,.9)' },
  { id:'3d-cosmos', lv:7, level:4, style:'cosmos', dim:'3D', cost:15, img:'assets/gen/dmt-tree-ice.webp', bg:'#0B0817', top:['#0B0817',.9,.45], nav:'#161029', navBorder:'rgba(245,127,255,.30)', accent:'#F8DBFF', accentBorder:'rgba(216,180,254,.40)', diamond:'#F8DBFF', sp1:'rgba(248,219,255,.35)', sp2:'rgba(155,96,197,.22)', card:'rgba(31,21,56,.9)' },
  { id:'3d-inverted', lv:8, level:4, style:'inverted', dim:'3D', cost:15, img:'assets/gen/dmt-tree-forest.webp', bg:'#071426', top:['#071426',.9,.45], nav:'#0D1E36', navBorder:'rgba(240,188,134,.30)', accent:'#FFE6B9', accentBorder:'rgba(240,188,134,.40)', diamond:'#FFE6B9', sp1:'rgba(255,230,185,.34)', sp2:'rgba(87,118,174,.22)', card:'rgba(19,41,71,.9)' },
  { id:'3d-puppy', lv:9, level:5, style:'puppy', dim:'3D', cost:20, img:'assets/gen/tree-gold-trim.webp', bg:'#180F1E', top:['#180F1E',.9,.45], nav:'#25172D', navBorder:'rgba(245,190,215,.30)', accent:'#FFDFD6', accentBorder:'rgba(245,190,215,.40)', diamond:'#FFBBC4', sp1:'rgba(255,223,214,.35)', sp2:'rgba(182,93,148,.22)', card:'rgba(49,30,59,.9)' },
  { id:'3d-prism', lv:10, level:5, style:'prism', dim:'3D', cost:20, img:'assets/gen/any-tree-natural.webp', bg:'#040B14', top:['#040B14',.9,.45], nav:'#071622', navBorder:'rgba(131,197,200,.35)', accent:'#C2FCF0', accentBorder:'rgba(118,219,251,.45)', diamond:'#C2FCF0', sp1:'rgba(194,252,240,.36)', sp2:'rgba(197,162,255,.22)', card:'rgba(11,34,48,.9)' },
];
const LEVELS = [
  { lv:1, need:0 },
  { lv:2, need:3 },
  { lv:3, need:8 },
  { lv:4, need:15 },
  { lv:5, need:20 },
];
const levelOf = id => LEVELS.find(l => l.lv === ((TIERS.find(x => x.id === id) || {}).level || 1)) || LEVELS[0];
const SOCIAL = [
  { k:'telegram', label:'Telegram', bg:'#229ED9', icon:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M21.7 3.4 18.3 20c-.2 1-1 1.2-1.8.6l-5.2-3.9-2.6 2.5c-.3.3-.5.5-1 .5l.4-5.3L18 5.8c.4-.4-.1-.5-.6-.2l-12 7.6-5.1-1.6c-.9-.3-.9-.9.2-1.3L20.2 2c.9-.4 1.7.2 1.5 1.4Z"/></svg>' },
  { k:'whatsapp', label:'WhatsApp', bg:'#25D366', icon:'<svg viewBox="0 0 24 24" class="h-5 w-5 fill-current"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2z"/><path fill="#168845" d="M7.1 6.6c.4-.5 1.7-.6 2 0l1.2 2.7c.2.5-.4 1.1-1 1.8.8 1.6 2.1 2.9 3.9 3.6l1.4-1.4c.3-.3.7-.2 1 0l2.3 1.1c.5.3.4 1 .1 1.7-.5 1.2-1.9 1.9-3.3 1.6-3.7-.8-7.4-4.3-8.5-7.8-.3-1.2 0-2.3.9-3.3z"/></svg>' },
  { k:'x', label:'X', bg:'#111111', icon:'<svg viewBox="0 0 24 24" class="h-4 w-4 fill-current"><path d="M18.2 2.25h3.3l-7.2 8.26 8.5 11.24h-6.6l-5.2-6.82-5.9 6.82H1.8l7.7-8.9L1.4 2.25h6.8l4.7 6.2 5.3-6.2z"/></svg>' },
  { k:'facebook', label:'Facebook', bg:'#1877F2', icon:'<svg viewBox="0 0 24 24" class="h-5 w-5 fill-current"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.3-.04-1.3-.13-2.45-.13-2.42 0-4.08 1.48-4.08 4.2v2.23H7.5V14h2.67v8h3.33z"/></svg>' },
  { k:'threads', label:'Threads', bg:'#000000', icon:'<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current" stroke-width="2"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm0 0c0 2.5 1.5 4 3.5 4 2 0 3.5-1.6 3.5-4.5C23 6.5 19.5 3 12 3S1 6.5 1 12s4.5 9 11 9c2.6 0 4.6-.8 6-2"/></svg>' },
];
const ROTATE_MIN_LEVEL = 1;   /* 所有等级都可 360° 旋转 */
const LOOKS = {
  topper: { opts:[
    { id:'star', asset:'orn-star' },
    { id:'flake', asset:'orn-snowflake' },
    { id:'bell', asset:'orn-bell' },
    { id:'angel', asset:'orn-angel' },
    { id:'reindeer', asset:'orn-reindeer' },
    { id:'wreath', asset:'orn-wreath' },
    { id:'bauble', asset:'orn-bauble' },
    { id:'candy', asset:'orn-candy' },
    { id:'gingerbread', asset:'orn-gingerbread' },
    { id:'mitten', asset:'orn-mitten' },
    { id:'sock', asset:'orn-sock' },
    { id:'gift', asset:'orn-gift' } ] },
  lights: { opts:[
    { id:'auto' },
    { id:'warm', color:'#ffd98a' },
    { id:'gold', color:'#ffc94a' },
    { id:'ice', color:'#bfe9ff' },
    { id:'mint', color:'#8ef0c8' },
    { id:'pink', color:'#ff9ec4' },
    { id:'violet', color:'#b79bff' },
    { id:'red', color:'#ff6b6b' },
    { id:'candy', candy:true },
    { id:'off', off:true } ] },
  gifts: { opts:[
    { id:'auto' },
    { id:'ice', paper:['#e4eefc','#9db9e6','#5b86bd','#cfe0f7'], ribbon:'#f0bc86' },
    { id:'red', paper:['#f7d9d9','#d9534f','#b23a3a','#f3e2c9'], ribbon:'#f6d98a' },
    { id:'mint', paper:['#e6fff6','#8fe0c0','#4fae93','#d9f7ec'], ribbon:'#ffffff' },
    { id:'pink', paper:['#fff0f6','#f3a9c8','#c9729a','#ffe2ec'], ribbon:'#ffffff' },
    { id:'gold', paper:['#fff6dc','#e8c15a','#b98a2a','#f6e6b8'], ribbon:'#fff8e6' },
    { id:'violet', paper:['#f3e9ff','#c79df0','#8f6ad6','#e2d0ff'], ribbon:'#fff1d6' },
    { id:'silver', paper:['#ffffff','#dfe6ee','#b8c4d0','#f4f7fa'], ribbon:'#d9534f' },
    { id:'kraft', paper:['#e9cfa8','#c99a62','#a8763f','#f1dfc2'], ribbon:'#d9534f' },
    { id:'midnight', paper:['#2b3a67','#1f2a4d','#3c4f86','#26335c'], ribbon:'#f2c35a' } ] },
  ribbon: { opts:[
    { id:'none', none:true },
    { id:'gold', color:'#f2c35a' },
    { id:'red', color:'#e5484d' },
    { id:'silver', color:'#e8eef7' },
    { id:'ice', color:'#8fd3ff' },
    { id:'pink', color:'#ff9ec4' },
    { id:'mint', color:'#7fe3c0' },
    { id:'violet', color:'#b79bff' } ] },
  scene: { opts:[
    { id:'auto' },
    { id:'night', bg:'#061325', top:['#051020',.9,.45], nav:'#07162B', navBorder:'rgba(186,230,253,.16)', accent:'#9fd8f0', sp1:'#2a4a7a', sp2:'#0a1a33', card:'rgba(255,255,255,.06)', diamond:'#9fd8f0' },
    { id:'glade', bg:'#05150E', top:['#04120C',.9,.45], nav:'#061810', navBorder:'rgba(230,199,139,.18)', accent:'#f0ce8b', sp1:'#1f6b52', sp2:'#0a2a1e', card:'rgba(255,255,255,.06)', diamond:'#f0ce8b' },
    { id:'dusk', bg:'#1a0f0a', top:['#120a06',.9,.45], nav:'#24140c', navBorder:'rgba(240,196,138,.18)', accent:'#f0c48a', sp1:'#7a4a22', sp2:'#2a160a', card:'rgba(255,255,255,.06)', diamond:'#f0c48a' },
    { id:'rose', bg:'#1a0b14', top:['#12070e',.9,.45], nav:'#24101c', navBorder:'rgba(255,158,196,.18)', accent:'#ff9ec4', sp1:'#7a2a4a', sp2:'#2a0a18', card:'rgba(255,255,255,.06)', diamond:'#ff9ec4' },
    { id:'violet', bg:'#120a24', top:['#0b0617',.9,.45], nav:'#1a1030', navBorder:'rgba(201,166,245,.18)', accent:'#c9a6f5', sp1:'#4a2a7a', sp2:'#1a0a33', card:'rgba(255,255,255,.06)', diamond:'#c9a6f5' },
    { id:'aurora', bg:'#031a1c', top:['#021314',.9,.45], nav:'#062224', navBorder:'rgba(126,231,196,.18)', accent:'#7ee7c4', sp1:'#1f7a6e', sp2:'#062a2a', card:'rgba(255,255,255,.06)', diamond:'#7ee7c4' },
    { id:'ember', bg:'#1c0a06', top:['#140603',.9,.45], nav:'#281008', navBorder:'rgba(255,170,120,.18)', accent:'#ffb38a', sp1:'#8a3418', sp2:'#2a0e06', card:'rgba(255,255,255,.06)', diamond:'#ffb38a' },
    { id:'ocean', bg:'#041226', top:['#030d1c',.9,.45], nav:'#061830', navBorder:'rgba(120,180,255,.18)', accent:'#7fb8ff', sp1:'#1f4a8a', sp2:'#06162e', card:'rgba(255,255,255,.06)', diamond:'#7fb8ff' } ] },
};
// Editorial entries are shown in the global list only. Numeric ranks and accounts come from the API.
const WISH_EXAMPLES = [
  ['Maddie', '3d-aurora', [
    ['Jo', 'I still have the little paper star you folded for me freshman year. It’s on my tree again. Merry Christmas, Mads.'],
    ['Ben', 'Save me a cinnamon roll this time! See you on the 26th.'],
    ['Katie', 'I hope the first Christmas in your new place feels like home.']
  ]],
  ['bookish.bri', '3d-crystal', [
    ['Avery', 'I’m wrapping the book you kept picking up and putting back. Act surprised. ❤️'],
    ['Sam', 'Here’s to another year of sending each other wildly incorrect plot predictions at midnight.'],
    ['Nora', 'Wishing you a long, quiet morning and a really good last chapter.']
  ]],
  ['Ethan', '2d-snowy', [
    ['Leah', 'Dad found our old sled in the garage. Please tell me you’re coming home if it snows.'],
    ['Jules', 'Merry Christmas, E. Thanks for making room at your table for me last year.'],
    ['Coach Ray', 'Proud of you, kid. Get some rest over the break.']
  ]],
  ['Grace L.', '2d-cozy', [
    ['Mia', 'I made your mom’s cookies today. My kitchen smelled like our whole childhood. Miss you.'],
    ['Zoe', 'Hope you get a few days with absolutely nothing on your calendar. Merry Christmas!']
  ]],
  ['noahsketches', '2d-snowy', [
    ['Dev', 'That sketch of Murphy is still my favorite thing on the fridge. Happy holidays from both of us. 🐾'],
    ['Liz', 'I hope there’s a new sketchbook under your tree and plenty of time to fill it.']
  ]],
  ['Chloe', '2d-cozy', [
    ['Emma', 'You picked up every time I called this year. I hope you know you can always call me too.'],
    ['Max', 'Merry Christmas! I put our terrible holiday playlist back together for the drive.']
  ]],
  ['LilyReads', '2d-snowy', [
    ['June', 'May your coffee stay hot and your library holds finally come in, one at a time.'],
    ['Tess', 'Joining your book club was the best part of moving here. See you in January!']
  ]],
  ['Ryan B.', '2d-cozy', [
    ['Finn', 'Hope you make it home in time for the lights this year. I’ll leave the porch light on.'],
    ['Ellie', 'Thank you for teaching me how to change a tire in the rain. Hot chocolate is on me.']
  ]],
  ['Sophie', '2d-snowy', [
    ['Lena', 'I hung the tiny blue mitten on the tree for you. You’re still part of Christmas here, even three time zones away.']
  ]],
  ['jake.outside', '2d-cozy', [
    ['Chris', 'One snowy trail, two thermoses, no alarm clocks. Let’s make it happen over break.']
  ]],
  ['Ava Rose', '2d-snowy', [
    ['Aunt Kay', 'First Christmas with the baby! Take a picture with you in it, too. Love you all.']
  ]],
  ['midnightpages', '2d-cozy', [
    ['Harper', 'We’ve never met in person, but your voice notes on my walk home got me through a tough fall. Merry Christmas.']
  ]],
  ['Owen', '2d-snowy', [
    ['Drew', 'I found the old game console. You still owe me a rematch after Christmas dinner.']
  ]],
  ['Nina K.', '2d-cozy', [
    ['Kayla', 'I know the holidays feel different this year. I’m free on Christmas Eve if you want company, even just for a walk.']
  ]],
  ['coffee.with.cam', '2d-snowy', [
    ['Alex', 'Thanks for always saving me the window seat. Wishing you a slow morning and an extra day off.']
  ]]
];
const ORN = [
  { id:'orn-bauble' }, { id:'orn-bell' },
  { id:'orn-candy' }, { id:'orn-gingerbread' },
  { id:'orn-sock' }, { id:'orn-gift' },
  { id:'orn-star' }, { id:'orn-mitten' },
  { id:'orn-wreath' }, { id:'orn-snowflake' },
  { id:'orn-angel' }, { id:'orn-reindeer' },
];
const DEFAULTS = { name:'miren', code:'', tier:'2d-snowy', points:0, lang:'en', danmaku:true, music:true, tab:'my', visitor:false, wishTab:'received', rankTab:'global', peek:null, pushed:false, friendCode:'', posterView:false, look:{ topper:'star', lights:null, gifts:null, ribbon:'none', scene:null }, lookTab:'tree', viewing:null, meta:true,
  wishes:[
    { id:'w1', from:'Linh', orn:'orn-bell', text:'Merry Christmas! May every wish you made this year come true.', x:36, y:40, t:Date.now()-864e5*3 },
    { id:'w2', from:'Secret Santa', orn:'orn-star', text:'Thank you for helping me move last month. This tree needed you.', x:62, y:33, t:Date.now()-864e5*2 },
    { id:'w3', from:'Carlos', orn:'orn-candy', text:'Open your gifts on Dec 25 — I hid something you will never guess.', x:50, y:52, t:Date.now()-864e5 },
    { id:'w4', from:'Hana', orn:'orn-sock', text:'See you next Christmas, same place.', x:44, y:66, t:Date.now()-36e5*6 },
  ],
  sent:[ { id:'s1', to:'Hana', orn:'orn-gift', text:'圣诞快乐，明年见。', t:Date.now()-864e5 } ],
};
let welfareTree = '';
const localKey = () => welfareTree ? KEY + '.' + welfareTree : KEY;
function load(){ try { const o = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(localKey())||'{}')); delete o.viewing; return o; } catch(e){ return Object.assign({}, DEFAULTS); } }
function save(){
  try {
    const snapshot = DEMO ? {...S, modal:null} : {
      lang:S.lang, danmaku:S.danmaku, meta:S.meta, lookTab:S.lookTab, wishTab:S.wishTab, rankTab:S.rankTab,
      code:S.code, wishes:S.wishes.map(({id,x,y,read,isNew})=>({id,x,y,read,isNew}))
    };
    localStorage.setItem(localKey(),JSON.stringify(snapshot));
  } catch (_) {}
}
let S = load();
S.lang = localization.resolve(Q, navigator.languages);
S.modal = null; S.music = false;
// Local HTML cannot load cross-origin file textures into WebGL.
if (location.protocol === 'file:') S.force2d = true;
if (DEMO) {
if (Q.get('view') === 'visitor') S.visitor = true;
if (Q.get('tab')) S.tab = Q.get('tab');
if (Q.get('modal')) S.modal = { type: Q.get('modal') }; if (Q.get('self') && S.modal) S.modal.self = true;
S.revealAt = Date.UTC(2026,11,25);
S.revealed = Q.get('opened') === '1' || Date.now() >= S.revealAt;
if (Q.get('tier') && TIERS.some(x => x.id === Q.get('tier'))) S.tier = Q.get('tier');
if (Q.get('looktab')) S.lookTab = Q.get('looktab');
if (Q.get('look')) Q.get('look').split(',').forEach(k => { const [slot, id] = k.split(':'); if (slot === 'tree') { if (TIERS.some(x => x.id === id)) S.tier = id; } else if (LOOKS[slot] && LOOKS[slot].opts.some(o => o.id === id)) S.look[slot] = id; });
if (Q.get('points')) S.points = +Q.get('points');
if (Q.has('person')) {
  const sample=WISH_EXAMPLES[Number(Q.get('person'))];
  if (sample) S.viewing={name:sample[0],tier:sample[1],points:sample[2].length,
    wishes:sample[2].map(([from,text],i)=>({id:'v'+i,from,text,orn:ORN[i].id,x:35+i*14,y:32+i*16,t:Date.now()}))};
}
}
if (DEMO && !S.code) { S.code = Array.from({length:8},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join(''); save(); }
const t = (key, values) => localization.text(key, values);
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tier = () => TIERS.find(x=>x.id===S.tier)||TIERS[2];
const unlocked = () => TIERS.filter(x=>x.cost<=S.points).map(x=>x.id);
const ornName = id => { const o = ORN.find(x=>x.id===id)||ORN[0]; return t(o.id); };
// Never copy welfare credentials, language preferences or arbitrary tracking parameters.
const campaign = new Map(Object.entries({
  fb:'fb',facebook:'fb',ig:'ig',ins:'ig',instagram:'ig',discord:'discord',tg:'tg',telegram:'tg',
  wa:'wa',whatsapp:'wa',x:'x',twitter:'x',tt:'tiktok',tiktok:'tiktok',yt:'youtube',youtube:'youtube',threads:'threads'
}));
const sourceTag = (/^\/([a-z]{1,12})$/i.exec(entry)?.[1] || Q.get('src') || Q.get('utm_source') || '').trim().toLowerCase();
const shareUrl = (via=sourceTag) => {
  const url = new URL(PAGE, location.href);
  url.search = new URLSearchParams({src:campaign.get(via) || 'share',view:'visitor',code:S.code});
  return url.href;
};
const fmtCode = c => c.slice(0,4)+'-'+c.slice(4);
function untilChristmas() {
  return (S.revealAt || Date.UTC(2026,11,25)) - (Date.now() + Net.clockOffset);
}
function countdownText() {
  const minutes = Math.ceil(untilChristmas() / 60000);
  if (minutes <= 0) return t('christmasOpen');
  const parts=[['day',Math.floor(minutes/1440)],['hour',Math.floor(minutes/60)%24],['minute',minutes%60]];
  const unitDisplay=S.lang==='en'?'narrow':'short';
  const duration=parts.filter(([,n])=>n>0).slice(0,2).map(([unit,n])=>
    new Intl.NumberFormat(localTag(),{style:'unit',unit,unitDisplay}).format(n)).join(' ');
  return t('countdown',{duration});
}
function updateClock() {
  const label = $('#countdown');
  if (label) label.textContent = countdownText();
  $$('.peek-time').forEach(el=>{ el.outerHTML=peekTiming(); });
  const hint = $('#shareUnlock');
  if (hint && untilChristmas() <= 0) hint.textContent = t('christmasOpen');
}
let toastTimer; function toast(m){ const el=$('#toast'); el.textContent=m; el.classList.add('is-on'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('is-on'),2200); }
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); }
  catch (_) {
    const field = document.createElement('textarea');
    field.value = text; document.body.appendChild(field); field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {} finally { field.remove(); }
    if (!copied) return toast(t('copyFailed'));
  }
  toast(ok);
  return true;
}
const localTag = () => document.documentElement.lang;
function relativeTime(ms) {
  const fmt = new Intl.RelativeTimeFormat(localTag(),{numeric:'auto'});
  if (ms<=0 && ms>-60000) return fmt.format(0,'second');
  const minutes = Math.abs(Math.ceil(ms/60000));
  const [count,unit] = minutes<60 ? [minutes,'minute'] : minutes<1440 ? [Math.floor(minutes/60),'hour'] : [Math.floor(minutes/1440),'day'];
  return fmt.format(Math.sign(ms)*count,unit);
}
const timeAgo = ts => relativeTime(Math.min(0,ts-Date.now()-Net.clockOffset));
function wishCount(n){
  if (S.lang==='en' && n===1) return '1 wish';
  return t('rowWishes',{n:n.toLocaleString(localTag())});
}

/* ================= 图标 ================= */
const ICON = {
  brand: `<svg viewBox="0 0 68 50" class="h-8 w-10 sm:h-10 sm:w-12 shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"><defs><linearGradient id="gR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5A67"/><stop offset="1" stop-color="#C81E32"/></linearGradient><linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0A8"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs><circle cx="8" cy="12" r="2.2" fill="#FDE047"/><path d="M9 21 L10.4 23.6 L13 24.4 L10.4 25.2 L9 27.8 L7.6 25.2 L5 24.4 L7.6 23.6 Z" fill="#FDE047"/><rect x="16" y="24" width="40" height="22" rx="5" fill="url(#gR)" stroke="#FFE4E6" stroke-opacity=".45"/><rect x="16" y="32" width="40" height="4" fill="url(#gG)"/><rect x="33" y="24" width="6" height="22" fill="url(#gG)"/><path d="M36 24 C28 14 22 18 26 24 Z M36 24 C44 14 50 18 46 24 Z" fill="url(#gG)"/><path d="M12 34 Q6 30 2 35 Q7 39 12 34 Z" fill="#38BDF8" opacity=".8"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-current" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1 1 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1 1 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1 1 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  music: on => `<svg viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-current ${on?'animate-pulse':''}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>${on?'':'<path d="M3 3l18 18"/>'}</svg>`,
  globe: `<svg viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-current" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-current" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0L8 8m4-4l4 4M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>`,
  tree: `<svg viewBox="0 0 24 24" class="h-5 w-5 fill-current"><path d="M12 2l4 5h-2.5l3.5 5H14l4 6H6l4-6H7l3.5-5H8l4-5zM11 18h2v3h-2z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>`,
  crown: `<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/></svg>`,
  danmaku: `<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current" stroke-width="1.9"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 9h8M8 12.5h5M9 17l3 3 3-3"/></svg>`,
  dress: `<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current" stroke-width="1.9"><circle cx="12" cy="13" r="7"/><path d="M10 6h4V4h-4v2zM12 10v6M9 13h6"/></svg>`,
};

const level = () => { let l = 1; LEVELS.forEach(x => { if (S.points >= x.need) l = x.lv; }); return l; };
const lookOpt = (slot, id) => (LOOKS[slot] && LOOKS[slot].opts.find(o => o.id === id)) || null;
// A try-on belongs to this open wardrobe only, never to a saved profile.
const trying = () => dressing() ? S.modal.trial : null;
const viewLook = () => trying()?.look || savedLook();
const savedLook = () => S.viewing ? {...LOOK0,...S.viewing.look} : S.look;
const lookEngine = () => {
  const L = viewLook();
  const tp = lookOpt('topper', L.topper) || LOOKS.topper.opts[0];
  let lights, gifts, ribbon;
  if (L.ribbon) { const o = lookOpt('ribbon', L.ribbon); ribbon = o ? (o.none ? null : { color: o.color }) : undefined; }
  if (L.lights) { const o = lookOpt('lights', L.lights); lights = o ? (o.off ? null : (o.candy ? { candy: true } : { color: o.color })) : undefined; }
  if (L.gifts) { const o = lookOpt('gifts', L.gifts); gifts = o ? { paper: o.paper, ribbon: o.ribbon } : undefined; }
  return { topper: tp.asset, lights, gifts, ribbon };
};
const sceneTh = () => { const th = TIERS.find(x => x.id === viewTree().tier) || tier(), sc = viewLook().scene && lookOpt('scene', viewLook().scene); return sc ? Object.assign({}, th, { bg: sc.bg, top: sc.top, nav: sc.nav, navBorder: sc.navBorder, accent: sc.accent, sp1: sc.sp1, sp2: sc.sp2, card: sc.card, diamond: sc.diamond }) : th; };
const viewTree = () => S.viewing ? S.viewing : { name: S.name, tier: trying()?.tier || S.tier, wishes: S.wishes, points: S.points };
const canRotate = () => levelOf(viewTree().tier).lv >= ROTATE_MIN_LEVEL;

/* ================= 服务端同步（可选）：线上走 /api；无后端时回退 localStorage ================= */
const API_ON = location.protocol === 'http:' || location.protocol === 'https:';
const Net = { on: false, sig: '', ranks: {}, rankRequest:0, rankError:false, clockOffset:0, revealTimer:null };
const LOOK0 = { topper:'star', lights:null, gifts:null, ribbon:'none', scene:null };
const apiReq = (p, body) => fetch('/api/' + PRODUCT + p, { method: body ? 'POST' : 'GET', credentials: 'same-origin', headers: { ...(body && {'Content-Type':'application/json'}), ...(welfareTree && {'X-Christmas-Tree':welfareTree}) }, body: body ? JSON.stringify(body) : undefined })
  .then(r => r.text().then(t => { let j; try { j = JSON.parse(t); } catch (e) { throw new Error('bad_json'); } if (!r.ok) throw new Error(j.error || ('http_' + r.status)); return j; }));
const newIdem = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
function stateSignature(st){
  return JSON.stringify([st.code, st.profileSet, st.name, st.tier, st.look, st.stars, st.wishes[0]?.id, st.wishes.length,
    st.sent?.[0]?.id, st.sent?.length, st.friendCode, st.peek, st.revealed, st.wishes.filter(w=>w.readable).map(w=>w.id)]);
}
function applyServer(st){
  if (!st) return;
  if (S.code !== st.code) S.wishes = [];
  Net.linkedProduct = st.linkedProduct; Net.loginProducts = st.loginProducts;
  S.code = st.code; S.points = st.stars; S.friendCode = st.friendCode || '';
  S.peek = st.peek; S.revealed = !!st.revealed; S.revealAt = st.revealAt;
  Net.clockOffset = st.serverTime - Date.now();
  clearTimeout(Net.revealTimer);
  if (!st.revealed && st.revealAt > st.serverTime) {
    Net.revealTimer = setTimeout(netPoll, Math.min(Math.min(st.revealAt, st.peek?.resetAt || Infinity) - st.serverTime + 100, 2147483647));
  }
  S.profileSet = !!st.profileSet; S.name = st.name; S.tier = st.tier;
  S.look = Object.assign({}, LOOK0, st.look || {});
  if (st.sent) S.sent = st.sent;
  const previous = new Map(S.wishes.map(w=>[w.id,w]));
  const merged = (st.wishes || []).map(w => {
    const old = previous.get(w.id);
    return {...w, text:w.text || '', x:old?.x ?? 30+Math.random()*40, y:old?.y ?? 34+Math.random()*34,
      read:!!old?.read, isNew:old?.isNew};
  });
  S.wishes = merged.sort((a,b) => b.t-a.t || b.id.localeCompare(a.id, 'en', {numeric:true}));
  if (S.modal?.type === 'wish' && !sentMailbox()) {
    const visible = S.wishes.find(w => w.id === S.modal.id);
    if (visible && canReadLetter(visible)) visible.read = true;
  }
  Net.sig = stateSignature(st);
  save();
}
async function saveLook(slot, id) {
  if (Net.savingLook) return;
  const selected = slot === 'tree' ? TIERS.find(x => x.id === id) : lookOpt(slot, id);
  if (!selected) return;
  const cost = slot === 'tree' ? selected.cost : LEVELS[(selected.lv || 1) - 1].need;
  if (!dressing()) return;
  if (slot === 'tree') {
    if (cost > S.points) {
      S.modal.trial = {tier:id, look:{...viewLook()}};
      render(); return;
    }
    delete S.modal.trial;
    if (S.tier === id) { render(); return; }
  } else if (trying()) {
    trying().look[slot] = id === 'auto' ? null : id;
    render(); return;
  }
  const profile = {tier: S.tier, look: {...S.look}};
  if (slot === 'tree') profile.tier = id;
  else profile.look[slot] = id === 'auto' ? null : id;
  Net.savingLook = true;
  try {
    if (DEMO) Object.assign(S, profile);
    else applyServer((await apiReq('/profile', profile)).state);
    save(); if (!S.modal || dressing()) render();
  } catch (_) { toast(t('netErr')); }
  finally { Net.savingLook = false; }
}

async function submitWish(button) {
  const modal = S.modal;
  if (modal.sending || button.disabled) return;
  const tree = S.viewing, code = tree ? tree.code : S.code;
  const text = $('#wishText').value.trim();
  const from = modal.self ? S.name : pick.anon ? 'Secret Santa' : $('#wishFrom').value.trim();
  if (!text) return toast(t('yourWishPh'));
  if (!from) return toast(t('yourName'));
  const body = {code, text, from, orn: pick.orn, anon: !modal.self && pick.anon};
  const signature = JSON.stringify(body);
  if (signature !== modal.signature) { modal.signature = signature; modal.idem = newIdem(); }
  modal.sending = true; button.disabled = true;
  try {
    let wish, first;
    if (DEMO) {
      wish = {id: newIdem(), from, text, orn: body.orn, t: Date.now(), mine: !!modal.self};
      const list = tree ? tree.wishes : S.wishes;
      first = !!tree && !tree.demoGifted;
      list.push({...wish, x: 50, y: 50});
      if (first) { tree.demoGifted = true; tree.points++; }
      S.sent.unshift({...wish, to: tree ? tree.name : S.name});
    } else {
      const result = await apiReq('/wishes', {...body, idem: modal.idem, visitId:Net.visitId});
      ({wish, first} = result);
      applyServer(result.state);
      if (tree) {
        tree.points = result.ownerStars;
        if (!tree.wishes.some(w => w.id === wish.id)) tree.wishes.unshift({...wish, text:'', x:50, y:50});
      }
    }
    if (S.modal !== modal) return;
    S.modal = {type:'wishOk', self: !!modal.self, recipient: tree ? tree.name : S.name, first, text: wish.text, from: wish.from};
    save(); render();
  } catch (_) { toast(t('netErr')); }
  finally { modal.sending = false; button.disabled = false; }
}


async function refreshRanking() {
  if (!Net.on || S.tab !== 'ranking') return;
  const scope = S.rankTab === 'circle' ? 'circle' : 'global';
  const request = ++Net.rankRequest;
  const current = () => request === Net.rankRequest && S.tab === 'ranking' && S.rankTab === scope;
  try {
    const {rows} = await apiReq('/ranking?limit=20&scope=' + scope);
    if (current()) { Net.ranks[scope] = rows; Net.rankError = false; if (!S.modal) render(); }
  } catch (_) { if (current()) { Net.rankError = true; if (!S.modal) render(); } }
}
function rememberEntry(url){
  if (welfareTree) url.searchParams.set('welfare','1');
  else url.searchParams.delete('welfare');
  history.replaceState(welfareTree ? {welfareTree} : null, '', url);
}
function leaveInvite(){
  S.viewing = null; S.visitor = false; S.tab = 'my';
  const url = new URL(location.href);
  for (const param of ['code','inv','view','recover','modal']) url.searchParams.delete(param);
  rememberEntry(url);
}
async function visitTree(code){
  try {
    const {tree} = await apiReq('/tree/' + encodeURIComponent(code));
    leaveInvite();
    S.viewing = tree.mine ? null : treeFromServer(tree);
    S.modal = null;
    render();
  } catch (error) { toast(t(error.message === 'tree_not_found' ? 'missingTree' : 'netErr')); }
}
async function recoverTree(){
  const code = $('#findCode').value.trim();
  const recoveryKey = $('#findKey').value.trim();
  if (!Net.on) return toast(t('netErr'));
  if (!code || !recoveryKey) return toast(t('invalidKey'));
  try {
    const r = await apiReq('/recover', { code, recoveryKey });
    welfareTree = r.welfareTree || '';
    leaveInvite(); S.modal = null; applyServer(r.state); render(); toast(t('treeRecovered'));
  } catch (e) { toast(t(e.message === 'recovery_denied' ? 'invalidKey' : 'netErr')); }
}
async function showRecoveryKey(button){
  if (!Net.on) return toast(t('netErr'));
  try {
    const result = await apiReq('/recovery-key', {});
    if (!button.isConnected) return;
    const field = $('#ownerKey');
    field.value = result.recoveryKey; field.hidden = false; button.hidden = true; field.select();
  } catch (_) { toast(t('netErr')); }
}
async function saveCreatedTree(button){
  if (button.disabled) return;
  const name = $('#newName').value.trim();
  if (!name) { $('#newName').focus(); return; }
  button.disabled = true;
  try {
    if (Net.on) {
      const result = await apiReq('/profile', { name, tier:pick.tier, look:S.look, visitId:Net.visitId });
      applyServer(result.state);
    } else if (Q.get('offline') === '1' || location.protocol === 'file:') {
      S.name = name; S.tier = pick.tier; S.profileSet = true;
    } else { throw new Error('offline'); }
    leaveInvite(); S.modal = {type:'share'}; S.posterView = false; save(); render();
  } catch (e) {
    button.disabled = false;
    toast(e.message === 'tier_locked' ? t('lockedNeed',{pts:TIERS.find(item=>item.id===pick.tier).cost}) : t('netErr'));
  }
}
const treeFromServer = t => ({ name: t.name, friendCode:t.friendCode || '', code: t.code, tier: t.tier, look: t.look || null, points: t.stars, wishes: (t.wishes || []).map(w => ({ id: w.id, from: w.from, orn: w.orn, text: '', x: 30 + Math.random() * 40, y: 34 + Math.random() * 34, t: w.t, read: false })) });

function loginControls(settings) {
  if (DEMO || !Net.on || welfareTree) return '';
  if (Net.linkedProduct) {
    if (!settings) return '';
    return `<p class="x-lab">${t('linkedTo')} ${BRAND.name}</p>
      <button type="button" class="x-btn x-btn--sm x-btn--ghost" data-login-leave>${t('signOut')}</button>`;
  }
  return (Net.loginProducts || []).filter(p=>p===PRODUCT).map(p=>`<button type="button" class="x-btn x-btn--sm x-btn--ghost mt-2" data-login-product="${p}">${t('saveWith',{brand:BRAND.name})}</button>`).join('');
}
function returnFromLogin(path) {
  history.replaceState(null,'',path);
  location.reload();
}
function loginReturnPath() {
  const url=new URL(location.href);
  for (const key of ['join','offline','recover','modal']) url.searchParams.delete(key);
  return url.pathname+url.search;
}
function loginPage(title, text, actions) {
  $('#root').innerHTML=`<main class="login-screen"><section class="x-sheet"><h1>${esc(title)}</h1><p class="sub">${esc(text)}</p>${actions}</section></main>`;
}
function loginBack(message) {
  loginPage(t('signIn'),message,`<button class="x-btn" id="loginBack">${t('backToActivity')}</button>`);
  $('#loginBack').onclick=()=>returnFromLogin(loginReturnPath());
}
async function startLogin(product,button) {
  if (button) button.disabled=true;
  try {
    const result=await apiReq('/login/start',{product,entry:button?'site':'join',returnTo:loginReturnPath()});
    if (!button) history.replaceState(null,'',loginReturnPath());
    location.assign(result.url);
  } catch(e) {
    if (!button && e.message === 'login_unavailable') { returnFromLogin(loginReturnPath()); return; }
    const message=e.message==='login_unavailable' ? t('signInUnavailable') : t('netErr');
    if (button) { button.disabled=false; toast(message); } else loginBack(message);
  }
}
async function finishLogin(params,choice) {
  try {
    const result=await apiReq('/login/finish',{state:params.get('xmas_state'),ticket:params.get('xmas_ticket'),choice});
    if (result.status !== 'choose') { returnFromLogin(result.returnTo); return; }
    loginPage(t('chooseTree'),
      t('twoTrees'),
      `<button class="x-btn" data-login-choice="account">${t('useAccountTree')} · ${esc(result.accountName)}</button>
       <button class="x-btn x-btn--ghost mt-2" data-login-choice="guest">${t('keepGuest')} · ${esc(result.guestName)}</button>
       <button class="x-btn x-btn--sm x-btn--ghost mt-2" id="guestBackup">${t('showGuest')}</button>
       <p class="sub mt-2" id="guestDetails" hidden></p>`);
    $('#guestBackup').onclick=async()=>{
      try {
        const key=await apiReq('/recovery-key',{});
        const details=$('#guestDetails'); if(!details)return;
        details.textContent=t('treeCode')+' '+result.guestCode+' · '+t('recoveryKey')+' '+key.recoveryKey;
        details.hidden=false;
      } catch (_) { toast(t('netErr')); }
    };
    $$('[data-login-choice]').forEach(button=>button.onclick=()=>{
      $$('[data-login-choice]').forEach(b=>b.disabled=true);finishLogin(params,button.dataset.loginChoice);
    });
  } catch(e) {
    if(e.message==='login_expired')loginBack(t('signInExpired'));
    else {
      loginPage(t('signInInterrupted'),t('netErr'),`<button class="x-btn" id="loginRetry">${t('retry')}</button><button class="x-btn x-btn--ghost mt-2" id="loginBack">${t('backToActivity')}</button>`);
      $('#loginBack').onclick=()=>returnFromLogin(loginReturnPath());
    }
    const retry=$('#loginRetry'); if(retry)retry.onclick=()=>finishLogin(params,choice);
  }
}

async function apiBoot(){
  if (!DEMO) {
    const auth = new URLSearchParams(location.hash.slice(1));
    if (auth.has('xmas_ticket') || auth.has('xmas_state')) { await finishLogin(auth); return; }
    if (auth.has('xmas_cancel')) { returnFromLogin(loginReturnPath()); return; }

  }
  if (!API_ON || Q.get('offline') === '1') { render(); return; }
  try {
    let inv = Q.get('code') || Q.get('inv') || '';
    const publicVisit = inv || Q.get('view') === 'visitor';
    const url = new URL(location.href);
    if (!publicVisit && Q.has('cid') && (!Q.has('join') || Q.get('join') === PRODUCT)) {
      if (Q.getAll('cid').length !== 1) throw new Error('invalid_cid');
      const body = {cid:Q.get('cid')};
      let entry = await apiReq('/welfare-entry', body);
      if (entry.prepare) entry = await apiReq('/welfare-entry', body);
      if (!entry.code) throw new Error('cookies_required');
      if (entry.owner) welfareTree = entry.code;
      else inv = entry.code;
    } else if (!publicVisit && !Q.has('cid') && Q.get('welfare') === '1') {
      welfareTree = history.state?.welfareTree || '';
    }
    if (url.searchParams.has('country')) {
      url.searchParams.delete('country'); url.searchParams.set('lang', S.lang);
    }
    url.searchParams.delete('cid');
    url.searchParams.delete('join');
    if (inv && !publicVisit) {
      url.searchParams.set('view','visitor');
      url.searchParams.set('code',inv);
    }
    rememberEntry(url);
    let j;
    const session = publicVisit && inv ? {inv} : {};
    session.lang = S.lang;
    if (!welfareTree && (!publicVisit || inv)) session.src = campaign.get(sourceTag) || '';
    if (!publicVisit && !inv && (welfareTree || Q.get('join') === PRODUCT)) session.country = Q.get('country');
    try { j = await apiReq('/session', session); }
    catch (error) {
      if (!welfareTree || error.message !== 'welfare_owner_required') throw error;
      url.searchParams.set('view','visitor');
      url.searchParams.set('code',welfareTree);
      location.replace(url);
      return;
    }
    if (welfareTree) {
      const saved = load();
      S.code = saved.code; S.wishes = saved.wishes;
    }
    Net.visitId = j.visitId;
    Net.on = true; applyServer(j.state);
    S.modal = null; S.tab = ['wishes','ranking'].includes(Q.get('tab')) ? Q.get('tab') : 'my';
    S.visitor = Q.get('view') === 'visitor' && !Q.get('code');
    const code = inv;
    if (code) {
      try {
        const {tree} = await apiReq('/tree/' + encodeURIComponent(code));
        S.visitor = false;
        if (!tree.mine) { S.viewing = {...treeFromServer(tree), fromLink:true, fromWelfare:!publicVisit}; S.tab = 'my'; }
      } catch (error) {
        if (error.message !== 'tree_not_found') throw error;
        $('#root').innerHTML = `<div class="x-card"><p>${t('missingTree')}</p><button class="x-btn" id="backToTree">${t('navMy')}</button></div>`;
        $('#backToTree').onclick = () => { leaveInvite(); render(); };
        return;
      }
    }
    if (S.tab === 'ranking') refreshRanking();
  } catch (e) {
    Net.on = false;
    if (e.message === 'invalid_cid' || e.message === 'cookies_required') {
      const message = e.message === 'invalid_cid' ? t('invalidCid') : t('cookiesRequired');
      $('#root').innerHTML = `<div class="x-card"><p>${message}</p><a class="x-btn" href="${PAGE}?lang=${S.lang}">${t('continueGuest')}</a></div>`;
      return;
    }
    $('#root').innerHTML = `<div class="x-card"><p>${t('netErr')}</p><button class="x-btn" id="retryConnection">${t('retry')}</button></div>`;
    $('#retryConnection').onclick = apiBoot;
    return;
  }
  if (Q.get('recover')) S.modal = {type:'recover'};
  render();
}
function netPoll(){
  if (document.visibilityState === 'visible') updateClock();
  if (!giftActive() && (S.modal?.type==='gift' || $('[data-act="gift"]'))) {
    if (S.modal?.type==='gift') S.modal=S.modal.previous;
    render();
  }
  const boundary = !S.revealed && (untilChristmas() <= 0 || (S.peek && utcDay() !== S.peek.day));
  const canSync = () => !S.modal || S.modal.type==='wish' || (boundary && S.modal.type==='share');
  if (DEMO && boundary) {
    S.revealed = untilChristmas() <= 0;
    S.peek = null; render();
  }
  if (!Net.on || Net.savingLook || document.visibilityState !== 'visible' || !canSync() || S.viewing) return;
  const before = Net.sig;
  apiReq('/me').then(r => {
    if (!Net.on || Net.savingLook || before !== Net.sig || !canSync() || S.viewing) return;
    if (stateSignature(r.state) !== Net.sig) { applyServer(r.state); render(); }
  }).catch(() => {});
}

const pick = { tier: '2d-snowy', orn: 'orn-bauble', anon: false };

/* ================= 分享与提前拆信 ================= */
const utcDay = () => Math.floor((Date.now() + Net.clockOffset) / 86400000);
function peekStatus(){
  if (S.revealed) return 'open';
  return S.peek?.day === utcDay() ? S.peek.status : 'locked';
}
function peekMessage(){
  const key = {locked:'unlockByShare', ready:'unlockedToast', used:'peekUsed', open:'christmasOpen'}[peekStatus()];
  return t(key);
}
function peekTiming(){
  if (!S.peek || S.revealed) return '';
  const date = new Date(S.revealAt).toLocaleDateString(localTag(),{month:'long',day:'numeric',timeZone:'UTC'});
  const wait = S.peek.resetAt - Date.now() - Net.clockOffset;
  const next = peekStatus()==='used' && S.peek.resetAt<S.revealAt && wait>0
    ? `<div>${t('nextPeek')} · ${relativeTime(wait)}</div>` : '';
  return `<div class="peek-time">${next}${t('openDate')} · <bdi>${date}</bdi></div>`;
}
function peekAction(letter){
  if (peekStatus() === 'locked') return `<button class="x-btn peek-action mt-2" data-act="share">${ICON.upload}<span>${t('unlockCta')}</span></button>`;
  if (letter && peekStatus() === 'ready') return `<button class="x-btn peek-action mt-2" data-act="peek">💌 ${t('peekThis')}</button>`;
  return '';
}
// External apps do not report delivery. Offer confirmation only after an actual
// handoff (outbound link, successful copy or poster download), never on open.
function offerShareConfirmation(){
  if (S.modal?.type !== 'share' || peekStatus() !== 'locked') return;
  S.modal.handoffDay = utcDay();
  const button = $('[data-act="confirmShare"]');
  if (button) { button.hidden = false; button.scrollIntoView({block:'nearest'}); }
}
function shareHint(){
  return `<div class="peek-hint" aria-live="polite">
    <div id="shareUnlock">${peekMessage()}</div>
    ${peekTiming()}
    <button class="x-btn peek-action mt-2" data-act="confirmShare" ${S.modal.handoffDay===utcDay()&&peekStatus()==='locked'?'':'hidden'}>${t('confirmShare')}</button>
  </div>`;
}
async function dailyAction(action,extra,day){
  if (Net.dailyBusy || S.visitor || S.viewing || !S.modal) return;
  const modal = S.modal, code = S.code;
  Net.dailyBusy = true;
  try {
    if (Net.on) {
      const {state} = await apiReq('/'+action, {code, day, ...extra});
      if (code !== S.code) return;
      applyServer(state);
    } else if (DEMO && day === utcDay()) {
      if (action === 'share' && peekStatus()==='locked') S.peek={day,resetAt:(day+1)*86400000,status:'ready'};
      if (action === 'peek' && peekStatus()==='ready') {
        const w = S.wishes.find(w=>w.id===extra.id);
        if (w && !canReadLetter(w)) { w.readable=true; S.peek.status='used'; }
      }
      save();
    } else return;
    if (action === 'share' && S.modal === modal) {
      S.posterView = false;
      if (modal.letterId) S.modal={type:'wish',id:modal.letterId};
      else if (S.wishes.some(w=>!w.mine && !w.readable)) {
        S.tab='wishes'; S.wishTab='received'; S.modal=null;
      }
    }
    render();
    if (action === 'share') toast(peekMessage());
  } catch (err) {
    if (err.message==='tree_changed') return location.reload();
    if (['day_changed','peek_unavailable','letter_not_found'].includes(err.message)) {
      try {
        const {state}=await apiReq('/me');
        if (state.code !== code) return location.reload();
        applyServer(state); render(); toast(peekMessage()); return;
      } catch (_) {}
    }
    toast(t('netErr'));
  } finally { Net.dailyBusy=false; }
}
async function shareCopy(text, label){
  if (await copy(text,label)) offerShareConfirmation();
}

function treeTitle(name, owner){
  return name === 'My Tree' ? t(owner ? 'myChristmasTree' : 'defaultTree') : t('ownersTree',{name});
}
function shareTitle(){
  return S.name === 'My Tree' ? t('myChristmasTree') : t('shareOwnersTreeTitle',{name:S.name});
}
function shareMsg(){
  const intro = S.name === 'My Tree' ? t('sharePageDesc') : t('shareInviteText',{name:S.name});
  return intro + ' 🎄';
}
function socialUrl(k, url, msg){
  const e = encodeURIComponent, full = msg + ' ' + url;
  if (k === 'telegram') return 'https://t.me/share/url?url=' + e(url) + '&text=' + e(msg);
  if (k === 'whatsapp') return 'https://api.whatsapp.com/send?text=' + e(full);
  if (k === 'x') return 'https://twitter.com/intent/tweet?text=' + e(msg) + '&url=' + e(url);
  if (k === 'facebook') return 'https://www.facebook.com/sharer/sharer.php?u=' + e(url) + '&quote=' + e(msg);
  return 'https://www.threads.net/intent/post?text=' + e(full);
}
function savePoster(){
  const canvas = $('#poster');
  if (!canvas) return;
  const a = document.createElement('a');
  a.download = 'christmas-tree-' + S.code + '.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
  offerShareConfirmation();
}
async function nativeShare(withPoster){
  const url = shareUrl(), msg = shareMsg(), code=S.code, modal=S.modal;
  try {
    if (navigator.share) {
      const data = { title: shareTitle(), text:msg, url };
      if (withPoster) {
        const canvas = $('#poster');
        if (!canvas) return;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!blob || !canvas.isConnected) return;
        data.files = [new File([blob], 'christmas-tree.png', {type:'image/png'})];
        if (!navigator.canShare?.(data)) return savePoster();
      }
      await navigator.share(data);
      if (code===S.code && modal===S.modal && peekStatus()==='locked') return dailyAction('share',{method:'native'},utcDay());
      return;
    }
  } catch (e) { if (e?.name === 'AbortError') return; }
  if (withPoster) return savePoster();
  shareCopy(msg + ' ' + url, t('copiedText'));
}

// Pre-rendered from each 3D style. Cards and posters can be displayed before WebGL loads.
const treePreview = th => 'assets/gen/preview-' + th.style + '.webp?v=bare1';
const topperUrl = () => 'assets/gen/' + lookEngine().topper + '.webp';
// Same projection as the 360 × 400 tree bases (zoom 1.1).
function treeImage(th, still=false, alt=''){
  return `<img class="${still?'tree-still':'tree-base'}" src="${treePreview(th)}" alt="${esc(alt)}"><svg class="tree-cap" aria-hidden="true" viewBox="0 0 360 400"><image href="${topperUrl()}" x="154" y="26" width="52" height="52"/></svg>`;
}
const dressing = () => S.modal?.type === 'dress' || S.modal?.type === 'customize';

/* ================= 真 3D 树（three.js，懒加载；WebGL 不可用自动回退 2D 图） ================= */
let treeStill;
let T3 = null, t3Canvas = null, t3Style = '', t3OrnKey = '', t3Angle = 0, t3Loading = null, tagEls = {}, t3Look = '';
function load3D(){
  if (t3Loading) return t3Loading;
  t3Loading = new Promise((res, rej) => {
    const add = (src, cb) => { const el = document.createElement('script'); el.src = src; el.onload = cb; el.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(el); };
    add('assets/vendor/three.min.js', () => add('assets/tree3d.js?v=f6f1799d8a', res));
  });
  return t3Loading;
}
function place(list){
  if (treeStill) { treeStill.hidden = true; treeStill = null; }
  for (const p of list) {
    const el = tagEls[p.id]; if (!el) continue;
    el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${p.s.toFixed(2)})`;
    el.style.opacity = p.visible ? 1 : 0; el.classList.toggle('is-front', p.visible);
  }
}
function sync3D(){
  const v = viewTree(), th = TIERS.find(x => x.id === v.tier) || tier(), slot = $('#tree3dSlot');
  const want = th.dim === '3D' && S.tab === 'my' && !S.force2d;
  if (!want || !slot) { if (T3) { t3Angle = T3.getAngle(); T3.dispose(); T3 = null; t3Canvas = null; t3Style = ''; t3OrnKey = ''; t3Look = ''; } return; }
  if (!window.Tree3D) { load3D().then(sync3D).catch(() => { S.force2d = true; render(); }); return; }
  const style = th.style || 'crystal', lookKey = JSON.stringify(viewLook()), rot = canRotate(), orn = v.wishes.map(w => ({ id: w.id, orn: w.orn })), ornKey = JSON.stringify(orn);
  if (!T3) {
    t3Canvas = document.createElement('canvas'); t3Canvas.id = 'tree3d'; t3Canvas.className = 'absolute inset-0 h-full w-full';
    t3Canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      if (event.currentTarget === t3Canvas) { S.force2d = true; render(); }
    }, {once:true});
    T3 = window.Tree3D.create({ canvas: t3Canvas, style, look: lookEngine(), angle: Q.get('angle') ? +Q.get('angle') : t3Angle, autoRotate: rot && !Q.get('angle'), draggable: rot, ornaments: orn, economy: innerWidth < 520, maxPixelRatio: innerWidth < 520 ? 2.5 : 2, onFrame: place });
    if (!T3) { t3Canvas = null; S.force2d = true; render(); return; }
    t3Style = style; t3OrnKey = ornKey; t3Look = lookKey;
  }
  slot.appendChild(t3Canvas);
  treeStill = slot.parentElement.querySelector('.tree-still');
  if (t3Style !== style) { T3.setStyle(style); t3Style = style; }
  if (t3Look !== lookKey) { T3.setLook(lookEngine()); t3Look = lookKey; }
  if (t3OrnKey !== ornKey) { T3.setOrnaments(orn); t3OrnKey = ornKey; }
  T3.setRotate({ auto: rot && !Q.get('angle'), drag: rot });
  T3.resize();
}

/* ================= 渲染 ================= */
let stopSnow;
function render(){
  if (stopSnow) { stopSnow(); stopSnow = null; }
  const th = sceneTh(); const owner = !S.visitor && !S.viewing;
  const root = $('#root');
  const mailbox = root.querySelector('[data-mailbox]');
  const mailScroll = mailbox?.dataset.mailbox === S.wishTab ? mailbox.scrollTop : 0;
  const previousStudio = root.querySelector('.wardrobe');
  if (dressing()) {
    const sameTab = previousStudio?.dataset.wardSlot === (S.lookTab || 'tree');
    const scrollTop = sameTab ? previousStudio.querySelector('.ward-list').scrollTop : 0;
    const scrollLeft = previousStudio?.querySelector('.ward-tabs').scrollLeft || 0;
    const previousFocus = document.activeElement?.dataset;
    root.innerHTML = modal();
    bind(); sync3D();
    root.querySelector('.ward-list').scrollTop = scrollTop;
    root.querySelector('.ward-tabs').scrollLeft = scrollLeft;
    let focus = previousFocus?.act === 'close' ? root.querySelector('.ward-done') : root.querySelector('.ward-tab[aria-pressed="true"]');
    if (previousFocus?.looktab) focus = root.querySelector('[data-looktab="' + previousFocus.looktab + '"]');
    if (previousFocus?.look) focus = root.querySelector('[data-look="' + previousFocus.look + '"]');
    focus?.focus({preventScroll:true});
    return;
  }
  root.innerHTML = `
  <main style="background:radial-gradient(120% 78% at 50% 42%, ${th.sp2}, transparent 62%), ${th.bg}" class="relative flex h-dvh w-full flex-col overflow-hidden text-white transition-colors duration-700">
    <canvas id="snow" class="pointer-events-none absolute inset-0 z-10 h-full w-full"></canvas>
    <div class="x-beam"><i style="background:linear-gradient(to bottom, ${th.sp1}, ${th.sp2} 48%, transparent 88%)"></i></div>
    <div class="x-floor" style="background:radial-gradient(closest-side, ${th.sp1}, transparent)"></div>
    <div id="sparkles" class="pointer-events-none absolute inset-0 z-10"></div>
    ${topBar(th)}
    <div class="activity-content relative z-20 flex min-h-0 flex-1 flex-col overflow-hidden">
      ${S.tab==='wishes' ? wishesTab(th) : S.tab==='ranking' ? rankingTab(th) : myTab(th, owner)}
    </div>
    ${bottomNav(th)}
  </main>
  ${S.modal ? modal() : ''}
`;
  bind(); if (S.tab==='my') { drawSnow(); sparkles(); } sync3D();
  if (S.tab === 'wishes') root.querySelector('[data-mailbox]').scrollTop = mailScroll;
  if (previousStudio) root.querySelector('[data-act="dress"]')?.focus({preventScroll:true});
}

/* ---------- 顶栏 ---------- */
function topBar(th){
  return `<header class="relative z-40 w-full transition-colors duration-700" style="background:linear-gradient(to bottom, ${th.top[0]}${Math.round(th.top[1]*255).toString(16).padStart(2,'0')}, ${th.top[0]}${Math.round(th.top[2]*255).toString(16).padStart(2,'0')}, transparent)">
    <div class="mx-auto flex w-full max-w-6xl items-center justify-between px-3.5 pt-3.5 pb-2.5 sm:px-8 lg:pt-5">
      <button type="button" data-act="brand" class="group inline-flex items-center gap-1.5 whitespace-nowrap text-left font-holiday-serif text-[21px] font-extrabold leading-none tracking-tight sm:text-[27px] lg:text-[30px]" style="color:${th.accent};text-shadow:0 2px 10px rgba(0,0,0,.5);-webkit-text-stroke:.45px currentColor">${ICON.brand}<span>${BRAND.name}</span></button>
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        ${S.visitor?'':`<button type="button" data-act="settings" aria-label="${t('settings')}" title="${t('settings')}" class="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 text-white/85 backdrop-blur-md transition hover:border-white/35 hover:text-white" style="background:${th.card}">${ICON.gear}</button>`}
        <button type="button" data-act="music" aria-label="${t('backgroundMusic')}" aria-pressed="${S.music}" class="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border backdrop-blur-md transition ${S.music?'text-white/15':''}" style="border-color:${S.music?th.accentBorder:'rgba(255,255,255,.15)'};background:${S.music?'rgba(255,255,255,.15)':th.card};color:${S.music?th.accent:'rgba(255,255,255,.65)'}">${ICON.music(S.music)}</button>
        <button type="button" data-act="lang" aria-label="${t('lang')}" class="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-white/15 px-3 text-xs text-white/90 backdrop-blur-md transition hover:border-white/35" style="background:${th.card}">${ICON.globe}<span class="uppercase text-[11px] font-semibold tracking-wider" style="color:${th.accent}">${localization.shortName(S.lang)}</span></button>
      </div>
    </div>
  </header>`;
}

/* ---------- 我的树 ---------- */
function myTab(th, owner){
  const v = viewTree(), name = v.name, is3D = !S.force2d, rot = canRotate(), viewing = !!S.viewing, showTags = owner || viewing;
  return `<div class="activity-home relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col sm:px-8">
    <div class="home-space relative min-h-0 flex-1 w-full">
      <div class="pointer-events-none absolute inset-x-3.5 sm:inset-x-0 top-0.5 z-30 flex items-start justify-between gap-3">
        <div class="home-info pointer-events-auto max-w-[52%] sm:max-w-sm">
          <button type="button" data-act="toggleMeta" class="inline-flex max-w-full items-center gap-1 text-left font-holiday-serif text-lg sm:text-2xl font-bold drop-shadow" style="color:${th.accent}"><span class="truncate">${esc(treeTitle(name, owner))}</span><span class="text-xs text-white/60">${S.meta?'▴':'▾'}</span></button>
          ${S.meta?`<div class="mt-0.5 space-y-0.5 text-[11px] sm:text-xs text-white/85 drop-shadow"><div id="countdown">${countdownText()}</div>${owner?`<button class="home-wishes font-semibold" type="button" data-act="openWishes" style="color:${th.accent}">${wishCount(v.wishes.length)} <span aria-hidden="true">›</span></button>`:`<div class="home-wishes font-semibold" style="color:${th.accent}">${wishCount(v.wishes.length)}</div>`}</div>`:''}
        </div>
      </div>
      <div class="home-share absolute right-3.5 sm:right-0 top-0.5 z-30 flex flex-col items-center gap-2">
        ${owner?`
        <button type="button" data-act="share" aria-label="${t('shareFriends')}" class="group flex flex-col items-center text-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition hover:scale-105 active:scale-95">
          <span class="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/20 bg-black/35 text-[#F6E2B5] backdrop-blur">${ICON.upload}</span>
          <span class="mt-0.5 max-w-[84px] truncate text-[11px] font-semibold leading-tight text-[#F6E2B5]">${t('shareFriends')}</span></button>`:''}
        ${giftActive()?`<button type="button" class="gift-trigger" data-act="gift" aria-label="${t('giftTitle')}" aria-haspopup="dialog">
          <img src="assets/gen/orn-gift.webp" alt=""><span>${t('giftDays')}</span></button>`:''}
      </div>
      ${S.danmaku?`<div class="x-danmaku" id="danmaku"></div>`:''}
      <div class="home-scene relative z-20 h-full w-full">
        <div class="x-stage">
          <div class="x-tree ${is3D?'x-tree--3d':''}" id="tree">
            ${is3D ? `${treeImage(th,true)}<div id="tree3dSlot" class="absolute inset-0"></div>` : treeImage(th)}
            ${v.wishes.map(w=> is3D
              ? `<button type="button" class="x-orn x-orn--3d" data-wish="${w.id}" style="left:0;top:0;opacity:0"><img src="assets/gen/${w.orn}.webp" alt="">${showTags?`<span class="tag">${esc(senderName(w.from))}</span>`:''}</button>`
              : `<button type="button" class="x-orn ${w.isNew?'is-new':''}" data-wish="${w.id}" style="left:${w.x}%;top:${w.y}%"><img src="assets/gen/${w.orn}.webp" alt="">${showTags?`<span class="tag">${esc(senderName(w.from))}</span>`:''}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="home-tools-bottom absolute bottom-2 right-3 sm:right-2 z-30 flex flex-col items-center gap-3">
        <button type="button" data-act="danmaku" class="group flex flex-col items-center text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] transition hover:scale-105">${ICON.danmaku}<span class="mt-0.5 text-[11px] font-semibold" style="color:${S.danmaku?th.accent:'rgba(255,255,255,.65)'}">${t(S.danmaku?'danmakuOn':'danmakuOff')}</span></button>
        ${owner?`<button type="button" data-act="dress" class="group flex flex-col items-center text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] transition hover:scale-105" style="color:${th.accent}">${ICON.dress}<span class="mt-0.5 text-[11px] font-semibold text-white">${t('dressUp')}</span></button>
        `:''}
      </div>
    </div>
    <div class="home-actions relative z-30 mx-auto w-full max-w-lg shrink-0 px-3.5 sm:px-0 pb-4 sm:pb-5 pt-0.5">
      <div class="mb-1.5 flex justify-center">${rot
        ? `<span class="rounded-full border border-white/15 bg-black/45 px-3 py-0.5 text-[10px] sm:text-[11px] text-white/75 backdrop-blur">${t(is3D ? 'rotateHint' : 'preview2d')}</span>`
        : `<button type="button" data-act="dress" class="rounded-full border border-white/15 bg-black/45 px-3 py-0.5 text-[10px] sm:text-[11px] text-white/75 backdrop-blur">${t('rotateLocked',{lv:ROTATE_MIN_LEVEL})}</button>`}</div>
      ${owner?`
        <button type="button" data-act="${S.profileSet ? 'writeWish' : 'create'}" class="flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F6E2B8] to-[#DFB66C] text-sm sm:text-[15px] font-bold text-[#1A140B] shadow-[0_6px_24px_rgba(223,182,108,0.32)] transition hover:brightness-105 active:scale-[0.98]"><span>${S.profileSet ? '✍️' : '🎄'}</span><span>${t(S.profileSet ? 'writeWishCta' : 'createTreeBtn')}</span></button>
        <div class="mt-2 flex justify-center"><button type="button" data-act="share" class="x-btn x-btn--sm x-btn--ghost" style="width:auto;padding:0 18px">${ICON.upload}<span>${t('inviteCta2')}</span></button></div>
`:`
        <button type="button" data-act="sendWish" class="flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F6E2B8] to-[#DFB66C] text-sm sm:text-[15px] font-bold text-[#1A140B] shadow-[0_6px_24px_rgba(223,182,108,0.32)] transition hover:brightness-105 active:scale-[0.98]"><span>🎁</span><span>${esc(v.name === 'My Tree' ? t('sendWishTitle') : t('sendWishCta',{name:v.name}))}</span></button>
        ${S.viewing?.fromWelfare ? `<button type="button" class="invite-details" data-act="recover">${t('recoverOwn')}</button>` : ''}
        <button type="button" class="invite-details" data-act="appInvite">${BRAND.visitorTitle(t)}</button>
        ${S.visitor || (viewing && (S.profileSet || !S.viewing.fromLink))
          ? `<button type="button" data-act="backMine" class="mt-2 flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#133C2B] via-[#1B523B] to-[#113627] text-sm sm:text-[15px] font-bold text-[#F7E4B8] shadow-[0_6px_22px_rgba(11,42,30,0.55),inset_0_1px_0_rgba(255,244,214,0.2)] transition hover:brightness-105 active:scale-[0.98]"><span>←</span><span>${t('backMine')}</span></button>`
          : `<button type="button" data-act="create" class="mt-2 flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#133C2B] via-[#1B523B] to-[#113627] text-sm sm:text-[15px] font-bold text-[#F7E4B8] shadow-[0_6px_22px_rgba(11,42,30,0.55),inset_0_1px_0_rgba(255,244,214,0.2)] transition hover:brightness-105 active:scale-[0.98]"><span>🎄</span><span>${t('createTreeBtn')}</span></button>`}`}
    </div>
  </div>`;
}

function sentMailbox() {
  return S.tab === 'wishes' && S.wishTab === 'sent';
}
function currentLetters() {
  return sentMailbox() ? S.sent : viewTree().wishes;
}
function canReadLetter(wish) {
  return !S.visitor && !S.viewing && (sentMailbox() || wish.mine || S.revealed || wish.readable);
}
function showLetter(wish) {
  if (!wish) return;
  if (canReadLetter(wish)) wish.read = true;
  S.modal = {type:'wish', id:wish.id};
  save();
  render();
}
function wishesTab(th){
  const received = S.wishTab === 'received';
  const list = currentLetters();
  const hasSealedLetters = received && list.some(w => !canReadLetter(w));
  return `<div data-mailbox="${S.wishTab}" class="relative mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-y-auto px-3.5 pt-2 pb-6 sm:px-8">
    <h1 class="font-holiday-serif text-[22px] font-bold" style="color:${th.accent}">${t('wishesTitle')}</h1>
    <div class="mt-2 grid grid-cols-2 gap-2.5">
      <button type="button" data-wishtab="received" class="flex h-11 items-center justify-center rounded-full border ${S.wishTab==='received'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.wishTab==='received'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('tabReceived',{count:S.wishes.length})}</button>
      <button type="button" data-wishtab="sent" class="flex h-11 items-center justify-center rounded-full border ${S.wishTab==='sent'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.wishTab==='sent'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('tabSent',{count:S.sent.length})}</button>
    </div>
    ${!hasSealedLetters ? '' : `<div class="x-card mt-3"><b class="text-sm" style="color:${th.accent}">🔒 ${t('wishLockedTitle')}</b><div class="peek-hint">${peekMessage()}${peekTiming()}</div>${peekAction(false)}</div>`}
    <div class="mt-3 grid grid-cols-1 gap-2">
      ${list.map(w=>`<button type="button" class="x-wish" data-wish="${esc(w.id)}">
        <img src="assets/gen/${w.orn}.webp" alt="">
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-semibold">${esc(received ? senderName(w.from) : treeName(w.to))}</span>
          <small class="truncate">${canReadLetter(w) ? esc(w.text) : '🔒 '+t('wishLockedTitle')}</small>
        </span>
        <span class="text-[11px] text-white/60">${timeAgo(w.t)}</span>
      </button>`).join('') || `<p class="text-xs text-white/70">${t(received?'noReceived':'noSent')}</p>`}
    </div>
    <div class="x-sticky"><button class="x-btn" data-act="share">${ICON.upload}<span>${t('inviteCta')}</span></button></div>
  </div>`;
}

const featuredMark = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
  <rect x="2" y="5" width="20" height="15" rx="3"/><path d="m3 7 9 6 9-6"/>
  <path fill="currentColor" stroke="none" d="M12 17 8.8 14a2 2 0 1 1 3.2-2.4 2 2 0 1 1 3.2 2.4Z"/>
</svg>`;
function rankItem(row){
  const {name,tier:style,wishes,letters}=row;
  const lead=letters
    ? `<span class="rank-mark" role="img" aria-label="${esc(t('wishExamples'))}">${featuredMark}</span>`
    : `<span class="n" aria-label="${esc(t('rankNumber',{rank:row.n}))}">${row.n}</span>`;
  const content=`${lead}
    <img src="${treePreview(TIERS.find(x=>x.id===style)||tier())}" alt="">
    <span class="rank-body">
      <bdi${letters?' lang="en"':''}>${esc(treeName(name))}</bdi>
      <span class="rank-meta"><small>${wishCount(wishes)}</small>${letters?`<span class="rank-snippet" lang="en" dir="ltr">${esc(letters[0][1])}</span>`:''}</span>
    </span>
    ${row.me?`<span class="rank-mine">${t('myRank')}</span>`:''}
    <svg class="rank-arrow" aria-hidden="true" width="17" height="17" viewBox="0 0 18 18"><path d="m4 7 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  if (!letters) return `<button type="button" class="x-rank" ${row.me?'data-act="myTree"':`data-code="${esc(row.code)}"`}>${content}</button>`;
  return `<details class="sample-tree">
    <summary class="x-rank">${content}</summary>
    <div class="example-letters" lang="en" dir="ltr">${letters.map(([from,note])=>`<blockquote>${esc(note)}<footer>— ${esc(from)}</footer></blockquote>`).join('')}</div>
  </details>`;
}
function rankingTab(th){
  const srv = DEMO ? null : Net.ranks[S.rankTab];
  const loading = Net.on && !srv && !Net.rankError;
  const rows = DEMO
    ? [{ n:1, name:S.name, wishes:S.wishes.length, tier:S.tier, me:true }]
    : (srv||[]).map((r,i)=>({n:i+1, name:r.name, wishes:r.wishes, tier:r.tier, code:r.code, me:r.code===S.code}));
  const listed=rows.some(row=>row.me);
  // Stable sort keeps server tie-breaks and puts real trees first on equal counts.
  const featured=S.rankTab==='global' && !loading;
  const list=featured
    ? rows.concat(WISH_EXAMPLES.map(([name,tier,letters])=>({name,tier,letters,wishes:letters.length})))
        .sort((a,b)=>b.wishes-a.wishes)
    : rows;
  return `<div class="relative mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-y-auto px-3.5 pt-2 pb-6 sm:px-8">
    <h1 class="font-holiday-serif text-[22px] font-bold" style="color:${th.accent}">${t('rankingTitle')}</h1>
    <div class="mt-2 grid grid-cols-2 gap-2.5">
      <button type="button" data-ranktab="global" class="flex h-11 items-center justify-center rounded-full border ${S.rankTab==='global'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.rankTab==='global'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('rankGlobal')}</button>
      <button type="button" data-ranktab="circle" class="flex h-11 items-center justify-center rounded-full border ${S.rankTab==='circle'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.rankTab==='circle'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('rankCircle')}</button>
    </div>
    <div class="rank-key">
      <span>${t('rankDesc')}</span>
      ${featured?`<span id="examples-title">${featuredMark}${t('wishExamples')}</span>`:''}
    </div>
    ${Net.rankError?`<p class="text-xs text-white/70" role="status">${t('netErr')}</p>`:''}
    ${list.length?`<ul class="rank-list">${list.map(r=>`<li>${rankItem(r)}</li>`).join('')}</ul>`:
      Net.rankError?'':`<p class="x-card px-4 py-6 text-center text-xs text-white/70" role="status">${loading?'…':t('rankEmpty')}</p>`}
    ${!listed && rows.length ? `<div class="x-card mt-3"><div class="x-kv"><span>${t('myRank')} · —</span><b>${wishCount(S.wishes.length)}</b></div></div>` : ''}
  </div>`;
}

/* ---------- 底部导航 ---------- */
function bottomNav(th){
  const items = [ ['my',t('navMy'),ICON.tree], ['wishes',t('navWishes'),ICON.mail], ['ranking',t('navRanking'),ICON.crown] ];
  return `<nav class="relative z-40 shrink-0 w-full border-t backdrop-blur-xl transition-colors duration-700" style="background:${th.nav}f2;border-color:${th.navBorder}">
    <div class="mx-auto grid h-14 sm:h-15 w-full max-w-xl grid-cols-3 px-2">
      ${items.map(([id,label,icon])=>{ const on=S.tab===id; return `<button type="button" data-tab="${id}" class="relative flex flex-col items-center justify-center gap-0.5 text-xs tracking-wide transition ${on?'font-semibold':'font-normal text-white/60 hover:text-white/90'}" style="${on?`color:${th.accent}`:''}">
        ${on?`<span class="absolute -top-[4px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 shadow-[0_0_8px_#FBBF24]" style="background:${th.diamond}"></span>`:''}
        <div class="relative">${icon}${id==='wishes'&&S.wishes.some(w=>!w.read)?`<span class="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white shadow">${S.wishes.filter(w=>!w.read).length}</span>`:''}</div>
        <span class="text-[11px] sm:text-xs">${label}</span></button>`; }).join('')}
    </div>
  </nav>`;
}

/* ================= 弹层 ================= */
function sheet(title, sub, body, variant=''){
  return `<div class="x-overlay" data-close><div class="x-sheet relative ${variant}" role="dialog" aria-modal="true" onclick="event.stopPropagation()"><button class="x-x" data-close aria-label="${t('close')}">✕</button>${title?`<h2 style="color:${sceneTh().accent}">${title}</h2>`:''}${sub?`<p class="sub">${sub}</p>`:''}${body}</div></div>`;
}
function languageSelect(){
  const names=Object.entries(localization.names);
  names.sort(([a],[b])=>Number(b===S.lang)-Number(a===S.lang));
  return `<div id="activityLanguage" role="group" aria-label="${t('lang')}">${names.map(([code,name])=>`
    <button type="button" dir="auto" lang="${code==='tl'?'fil':code}" data-language="${code}" aria-pressed="${S.lang===code}">
      <span>${name}</span>${S.lang===code?'<span aria-hidden="true">✓</span>':''}
    </button>`).join('')}</div>`;
}

function giftActive(){
  return !!BRAND.readingGift && Date.now()+Net.clockOffset < BRAND.readingGift.endsAt;
}
function giftSheet(){
  const gift=BRAND.readingGift;
  const name=S.viewing?.name && S.viewing.name!=='My Tree' ? S.viewing.name : BRAND.name;
  const action=`<a class="gift-open" href="${esc(gift.url)}" rel="noreferrer">${t('giftOpen')} <span aria-hidden="true">↗</span></a>`;
  return sheet('', '', `
    <img class="gift-hero" src="assets/gen/winter-book.jpg" alt="" width="960" height="320">
    <div class="gift-body">
      <h2 id="gift-heading">${t('giftTitle')}</h2>
      <p>${t('giftStory')}</p>
      <div class="gift-offer"><strong>${t('giftDays')}</strong><span>${t('from',{name:'<bdi>'+esc(name)+'</bdi>'})}</span></div>
      <div class="gift-code"><code dir="ltr" translate="no">${gift.code}</code>
        <button type="button" data-act="giftCopy"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>${t('giftCopy')}</button>
      </div>
      <p class="gift-limit">${t('giftLimit')}</p>
      ${action}
      <details class="gift-guide"><summary>${t('giftHow')}</summary>
        <ol>
          <li><div><strong>${t('giftMe')} › ${t('giftCode')}</strong>
            <div class="guide-ui"><span>🎁　${t('giftCode')}</span><span>›</span></div></div></li>
          <li><div><strong>${t('giftPaste')}</strong>
            <div class="guide-ui"><code dir="ltr">${gift.code}</code><span class="guide-confirm">${t('giftConfirm')}</span></div></div></li>
          <li><div><strong>${t('giftSuccess')}</strong>
            <div class="guide-ui guide-vip">✓　${t('giftDays')}</div></div></li>
        </ol>
      </details>
    </div>`,'gift-sheet');
}
function senderName(name){ if (!name) return t('someone'); return name === 'Secret Santa' ? t('secretSanta') : treeName(name); }
function treeName(name){ return name === 'My Tree' ? t('defaultTree') : name; }
function wardrobeOption(slot, id, label, art, selected, locked, stars) {
  const preview = selected && !!trying();
  const status = locked ? t('tryTree')+' · '+stars+' ★' : preview ? t('tryTree') : selected ? t('inUseTag') : t('unlockedTag');
  return `<button type="button" class="ward-option ${selected?'is-on':''}" data-look="${slot}:${id}" data-locked="${locked}" aria-pressed="${selected}">
    <span class="ward-art">${art}</span>
    ${selected && !preview?'<span class="ward-check" aria-hidden="true">✓</span>':''}
    <span class="ward-label"><strong>${esc(label)}</strong><small>${status}</small></span>
  </button>`;
}

function wardrobeScreen(th, tabs, tab, grid) {
  const tree = TIERS.find(x=>x.id===viewTree().tier) || tier(), name = t('tree.'+tree.id);
  const preview = trying();
  return `<main class="wardrobe" data-ward-slot="${tab}" style="--night:${th.bg};--glimmer:${th.sp2}">
    <section class="ward-preview" aria-label="${esc(name)}">
      <div class="ward-brand"><button class="ward-return" type="button" data-act="close" aria-label="${t('goBack')}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>${ICON.brand}<span>${BRAND.name}</span></div>
      <div class="ward-tree">
        ${treeImage(tree,true,name)}
        ${S.force2d ? '' : '<div id="tree3dSlot"></div>'}
      </div>
      <div class="ward-caption" aria-live="polite"><strong>${esc(name)}</strong>${preview?`<small class="ward-progress">${t('tryTree')} · ${t('starsLeft',{pts:tree.cost-S.points})}</small>`:''}${S.force2d && !preview ? `<small>${t('preview2d')}</small>` : ''}</div>
    </section>
    <section class="ward-panel" aria-labelledby="ward-title">
      <header class="ward-head">
        <h1 id="ward-title">${t('dressTitle')}</h1>
        <span class="ward-balance" aria-label="${esc(t('currentStars',{pts:S.points}))}">★ ${S.points}</span>
        <p class="ward-rule">${t('starRule')}</p>
      </header>
      <nav class="ward-tabs" aria-label="${t('dressUp')}">${tabs.map(([id,label])=>`<button type="button" class="ward-tab" data-looktab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')}</nav>
      <div class="ward-list" role="region" aria-label="${tabs.find(([id])=>id===tab)[1]}" tabindex="0">${grid}</div>
      <footer class="ward-foot">${preview ? `<button type="button" class="ward-back" data-act="endTrial">${t('endTrial')}</button>
        <button type="button" class="ward-done" data-act="share">${t('shareFriends')}</button>`
        : `<button type="button" class="ward-done" data-act="close">${t('finishDecorating')}</button>`}</footer>
    </section>
  </main>`;
}

function modal(){
  const th = sceneTh(); const m = S.modal;
  if (m.type === 'share'){
    const url = shareUrl(), bare = url.replace(/^https?:\/\//i, ''), msg = shareMsg();
    if (S.posterView) return sheet(t('posterBtn'), '', `
      <div class="flex justify-center rounded-2xl border border-white/10 bg-black/40 p-2.5"><canvas id="poster" width="720" height="960" class="max-h-[54dvh] w-auto rounded-xl"></canvas></div>
      ${shareHint()}
      <div class="x-sticky"><button class="x-btn" data-act="savePoster" disabled>⬇ ${t('savePosterBtn')}</button>${navigator.share && navigator.canShare ? `<button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="sharePoster" disabled>${t('shareActionBtn')}</button>` : ''}<button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="backShare">← ${t('backToShareBtn')}</button></div>`);
    return sheet('', '', `
      <div class="flex flex-col items-center pt-1">
        <div class="x-preview">${treeImage(th)}</div>
        <h2 class="mt-2.5 max-w-full truncate px-2 text-center text-xl font-bold tracking-tight text-white">${esc(shareTitle())}</h2>
        <p class="mt-1.5 text-center text-xs leading-snug text-white/65">${t('treeReadyGuide')}</p>
        <div class="mt-4 flex h-11 w-full items-center gap-2.5 rounded-xl border border-white/15 bg-black/35 px-3.5"><span class="text-white/60">🔗</span><span class="min-w-0 flex-1 truncate text-[13px] text-white/90">${esc(bare)}</span></div>
        <div class="mt-3 flex w-full items-center gap-2.5">
          <button class="x-btn x-btn--red flex-1" data-act="copyLink">${t('copyLink')}</button>
          <button class="x-btn x-btn--ghost" style="max-width:48%;width:auto;padding:6px 14px;min-width:0" data-act="nativeShare">${t('shareActionBtn')}</button>
        </div>
        ${shareHint()}
        <div class="mt-4 w-full border-t border-white/10 pt-4">
          <div class="x-networks">
            ${SOCIAL.map(x=>`<a class="x-social" data-app="${x.k}" target="_blank" rel="noopener noreferrer" href="${esc(socialUrl(x.k,shareUrl(x.k),msg))}"><span class="x-social__dot" style="background:${x.bg}">${x.icon}</span><span class="text-[10px] text-white/75">${x.label}</span></a>`).join('')}
            <button type="button" class="x-social" data-act="poster"><span class="x-social__dot" style="background:linear-gradient(135deg,#F6E2B8,#DFB66C)">🖼</span><span class="text-[10px] text-white/75">${t('posterBtn')}</span></button>
          </div>
        </div>
        <div class="x-card mt-3 w-full">
          <div class="x-kv"><span>${t('treeCode')}</span><b>${fmtCode(S.code)}</b></div>
        </div>
        ${BRAND.invitation({owner:true,code:S.friendCode,t,esc})}
        ${loginControls(false)}
        <button class="x-btn x-btn--sm x-btn--ghost mt-2 w-full" data-act="visitor">${t('previewVisitor')}</button>
      </div>`);
  }
  if (m.type === 'sendWish'){
    const self = !!m.self;
    return sheet(self ? t('ownWishTitle') : t('sendWishTitle'), self ? t('ownWishDesc') : t('sharePageDesc'), `
      <span class="x-lab">${t('pickOrnament')}</span>
      <div class="x-grid5" id="ornPick">${ORN.map((o,i)=>`<button type="button" class="x-pick ${i===0?'is-on':''}" data-orn="${o.id}" aria-label="${ornName(o.id)}"><img src="assets/gen/${o.id}.webp" alt=""></button>`).join('')}</div>
      <span class="x-lab">${t('yourWish')}</span><textarea class="x-in" id="wishText" maxlength="200" placeholder="${t('yourWishPh')}"></textarea>
      ${self
        ? `<div class="x-card mt-2"><div class="x-kv"><span>${t('selfFrom')}</span><b>${esc(treeName(S.name))}</b></div></div>`
        : `<span class="x-lab">${t('yourName')}</span><input class="x-in" id="wishFrom" maxlength="24" placeholder="${t('yourName')}">
      <div class="mt-2 grid grid-cols-2 gap-2"><button type="button" class="x-btn x-btn--sm x-btn--ghost" id="anonBtn">${t('anonymous')}</button><button type="button" class="x-btn x-btn--sm x-btn--ghost is-on" id="signedBtn" style="border-color:#F0CE8B">${t('signed')}</button></div>`}
      <div class="x-sticky"><button class="x-btn" data-act="submitWish">${t('submitWish')}</button></div>`);
  }
  if (m.type === 'appInvite'){
    return sheet(BRAND.visitorTitle(t), '', BRAND.invitation({owner:false,code:S.viewing ? S.viewing.friendCode : S.friendCode,t,esc}));
  }
  if (m.type === 'wishOk'){
    const receipt = m.recipient === 'My Tree'
      ? t(m.first ? 'wishFirstDefault' : 'wishAgainDefault')
      : t(m.first ? 'wishFirst' : 'wishAgain', {name:m.recipient});
    return sheet(t('wishSuccessTitle'), '', `<div class="x-postcard"><div>${esc(m.text)}</div><div class="from">— ${esc(senderName(m.from))}</div></div>
      <p class="sub mt-3">${m.self ? t('ownWishSent') : esc(receipt)}</p>
      ${!m.self && giftActive()?`<button type="button" class="wish-gift" data-act="gift"><img width="32" height="32" src="assets/gen/orn-gift.webp" alt="">${t('giftTitle')} · ${t('giftDays')} ›</button>`:''}
      <div class="x-card">${S.profileSet?'':`<b class="text-sm" style="color:${th.accent}">${t('wishSuccessInvite')}</b>`}<button class="x-btn mt-2" data-act="${S.profileSet?'backMine':'create'}">${t(S.profileSet?'backMine':'createTreeBtn')}</button></div>
      <button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="close">${t('stayOnTree')}</button>`);
  }
  if (m.type === 'wish'){
    const letters = currentLetters(), index = letters.findIndex(w => w.id === m.id);
    const w = letters[index]; if (!w) return '';
    const title = sentMailbox() ? t('to',{name:esc(treeName(w.to))}) : t('from',{name:esc(senderName(w.from))});
    if (S.visitor || S.viewing) {
      return sheet(title, '', `<div class="x-card">${t('privateWish')}</div>
        <button class="x-btn mt-2" data-act="close">${t('ok')}</button>`);
    }
    const open = canReadLetter(w);
    return sheet(open ? title : t('wishLockedTitle'), '', `
      <div class="x-postcard" id="letterCard" dir="auto">${open?esc(w.text):`<div class="text-sm" dir="${document.documentElement.dir||'ltr'}">🔒 ${peekMessage()}${peekTiming()}</div>`}</div>
      ${letters.length > 1 ? `<nav class="letter-pages"><button data-letter="-1" aria-label="${t('prevLetter')}" ${index===0?'disabled':''}>‹</button><span dir="ltr">${index+1} / ${letters.length}</span><button data-letter="1" aria-label="${t('nextLetter')}" ${index===letters.length-1?'disabled':''}>›</button></nav>` : ''}
      ${open?'':peekAction(true)}
      <button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="close">${t('ok')}</button>`);
  }
  if (m.type === 'dress' || m.type === 'customize'){
    const tab = S.lookTab || 'tree', lv = level();
    const tabs = [['tree',t('slotTree')],['topper',t('slotTopper')],['lights',t('slotLights')],['gifts',t('slotGifts')],['ribbon',t('slotRibbon')],['scene',t('slotScene')]];
    let grid = '';
    if (tab === 'tree') {
      grid = LEVELS.map(l => {
        const cards = TIERS.filter(x=>x.level===l.lv).map(x => wardrobeOption('tree', x.id, t('tree.'+x.id),
          treeImage(x), x.id===viewTree().tier, x.cost>S.points, x.cost)).join('');
        return `<section><div class="ward-group"><h2>${t('level.'+l.lv)}</h2><span>${l.need} ★</span></div><div class="ward-trees">${cards}</div></section>`;
      }).join('');
    } else {
      const slot = LOOKS[tab], cur = viewLook()[tab], t0 = th, st = (window.Tree3D && window.Tree3D.STYLES && window.Tree3D.STYLES[t0.style]) || {};
      const prev = o => o.id === 'auto'
        ? (tab === 'lights' ? `<span class="x-sw" style="background:${st.light || '#ffd98a'}"></span>`
          : tab === 'gifts' ? `<span class="x-sw x-sw--4">${(st.paper || ['#ffffff','#cccccc','#999999','#eeeeee']).map(c=>`<i style="background:${c}"></i>`).join('')}</span>`
          : `<span class="x-sw" style="background:radial-gradient(circle at 50% 35%, ${t0.sp1}, ${t0.bg} 70%)"></span>`)
        : tab === 'topper' ? `<img src="assets/gen/${o.asset}.webp" alt="">`
        : tab === 'lights' ? `<span class="x-sw" style="background:${o.off?'#222':o.candy?'conic-gradient(#ff5e7a,#ffd166,#5ee6a8,#5ab8ff,#c58bff,#ff5e7a)':o.color}"></span>`
        : tab === 'gifts' ? `<span class="x-sw x-sw--4">${o.paper.map(c=>`<i style="background:${c}"></i>`).join('')}</span>`
        : tab === 'ribbon' ? `<span class="x-sw" style="background:${o.none ? 'repeating-linear-gradient(45deg,#3a3a3a 0 6px,#242424 6px 12px)' : `linear-gradient(135deg, ${o.color} 0 36%, rgba(255,255,255,.14) 36% 64%, ${o.color} 64%)`}"></span>`
        : `<span class="x-sw" style="background:radial-gradient(circle at 50% 35%, ${o.sp1}, ${o.bg} 70%)"></span>`;
      const defaultId = tab === 'topper' ? 'star' : tab === 'ribbon' ? 'none' : 'auto';
      grid = `<div class="ward-parts">${slot.opts.map(o => wardrobeOption(tab, o.id, t('look.'+tab+'.'+o.id),
        prev(o), (cur || defaultId) === o.id, (o.lv || 1)>lv, LEVELS[(o.lv || 1)-1].need)).join('')}</div>`;
    }
    return wardrobeScreen(th, tabs, tab, grid);
  }
  if (m.type === 'gift') return giftActive()?giftSheet():'';
  if (m.type === 'language') return sheet(t('lang'), '', languageSelect(), 'language-sheet');
  if (m.type === 'settings'){
    return sheet(t('settings'), t('treeCodeTip'), `
      ${loginControls(true)}
      <div class="x-card"><div class="x-kv"><span>${t('treeCode')}</span><b>${fmtCode(S.code)}</b></div><div class="x-kv"><span>${wishCount(S.wishes.length)}</span></div></div>
      <div class="mt-2 grid grid-cols-2 gap-2"><button class="x-btn x-btn--sm x-btn--ghost" data-act="copyCode">${t('copyCode')}</button><button class="x-btn x-btn--sm x-btn--ghost" data-act="remind">${t('calendar')}</button></div>
      <button class="x-btn x-btn--ghost mt-2" data-act="create">${t(S.profileSet ? 'editTree' : 'createTreeBtn')}</button>
      <button class="x-btn x-btn--ghost mt-2" data-act="showKey">${t('showKey')}</button>
      <input class="x-in mt-2" id="ownerKey" aria-label="${t('recoveryKey')}" readonly hidden>
      <button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="recover">${t('findMyTree')}</button>
      <label class="x-lab" for="visitCode">${t('visitFriend')}</label><input class="x-in" id="visitCode" maxlength="12" placeholder="ABCD-EFGH"><button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="visitCode">${t('visitFriend')}</button>
      <button type="button" class="language-row" data-act="lang">${ICON.globe} ${t('lang')} <b>${localization.names[S.lang]} ›</b></button>`);
  }
  if (m.type === 'recover'){
    return sheet(t('findMyTree'), t(S.profileSet?'switchTreeHelp':'recoveryHelp'), `
      <label class="x-lab" for="findCode">${t('treeCode')}</label>
      <input class="x-in" id="findCode" value="${esc(S.viewing?.fromWelfare ? S.viewing.code : '')}" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH">
      <label class="x-lab" for="findKey">${t('recoveryKey')}</label>
      <input class="x-in" id="findKey" type="password" autocomplete="off">
      <div class="x-sticky"><button class="x-btn" data-act="findTree">${t('findMyTree')}</button></div>`);
  }
  if (m.type === 'how'){
    return sheet(t('howToPlayTitle'), '', `<div class="grid gap-2">${[1,2,3].map(n=>`<div class="x-card flex items-center gap-3"><span class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-[#1F1507]" style="background:linear-gradient(135deg,#FFF6D6,#F2C66D,#C78A28)">${n}</span><span class="text-sm">${t('step'+n)}</span></div>`).join('')}</div><div class="x-sticky"><button class="x-btn" data-act="create">${t('createTreeBtn')}</button></div>`);
  }
  if (m.type === 'create'){
    return sheet(t(S.profileSet?'editTree':'createTreeBtn'), S.profileSet?'':t('guestIntro'), `<label class="x-lab" for="newName">${t('nickname')}</label><input class="x-in" id="newName" maxlength="24" placeholder="${esc(t('nickname'))}" value="${S.name === 'My Tree' ? '' : esc(S.name)}"><span class="x-lab">${t('customizeTitle')}</span><div class="x-tiers">${TIERS.filter(x=>x.cost<=S.points).map(x=>`<button type="button" class="x-tier ${x.id===pick.tier?'is-on':''}" aria-pressed="${x.id===pick.tier}" data-tier="${x.id}"><span class="lv">★ ${x.cost}</span><span class="tier-tree">${treeImage(x)}</span><span class="block truncate">${t('tree.'+x.id)}</span></button>`).join('')}</div>${Net.on && !S.profileSet ? `<button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="recover">${t('haveTree')}</button>` : ''}<div class="x-sticky"><button class="x-btn" data-act="saveCreate">${t(S.profileSet?'saveTreeChanges':'createTreeBtn')}</button></div>`);
  }
  return '';
}

function bind(){
  tagEls = {}; $$('#tree .x-orn--3d').forEach(b => { tagEls[b.dataset.wish] = b; });
  $$('button[data-tab]').forEach(b => b.onclick = () => { leaveInvite(); S.tab = b.dataset.tab; save(); render(); refreshRanking(); });
  $$('[data-wishtab]').forEach(b => b.onclick = () => { S.wishTab = b.dataset.wishtab; save(); render(); });
  $$('[data-ranktab]').forEach(b => b.onclick = () => { S.rankTab = b.dataset.ranktab; Net.rankError = false; save(); render(); refreshRanking(); });
  $$('[data-wish]').forEach(button => {
    button.onclick = () => showLetter(currentLetters().find(w => w.id === button.dataset.wish));
  });
  $$('[data-code]').forEach(b => b.onclick = () => visitTree(b.dataset.code));
  const card = $('#letterCard');
  if (card) {
    const turn = step => {
      const letters = currentLetters();
      const pos = letters.findIndex(w => w.id === S.modal.id);
      if (pos >= 0) showLetter(letters[pos + step]);
    };
    let start;
    card.onpointerdown = e => { start = [e.clientX,e.clientY]; card.setPointerCapture(e.pointerId); };
    card.onpointercancel = () => { start = null; };
    card.onpointerup = e => {
      if (!start) return;
      const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
        const forward = document.documentElement.dir === 'rtl' ? dx > 0 : dx < 0;
        turn(forward ? 1 : -1);
      }
    };
    $$('[data-letter]').forEach(b => b.onclick = () => turn(Number(b.dataset.letter)));
  }
  const choices = $$('[data-tier]');
  choices.forEach(button => button.onclick = () => {
    pick.tier = button.dataset.tier;
    for (const choice of choices) {
      choice.classList.toggle('is-on', choice === button);
      choice.setAttribute('aria-pressed', String(choice === button));
    }
  });
  $$('[data-looktab]').forEach(b => b.onclick = () => { S.lookTab = b.dataset.looktab; save(); render(); });
  $$('[data-look]').forEach(b => b.onclick = () => saveLook(...b.dataset.look.split(':')));
  $$('[data-orn]').forEach(b => b.onclick = () => { pick.orn = b.dataset.orn; $$('[data-orn]').forEach(y=>y.classList.toggle('is-on', y===b)); });
  const picker = $('#activityLanguage');
  if (picker) {
    picker.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    picker.onclick = async event => {
      const button=event.target.closest('[data-language]');
      if (!button || picker.hasAttribute('aria-busy')) return;
      const lang=button.dataset.language;
      picker.setAttribute('aria-busy','true');
      try {
        await localization.activate(lang);
        S.lang=lang; localization.remember(lang); save();
        const url=new URL(location.href);
        url.searchParams.delete('country');
        url.searchParams.set('lang',lang);
        history.replaceState(history.state,'',url);
        if (S.modal?.type==='language') S.modal=S.modal.previous;
        render();
        $('[data-act="lang"]')?.focus({preventScroll:true});
      } catch (_) { picker.removeAttribute('aria-busy'); toast(t('netErr')); }
    };
  }
  const giftSheetEl=$('.gift-sheet');
  if (giftSheetEl) {
    giftSheetEl.setAttribute('aria-labelledby','gift-heading');
    giftSheetEl.querySelector('.x-x').focus({preventScroll:true});
    $('.gift-guide').ontoggle=e=>{if(e.target.open) e.target.scrollIntoView({block:'nearest'});};
  }
  $$('[data-login-product]').forEach(button=>button.onclick=()=>startLogin(button.dataset.loginProduct,button));
  const leave=$('[data-login-leave]');
  if (leave) leave.onclick=async()=>{
    leave.disabled=true;
    try { await apiReq('/login/leave',{});try { localStorage.removeItem(KEY); } catch (_) {} returnFromLogin(PAGE+'?lang='+S.lang); }
    catch (_) { leave.disabled=false;toast(t('netErr')); }
  };
  $$('[data-app]').forEach(a => a.addEventListener('click', offerShareConfirmation));
  $$('[data-close]').forEach(b => b.onclick = e => { if (e.target===b || b.classList.contains('x-x')) act('close'); });
  const an = $('#anonBtn'), sg = $('#signedBtn');
  if (an) { an.onclick = () => { pick.anon = true; an.style.borderColor='#F0CE8B'; sg.style.borderColor=''; }; sg.onclick = () => { pick.anon = false; sg.style.borderColor='#F0CE8B'; an.style.borderColor=''; }; }
  $$('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act, b));
  if (BRAND.bindInvitation) BRAND.bindInvitation({
    t, copy, toast, code:S.viewing ? S.viewing.friendCode : S.friendCode,
    async saveCode(friendCode) {
      if (DEMO) S.friendCode = friendCode;
      else applyServer((await apiReq('/friend-code',{friendCode})).state);
      save(); render();
    }
  });
  if (S.modal && S.modal.type === 'share' && S.posterView) drawPoster();
  if (S.tab === 'my' && S.danmaku) danmaku();
}
function act(a, el){
  if (a === 'brand') { leaveInvite(); S.modal = null; save(); render(); }
  else if (a === 'settings') { S.modal = { type:'settings' }; render(); }
  else if (a === 'music') toggleMusic();
  else if (a === 'lang') { S.modal={type:'language',previous:S.modal}; render(); }
  else if (a==='gift' && giftActive()) { S.modal={type:'gift',previous:S.modal}; render(); }
  else if (a==='giftCopy' && giftActive()) {
    copy(BRAND.readingGift.code,t('giftCopied')).then(ok=>{
      if (ok && el.isConnected) { el.textContent='✓'; el.setAttribute('aria-label',t('giftCopied')); el.classList.add('copied'); }
    });
  }
  else if (a === 'openWishes') $('button[data-tab="wishes"]').click();
  else if (a === 'toggleMeta') { S.meta = !S.meta; render(); }
  else if (a === 'danmaku') { S.danmaku = !S.danmaku; save(); render(); }
  else if (a === 'dress' || a === 'customize') { S.modal = { type:'dress' }; render(); }
  else if (a === 'writeWish') { pick.orn = ORN[0].id; pick.anon = false; S.modal = { type:'sendWish', self:true }; render(); }
  else if (a === 'myTree' || a === 'backMine') { leaveInvite(); S.modal = null; save(); render(); }
  else if (a === 'appInvite') { S.modal = {type:'appInvite'}; render(); }
  else if (a === 'share') { S.posterView = false; S.modal = { type:'share',letterId:S.modal?.type==='wish'?S.modal.id:null }; render(); }
  else if (a === 'confirmShare' && S.modal?.handoffDay===utcDay()) dailyAction('share',{method:'confirmed'},S.modal.handoffDay);
  else if (a === 'peek' && S.modal?.type==='wish' && peekStatus()==='ready') dailyAction('peek',{id:S.modal.id},S.peek.day);
  else if (a === 'poster') { S.posterView = true; render(); }
  else if (a === 'backShare') { S.posterView = false; render(); }
  else if (a === 'sharePoster') { nativeShare(true); }
  else if (a === 'sendWish') { if (S.visitor && !DEMO) return toast(t('previewOnly')); pick.orn = ORN[0].id; pick.anon = false; S.modal = { type:'sendWish' }; render(); }
  else if (a === 'peekTree') { S.viewing = null; S.tab = 'my'; render(); }
  else if (a === 'create') { pick.tier = S.tier; S.modal = { type:'create' }; render(); }
  else if (a === 'saveCreate') saveCreatedTree(el);
  else if (a === 'endTrial') { delete S.modal.trial; render(); }
  else if (a === 'close') {
    const closed=S.modal;
    S.modal = closed?.previous || null; S.posterView = false; render();
    if (['language','gift'].includes(closed?.type)) {
      const selector=closed.type==='gift'?'[data-act="gift"]':'[data-act="lang"]';
      ($('.x-sheet '+selector)||$(selector))?.focus({preventScroll:true});
    }
    if (Net.on && !S.revealed && (untilChristmas() <= 0 || S.peek?.day!==utcDay())) netPoll();
  }
  else if (a === 'submitWish') submitWish(el);
  else if (a === 'visitor') { S.visitor = true; S.modal = null; S.posterView = false; S.tab = 'my'; save(); render(); }
  else if (a === 'copyLink') shareCopy(shareUrl(), t('copiedLink'));
  else if (a === 'copyText') shareCopy(shareMsg() + ' ' + shareUrl(), t('copiedText'));
  else if (a === 'copyCode') copy(S.code, t('treeCodeCopied'));
  else if (a === 'nativeShare') nativeShare(false);
  else if (a === 'savePoster') savePoster();
  else if (a === 'remind') downloadCalendar();
  else if (a === 'visitCode') {
    const code = $('#visitCode').value.trim().toUpperCase().replace(/[\s-]/g,'');
    if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) return toast(t('missingTree'));
    // Keep the welfare owner's tab and scoped cookie when visiting by tree code.
    if (welfareTree) return visitTree(code);
    location.assign(PAGE + '?view=visitor&code=' + code + '&lang=' + S.lang);
  }
  else if (a === 'recover') { S.modal = {type:'recover'}; render(); }
  else if (a === 'findTree') recoverTree();
  else if (a === 'showKey') showRecoveryKey(el);
}
function drawPoster(){
  const c = $('#poster'); if(!c) return; const x = c.getContext('2d'); const th = tier();
  const g = x.createLinearGradient(0,0,0,960); g.addColorStop(0, th.bg); g.addColorStop(1,'#020604'); x.fillStyle=g; x.fillRect(0,0,720,960);
  const beam = x.createRadialGradient(360,-40,10,360,300,520); beam.addColorStop(0, th.sp1); beam.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=beam; x.fillRect(0,0,720,960);
  const img = new Image(), cap = new Image();
  img.src = treePreview(th); cap.src = topperUrl();
  Promise.all([img.decode(),cap.decode()]).then(() => {
    const h=600, w=h*img.width/img.height;
    x.drawImage(img, 360-w/2, 150, w, h);
    x.drawImage(cap, 321, 189, 78, 78);
    x.textAlign='center'; x.fillStyle=th.accent; x.font='700 46px "Cormorant Garamond", Georgia, serif'; x.fillText(treeTitle(S.name, true), 360, 820, 670);
    x.fillStyle='rgba(255,255,255,.85)'; x.font='500 22px system-ui, sans-serif'; x.fillText(t('scanWish'), 360, 862, 660);
    x.fillStyle='rgba(255,255,255,.6)'; x.font='500 18px system-ui, sans-serif'; x.fillText(t('treeCode')+' '+fmtCode(S.code), 360, 900, 660);
    x.fillStyle='rgba(255,255,255,.7)'; x.font='600 18px system-ui, sans-serif'; x.fillText('✦  ✦  ✦', 360, 936);
    try {
      const qr = qrcode(0, 'M'); qr.addData(shareUrl()); qr.make();
      const modules = qr.getModuleCount(), size = 4, pad = 4, side = (modules + 2*pad)*size;
      const left = c.width - side - 24, top = 24;
      x.fillStyle = '#fff'; x.fillRect(left, top, side, side);
      x.fillStyle = '#111';
      for (let row=0; row<modules; row++) for (let col=0; col<modules; col++) {
        if (qr.isDark(row,col)) x.fillRect(left+(col+pad)*size,top+(row+pad)*size,size,size);
      }
      if (c.isConnected) $$('[data-act="savePoster"], [data-act="sharePoster"]').forEach(b => b.disabled=false);
    } catch (_) { if (c.isConnected) toast(t('posterFailed')); }
  }).catch(() => { if (c.isConnected) toast(t('posterFailed')); });
}
let bells, bellLoop;
async function toggleMusic() {
  if (S.music) {
    S.music = false; clearInterval(bellLoop); await bells.suspend(); render(); return;
  }
  try {
    bells ||= new (window.AudioContext || window.webkitAudioContext)();
    await bells.resume();
    const play = () => {
      if (document.hidden || !S.music) return;
      [659.25, 783.99, 587.33, 523.25].forEach((hz,i) => {
        const start = bells.currentTime + i * 0.5;
        const tone = bells.createOscillator(), gain = bells.createGain();
        tone.frequency.value = hz; gain.gain.setValueAtTime(0.001,start);
        gain.gain.exponentialRampToValueAtTime(0.055,start+0.02);
        gain.gain.exponentialRampToValueAtTime(0.001,start+0.85);
        tone.connect(gain).connect(bells.destination);
        tone.onended = () => { tone.disconnect(); gain.disconnect(); };
        tone.start(start); tone.stop(start+0.86);
      });
    };
    clearInterval(bellLoop); S.music = true; play(); bellLoop = setInterval(play,4000); render();
  } catch (_) { toast(t('audioUnavailable')); }
}
function downloadCalendar() {
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//'+BRAND.name+'//Christmas//EN','BEGIN:VEVENT',
    'UID:'+PRODUCT+'-christmas-2026@christmas.novelflow.top','DTSTAMP:20261201T000000Z','DTSTART:20261225T000000Z',
    'DURATION:PT15M','SUMMARY:' + t('calendarTitle'),'URL:' + new URL(PAGE, location.href).href,
    'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:' + t('calendarTitle'),
    'END:VALARM','END:VEVENT','END:VCALENDAR',''];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], {type:'text/calendar;charset=utf-8'}));
  const link = document.createElement('a'); link.href=url; link.download='christmas-2026.ics'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function sparkles(){
  const box = $('#sparkles'); if(!box) return; const th = tier(); let h='';
  for (let i=0;i<14;i++){ const l=6+Math.random()*88, tp=8+Math.random()*66, s=5+Math.random()*6, d=Math.random()*4;
    h += `<i class="x-spark" style="left:${l}%;top:${tp}%;width:${s}px;height:${s}px;color:${i%3?th.accent:'#ffffff'};animation-delay:${d}s"></i>`; }
  box.innerHTML = h;
}
function danmaku(){
  const box = $('#danmaku'); if(!box) return; box.innerHTML='';
  const lines = viewTree().wishes.slice(0,20).map(w => t('hungOrnament',{name:senderName(w.from),ornament:ornName(w.orn)}));
  lines.forEach((l,i) => { const el = document.createElement('div'); el.className='x-dm'; el.style.top = (i*38 % 120)+'px'; el.style.animationDelay = (i*2.4)+'s'; el.textContent = '🎁 '+l; box.appendChild(el); el.addEventListener('animationend', () => el.remove(), {once:true}); });
}
function drawSnow(){
  const c = $('#snow'); if(!c) return; const x = c.getContext('2d'); let w=c.width=c.clientWidth, h=c.height=c.clientHeight;
  const flakes = Array.from({length:Math.min(120,Math.round(w*h/11000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.9+.5,s:Math.random()*.5+.2,d:Math.random()*6.28,o:Math.random()*.55+.2}));
  let raf; (function tick(){ x.clearRect(0,0,w,h); for(const f of flakes){ f.y+=f.s; f.x+=Math.sin(f.d+=.01)*.25; if(f.y>h){f.y=-4;f.x=Math.random()*w;} x.beginPath(); x.arc(f.x,f.y,f.r,0,6.283); x.fillStyle=`rgba(255,255,255,${f.o})`; x.fill(); } raf=requestAnimationFrame(tick); })();
  const resized = () => { w=c.width=c.clientWidth; h=c.height=c.clientHeight; };
  window.addEventListener('resize', resized);
  stopSnow = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resized); };
}
async function start(){
  try { await localization.activate(S.lang); }
  catch (_) {
    $('#root').replaceChildren();
    const retry = document.createElement('button'); retry.className='x-btn'; retry.textContent='↻'; retry.setAttribute('aria-label','Retry'); retry.onclick=start; $('#root').append(retry);
    return;
  }
  await apiBoot();
}
start();
window.addEventListener('pageshow', event=>{ if (event.persisted && !DEMO) location.reload(); });
document.addEventListener('visibilitychange', netPoll);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (dressing() || ['language','gift'].includes(S.modal?.type))) act('close'); });
setInterval(netPoll, 30000);
})();
