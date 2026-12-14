'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const root = path.join(__dirname, '../dist');
const html = ['index.html','novelflow.html','earnnovel.html','novelvio.html','assets/activity.js'].map(name=>fs.readFileSync(path.join(root,name),'utf8')).join('\n');

test('shipped browser scripts parse and local asset references resolve', () => {
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(inline.length);
  for (const [,source] of inline) new vm.Script(source, {filename:'index.html'});
  const files = fs.readdirSync(path.join(root,'assets'),{recursive:true});
  for (const name of files.filter(name => name.endsWith('.js'))) {
    new vm.Script(fs.readFileSync(path.join(root,'assets',name),'utf8'),{filename:name});
  }
  for (const [,asset,version] of html.matchAll(/['"](assets\/[a-zA-Z0-9_./-]+\.(?:css|webp|js|woff2))(?:\?v=([0-9a-f]+))?['"]/g)) {
    const file = path.join(root,asset);
    assert.ok(fs.existsSync(file), asset);
    if (version) assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,version.length),version,asset);
  }
});

test('ranking previews contain no hard-coded letters or inline reading controls', () => {
  const source = fs.readFileSync(path.join(root,'assets/activity.js'),'utf8');
  assert.doesNotMatch(source,/WISH_EXAMPLES|rank-snippet|example-letters|I still have the little paper star/);
  assert.match(source,/data-visit-tree/);
});

test('tree settings and sharing ship without calendar downloads or friend-code controls', () => {
  const scripts=html+fs.readFileSync(path.join(root,'assets/novelflow.js'),'utf8');
  assert.doesNotMatch(scripts,/downloadCalendar|BEGIN:VCALENDAR|\.ics\b|data-act="remind"|friend[-_]?code|data-copy-friend|data-save-code/i);
  assert.match(html,/data-act="copyCode"/);
  assert.match(html,/data-act="showKey"/);
});

test('the root page and the original NovelFlow URL ship the same scripts, styles and link previews', () => {
  const read = name => fs.readFileSync(path.join(root,name),'utf8').replace(/<script>[\s\S]*?<\/script>\s*/g,'');
  assert.equal(read('index.html'),read('novelflow.html'));
});

test('social previews are neutral even before the EarnNovel short-link redirect', () => {
  for (const [page,brand] of [['index','NovelFlow'],['novelflow','NovelFlow'],['earnnovel','EarnNovel'],['novelvio','Novelvio']]) {
    const head = fs.readFileSync(path.join(root,page+'.html'),'utf8').split('</head>')[0];
    const meta = key => head.match(new RegExp('(?:name|property)="'+key+'" content="([^"]+)"'))?.[1];
    assert.equal(meta('referrer'),'no-referrer');
    assert.equal(meta('og:site_name'),'Christmas Wishes');
    assert.doesNotMatch(meta('og:title')+meta('og:description'),/novelflow|earnnovel|novelvio/i);
    assert.equal(meta('og:image:width'),'1200');
    assert.equal(meta('og:image:height'),'630');
    assert.equal(meta('twitter:title'),meta('og:title'));
    assert.equal(meta('twitter:card'),'summary_large_image');
    assert.equal(meta('twitter:image'),meta('og:image'));
    const image = new URL(meta('og:image'));
    assert.equal(image.href,'https://christmas.novelflow.top/assets/gen/wishes-'+(brand==='EarnNovel'?'red':brand==='Novelvio'?'fox':'blue')+'.jpg');
    const bytes = fs.readFileSync(path.join(root,image.pathname));
    assert.equal(bytes.readUInt16BE(0),0xffd8);
    assert.ok(bytes.length < 180*1024);
  }
});

test('the stylesheet serves real WOFF2 files for every declared font subset', () => {
  const css = fs.readFileSync(path.join(root, 'assets/vendor/any.css'), 'utf8');
  const fonts = [...css.matchAll(/url\(\.\.\/fonts\/([^)]*)\)/g)];
  assert.ok(fonts.length);
  for (const [,name] of fonts) {
    const bytes = fs.readFileSync(path.join(root,'assets/fonts',name));
    assert.equal(bytes.toString('ascii',0,4),'wOF2',name);
    assert.equal(bytes.readUInt32BE(8),bytes.length,name);
  }
});

test('a sharing QR can be generated locally for the public invitation', () => {
  const browser = {};
  vm.runInNewContext(fs.readFileSync(path.join(root,'assets/vendor/qrcode.js'),'utf8'), browser);
  const qr = browser.qrcode(0,'M');
  qr.addData('https://christmas.novelflow.top/?view=visitor&code=ABCD2345');
  qr.make();
  assert.ok(qr.getModuleCount() >= 21);
  assert.equal(qr.isDark(0,0), true);
});

test('all entry points show the same English tab title even before JavaScript loads',()=>{
  for (const entry of ['index.html','novelflow.html','earnnovel.html','novelvio.html']) {
    const source=fs.readFileSync(path.join(root,entry),'utf8');
    assert.match(source,/<title>Christmas Tree<\/title>/);
    assert.match(source,/<html lang="en" translate="no">/);
    assert.match(source,/name="google" content="notranslate"/);
  }
});

test('the dynamically loaded tree engine is cache-busted with its current digest',()=>{
  const activity=fs.readFileSync(path.join(root,'assets/activity.js'),'utf8');
  const digest=createHash('sha256').update(fs.readFileSync(path.join(root,'assets/tree3d.js'))).digest('hex').slice(0,10);
  assert.ok(activity.includes('assets/tree3d.js?v='+digest));
});

test('NovelFlow invitations keep both store choices attributed separately from the reading gift', () => {
  const script = fs.readFileSync(path.join(root,'assets/novelflow.js'),'utf8');
  const stores = [
    ['vjx764','AppStore','6b1fb383342b3dc09ec93898','dbd9ff252360945aa020d8ec4184f4fd','https://apps.apple.com/app/id1627205148'],
    ['Xx17KC','GooglePlay','6b1fb3844c152313b4398f28','76d100c8fdb1f3c5234cc8ad8b55f015','https://play.google.com/store/apps/details?id=com.rnovel.android.app']
  ];
  for (const [userAgent,maxTouchPoints,native] of [
    ['Macintosh',0,-1],['iPhone',5,0],['Macintosh',5,0],['Android',5,1],['Windows',0,-1]
  ]) {
    const window = {};
    vm.runInNewContext(script,{window,navigator:{userAgent,maxTouchPoints},URL,URLSearchParams});
    const brand = window.christmasBrand;
    assert.equal(brand.readingGift.url,'https://social.novelplatform.vip/s/JN9af8');
    assert.equal(brand.invitation({owner:true}),'');
    const dialog = brand.invitation({owner:false,t:key=>key});
    const links = [...dialog.matchAll(/href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
    assert.equal(links.length,2);
    stores.forEach(([slug,name,id,group,destination],i)=>{
      if (native === i) return assert.equal(links[i],'https://social.novelplatform.vip/s/'+slug);
      const url = new URL(links[i]);
      assert.equal(url.origin+url.pathname,'https://novelflow.onelink.me/fOLw');
      const campaign = 'NovelFlow_SocialMedia_web_novelflow-christmas-xujt';
      assert.deepEqual(Object.fromEntries(url.searchParams),{
        pid:'SocialMedia',af_channel:'SocialMedia',af_xp:'custom',
        c:campaign,af_c:campaign,af_c_id:'6b1f9797af4c82cf21be4bc3',
        af_ad:'NovelFlow-Christmas-Tree-Invite-'+name+'-2026',af_ad_id:id,af_adset_id:group,
        af_web_dp:destination,af_r:destination,af_param_forwarding:'false'
      });
    });
  }
});
