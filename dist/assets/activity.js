(() => {
'use strict';
/* ================= 数据 ================= */
const Q = new URLSearchParams(location.search);
const DEMO = location.protocol === 'file:' || Q.get('offline') === '1';
const BRAND = window.christmasBrand;
const PRODUCT = BRAND.id;
const PAGE = PRODUCT + '.html';
const KEY = (DEMO ? 'xmasAny.demo.v3' : 'xmasAny.v3') + (PRODUCT === 'novelflow' ? '' : '.' + PRODUCT);
const TIERS = [
  { id:'2d-cozy', lv:1, level:1, style:'cozy', dim:'3D', name:{en:'Cozy Sketch Pine',zh:'暖屋手绘松'}, cost:0, img:'assets/gen/tree-forest-trim.webp', bg:'#05150E', top:['#04120C',.9,.45], nav:'#061810', navBorder:'rgba(230,199,139,.25)', accent:'#F2D399', accentBorder:'rgba(230,199,139,.35)', diamond:'#F2D399', sp1:'rgba(255,236,179,.28)', sp2:'rgba(134,239,172,.12)', card:'rgba(8,31,21,.9)' },
  { id:'2d-snowy', lv:2, level:1, style:'snowy', dim:'3D', name:{en:'Snowy Candy Fir',zh:'雪夜糖霜杉'}, cost:0, img:'assets/gen/tree-snow-trim.webp', bg:'#061325', top:['#051020',.9,.45], nav:'#07162B', navBorder:'rgba(186,230,253,.25)', accent:'#F5DEB3', accentBorder:'rgba(186,230,253,.35)', diamond:'#F5DEB3', sp1:'rgba(224,242,254,.30)', sp2:'rgba(253,224,71,.13)', card:'rgba(9,28,54,.9)' },
  { id:'3d-crystal', lv:3, level:2, style:'crystal', dim:'3D', name:{en:'Starlit Glade 3D',zh:'星光林间 3D'}, cost:3, img:'assets/gen/any-tree-natural.webp', bg:'#040C09', top:['#040C09',.9,.45], nav:'#061510', navBorder:'rgba(240,206,139,.30)', accent:'#F3D79B', accentBorder:'rgba(240,206,139,.40)', diamond:'#F3D79B', sp1:'rgba(255,240,186,.35)', sp2:'rgba(60,163,122,.17)', card:'rgba(9,32,24,.9)' },
  { id:'3d-aurora', lv:4, level:2, style:'aurora', dim:'3D', name:{en:'Winter Aurora 3D',zh:'冬日极光 3D'}, cost:3, img:'assets/gen/any-tree-aurora.webp', bg:'#040914', top:['#040914',.9,.45], nav:'#071326', navBorder:'rgba(139,185,225,.30)', accent:'#DEF6FF', accentBorder:'rgba(139,185,225,.40)', diamond:'#91D7FF', sp1:'rgba(222,246,255,.35)', sp2:'rgba(57,126,211,.20)', card:'rgba(10,27,51,.9)' },
  { id:'3d-ruby', lv:5, level:3, style:'ruby', dim:'3D', name:{en:'Candy Workshop',zh:'糖果工坊'}, cost:8, img:'assets/gen/tree-lavender-trim.webp', bg:'#11060D', top:['#11060D',.9,.45], nav:'#1D0B16', navBorder:'rgba(255,148,184,.30)', accent:'#FFDCA9', accentBorder:'rgba(255,148,184,.40)', diamond:'#FF94B8', sp1:'rgba(255,220,169,.34)', sp2:'rgba(177,69,104,.22)', card:'rgba(39,16,30,.9)' },
  { id:'3d-golden', lv:6, level:3, style:'golden', dim:'3D', name:{en:'Royal Amber 3D',zh:'琥珀金 3D'}, cost:8, img:'assets/gen/any-tree-gold.webp', bg:'#0D0604', top:['#0D0604',.9,.45], nav:'#1A0D07', navBorder:'rgba(255,196,93,.35)', accent:'#FFE2A0', accentBorder:'rgba(255,196,93,.45)', diamond:'#FFC45D', sp1:'rgba(255,226,160,.38)', sp2:'rgba(203,116,37,.22)', card:'rgba(36,19,10,.9)' },
  { id:'3d-cosmos', lv:7, level:4, style:'cosmos', dim:'3D', name:{en:'Marshmallow Dream',zh:'棉花糖梦境'}, cost:15, img:'assets/gen/dmt-tree-ice.webp', bg:'#0B0817', top:['#0B0817',.9,.45], nav:'#161029', navBorder:'rgba(245,127,255,.30)', accent:'#F8DBFF', accentBorder:'rgba(216,180,254,.40)', diamond:'#F8DBFF', sp1:'rgba(248,219,255,.35)', sp2:'rgba(155,96,197,.22)', card:'rgba(31,21,56,.9)' },
  { id:'3d-inverted', lv:8, level:4, style:'inverted', dim:'3D', name:{en:'Upside-Down Tree',zh:'倒挂圣诞树'}, cost:15, img:'assets/gen/dmt-tree-forest.webp', bg:'#071426', top:['#071426',.9,.45], nav:'#0D1E36', navBorder:'rgba(240,188,134,.30)', accent:'#FFE6B9', accentBorder:'rgba(240,188,134,.40)', diamond:'#FFE6B9', sp1:'rgba(255,230,185,.34)', sp2:'rgba(87,118,174,.22)', card:'rgba(19,41,71,.9)' },
  { id:'3d-puppy', lv:9, level:5, style:'puppy', dim:'3D', name:{en:'Cuddle Pup Tree',zh:'毛绒小狗树'}, cost:25, img:'assets/gen/tree-gold-trim.webp', bg:'#180F1E', top:['#180F1E',.9,.45], nav:'#25172D', navBorder:'rgba(245,190,215,.30)', accent:'#FFDFD6', accentBorder:'rgba(245,190,215,.40)', diamond:'#FFBBC4', sp1:'rgba(255,223,214,.35)', sp2:'rgba(182,93,148,.22)', card:'rgba(49,30,59,.9)' },
  { id:'3d-prism', lv:10, level:5, style:'prism', dim:'3D', name:{en:'Prismatic Lights',zh:'棱镜光树'}, cost:25, img:'assets/gen/any-tree-natural.webp', bg:'#040B14', top:['#040B14',.9,.45], nav:'#071622', navBorder:'rgba(131,197,200,.35)', accent:'#C2FCF0', accentBorder:'rgba(118,219,251,.45)', diamond:'#C2FCF0', sp1:'rgba(194,252,240,.36)', sp2:'rgba(197,162,255,.22)', card:'rgba(11,34,48,.9)' },
];
const LEVELS = [
  { lv:1, need:0,  name:{en:'Free', zh:'免费档'} },
  { lv:2, need:3,  name:{en:'Starter', zh:'第二档'} },
  { lv:3, need:8,  name:{en:'Starlight', zh:'星光档'} },
  { lv:4, need:15, name:{en:'Super', zh:'第四档'} },
  { lv:5, need:25, name:{en:'Santa', zh:'圣诞老人'} },
];
const levelOf = id => LEVELS.find(l => l.lv === ((TIERS.find(x => x.id === id) || {}).level || 1)) || LEVELS[0];
const SOCIAL = [
  { k:'whatsapp', label:'WhatsApp', bg:'#25D366', icon:'<svg viewBox="0 0 24 24" class="h-5 w-5 fill-current"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2z"/></svg>' },
  { k:'x', label:'X', bg:'#111111', icon:'<svg viewBox="0 0 24 24" class="h-4 w-4 fill-current"><path d="M18.2 2.25h3.3l-7.2 8.26 8.5 11.24h-6.6l-5.2-6.82-5.9 6.82H1.8l7.7-8.9L1.4 2.25h6.8l4.7 6.2 5.3-6.2z"/></svg>' },
  { k:'facebook', label:'Facebook', bg:'#1877F2', icon:'<svg viewBox="0 0 24 24" class="h-5 w-5 fill-current"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.3-.04-1.3-.13-2.45-.13-2.42 0-4.08 1.48-4.08 4.2v2.23H7.5V14h2.67v8h3.33z"/></svg>' },
  { k:'threads', label:'Threads', bg:'#000000', icon:'<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current" stroke-width="2"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm0 0c0 2.5 1.5 4 3.5 4 2 0 3.5-1.6 3.5-4.5C23 6.5 19.5 3 12 3S1 6.5 1 12s4.5 9 11 9c2.6 0 4.6-.8 6-2"/></svg>' },
];
const ROTATE_MIN_LEVEL = 1;   /* 所有等级都可 360° 旋转 */
const LOOKS = {
  topper: { name:{en:'Topper',zh:'树顶'}, opts:[
    { id:'star', asset:'orn-star', name:{en:'Star',zh:'星星'} },
    { id:'flake', asset:'orn-snowflake', name:{en:'Snowflake',zh:'雪花'} },
    { id:'bell', asset:'orn-bell', name:{en:'Bell',zh:'铃铛'} },
    { id:'angel', asset:'orn-angel', name:{en:'Angel',zh:'天使'} },
    { id:'reindeer', asset:'orn-reindeer', name:{en:'Reindeer',zh:'驯鹿'} },
    { id:'wreath', asset:'orn-wreath', name:{en:'Wreath',zh:'花环'} },
    { id:'bauble', asset:'orn-bauble', name:{en:'Bauble',zh:'红球'} },
    { id:'candy', asset:'orn-candy', name:{en:'Candy Cane',zh:'拐杖糖'} },
    { id:'gingerbread', asset:'orn-gingerbread', name:{en:'Gingerbread',zh:'姜饼人'} },
    { id:'mitten', asset:'orn-mitten', name:{en:'Mitten',zh:'手套'} },
    { id:'sock', asset:'orn-sock', name:{en:'Stocking',zh:'圣诞袜'} },
    { id:'gift', asset:'orn-gift', name:{en:'Gift',zh:'礼盒'} } ] },
  lights: { name:{en:'Lights',zh:'灯光'}, opts:[
    { id:'auto', name:{en:'Tree Default',zh:'跟随树款'} },
    { id:'warm', color:'#ffd98a', name:{en:'Warm',zh:'暖白'} },
    { id:'gold', color:'#ffc94a', name:{en:'Gold',zh:'金'} },
    { id:'ice', color:'#bfe9ff', name:{en:'Ice',zh:'冰蓝'} },
    { id:'mint', color:'#8ef0c8', name:{en:'Mint',zh:'薄荷'} },
    { id:'pink', color:'#ff9ec4', name:{en:'Pink',zh:'粉'} },
    { id:'violet', color:'#b79bff', name:{en:'Violet',zh:'紫'} },
    { id:'red', color:'#ff6b6b', name:{en:'Red',zh:'红'} },
    { id:'candy', candy:true, name:{en:'Candy',zh:'彩灯'} },
    { id:'off', off:true, name:{en:'Off',zh:'关灯'} } ] },
  gifts: { name:{en:'Gifts',zh:'礼物'}, opts:[
    { id:'auto', name:{en:'Tree Default',zh:'跟随树款'} },
    { id:'ice', paper:['#e4eefc','#9db9e6','#5b86bd','#cfe0f7'], ribbon:'#f0bc86', name:{en:'Ice',zh:'冰蓝'} },
    { id:'red', paper:['#f7d9d9','#d9534f','#b23a3a','#f3e2c9'], ribbon:'#f6d98a', name:{en:'Classic',zh:'红金'} },
    { id:'mint', paper:['#e6fff6','#8fe0c0','#4fae93','#d9f7ec'], ribbon:'#ffffff', name:{en:'Mint',zh:'薄荷'} },
    { id:'pink', paper:['#fff0f6','#f3a9c8','#c9729a','#ffe2ec'], ribbon:'#ffffff', name:{en:'Pink',zh:'粉'} },
    { id:'gold', paper:['#fff6dc','#e8c15a','#b98a2a','#f6e6b8'], ribbon:'#fff8e6', name:{en:'Gold',zh:'金'} },
    { id:'violet', paper:['#f3e9ff','#c79df0','#8f6ad6','#e2d0ff'], ribbon:'#fff1d6', name:{en:'Violet',zh:'紫'} },
    { id:'silver', paper:['#ffffff','#dfe6ee','#b8c4d0','#f4f7fa'], ribbon:'#d9534f', name:{en:'Silver',zh:'银白'} },
    { id:'kraft', paper:['#e9cfa8','#c99a62','#a8763f','#f1dfc2'], ribbon:'#d9534f', name:{en:'Kraft',zh:'牛皮纸'} },
    { id:'midnight', paper:['#2b3a67','#1f2a4d','#3c4f86','#26335c'], ribbon:'#f2c35a', name:{en:'Midnight',zh:'午夜蓝'} } ] },
  ribbon: { name:{en:'Ribbon',zh:'彩带'}, opts:[
    { id:'none', none:true, name:{en:'None',zh:'不加'} },
    { id:'gold', color:'#f2c35a', name:{en:'Gold',zh:'金'} },
    { id:'red', color:'#e5484d', name:{en:'Red',zh:'红'} },
    { id:'silver', color:'#e8eef7', name:{en:'Silver',zh:'银'} },
    { id:'ice', color:'#8fd3ff', name:{en:'Ice',zh:'冰蓝'} },
    { id:'pink', color:'#ff9ec4', name:{en:'Pink',zh:'粉'} },
    { id:'mint', color:'#7fe3c0', name:{en:'Mint',zh:'薄荷'} },
    { id:'violet', color:'#b79bff', name:{en:'Violet',zh:'紫'} } ] },
  scene: { name:{en:'Scene',zh:'场景'}, opts:[
    { id:'auto', name:{en:'Tree Default',zh:'跟随树款'} },
    { id:'night', bg:'#061325', top:['#051020',.9,.45], nav:'#07162B', navBorder:'rgba(186,230,253,.16)', accent:'#9fd8f0', sp1:'#2a4a7a', sp2:'#0a1a33', card:'rgba(255,255,255,.06)', diamond:'#9fd8f0', name:{en:'Night',zh:'夜空'} },
    { id:'glade', bg:'#05150E', top:['#04120C',.9,.45], nav:'#061810', navBorder:'rgba(230,199,139,.18)', accent:'#f0ce8b', sp1:'#1f6b52', sp2:'#0a2a1e', card:'rgba(255,255,255,.06)', diamond:'#f0ce8b', name:{en:'Glade',zh:'林间'} },
    { id:'dusk', bg:'#1a0f0a', top:['#120a06',.9,.45], nav:'#24140c', navBorder:'rgba(240,196,138,.18)', accent:'#f0c48a', sp1:'#7a4a22', sp2:'#2a160a', card:'rgba(255,255,255,.06)', diamond:'#f0c48a', name:{en:'Dusk',zh:'暖屋'} },
    { id:'rose', bg:'#1a0b14', top:['#12070e',.9,.45], nav:'#24101c', navBorder:'rgba(255,158,196,.18)', accent:'#ff9ec4', sp1:'#7a2a4a', sp2:'#2a0a18', card:'rgba(255,255,255,.06)', diamond:'#ff9ec4', name:{en:'Rose',zh:'玫瑰'} },
    { id:'violet', bg:'#120a24', top:['#0b0617',.9,.45], nav:'#1a1030', navBorder:'rgba(201,166,245,.18)', accent:'#c9a6f5', sp1:'#4a2a7a', sp2:'#1a0a33', card:'rgba(255,255,255,.06)', diamond:'#c9a6f5', name:{en:'Violet',zh:'星夜'} },
    { id:'aurora', bg:'#031a1c', top:['#021314',.9,.45], nav:'#062224', navBorder:'rgba(126,231,196,.18)', accent:'#7ee7c4', sp1:'#1f7a6e', sp2:'#062a2a', card:'rgba(255,255,255,.06)', diamond:'#7ee7c4', name:{en:'Aurora',zh:'极光'} },
    { id:'ember', bg:'#1c0a06', top:['#140603',.9,.45], nav:'#281008', navBorder:'rgba(255,170,120,.18)', accent:'#ffb38a', sp1:'#8a3418', sp2:'#2a0e06', card:'rgba(255,255,255,.06)', diamond:'#ffb38a', name:{en:'Ember',zh:'篝火'} },
    { id:'ocean', bg:'#041226', top:['#030d1c',.9,.45], nav:'#061830', navBorder:'rgba(120,180,255,.18)', accent:'#7fb8ff', sp1:'#1f4a8a', sp2:'#06162e', card:'rgba(255,255,255,.06)', diamond:'#7fb8ff', name:{en:'Ocean',zh:'深海'} } ] },
};
const PEOPLE = [
  { name:'My Tree', tier:'3d-prism', wishes:7249, points:30, list:[ {from:'Linh', orn:'orn-bell', text:'May every wish you made this year come true.'}, {from:'Hana', orn:'orn-sock', text:'Same place next Christmas, deal?'}, {from:'Carlos', orn:'orn-candy', text:'I hid something under the tree for you.'} ] },
  { name:'Hana', tier:'3d-aurora', wishes:6984, points:20, list:[ {from:'Linh', orn:'orn-wreath', text:'Thanks for always listening.'}, {from:'Sofía', orn:'orn-star', text:'Merry Christmas from across the ocean!'}, {from:'Secret Santa', orn:'orn-mitten', text:'Guess who this is.'} ] },
  { name:'Carlos', tier:'3d-golden', wishes:6000, points:12, list:[ {from:'Hana', orn:'orn-gingerbread', text:'You owe me a cookie.'}, {from:'Linh', orn:'orn-bauble', text:'Have a golden new year.'} ] },
  { name:'Linh', tier:'3d-crystal', wishes:5996, points:9, list:[ {from:'Carlos', orn:'orn-reindeer', text:'Run faster than the reindeer!'}, {from:'Hana', orn:'orn-angel', text:'Wishing you peace and quiet this year.'} ] },
  { name:'Sofía', tier:'3d-cosmos', wishes:4674, points:14, list:[ {from:'My Tree', orn:'orn-gift', text:'Open this one last.'}, {from:'Linh', orn:'orn-snowflake', text:'Stay cool, stay sweet.'} ] },
];
const ORN = [
  { id:'orn-bauble', en:'Ruby Bauble', zh:'红宝石球' }, { id:'orn-bell', en:'Golden Bell', zh:'金色铃铛' },
  { id:'orn-candy', en:'Candy Cane', zh:'拐杖糖' }, { id:'orn-gingerbread', en:'Gingerbread', zh:'姜饼人' },
  { id:'orn-sock', en:'Xmas Stocking', zh:'圣诞袜' }, { id:'orn-gift', en:'Emerald Gift', zh:'祖母绿礼盒' },
  { id:'orn-star', en:'Golden Star', zh:'金色星星' }, { id:'orn-mitten', en:'Snowflake Mitten', zh:'雪花手套' },
  { id:'orn-wreath', en:'Pine Wreath', zh:'松枝花环' }, { id:'orn-snowflake', en:'Ice Snowflake', zh:'冰晶雪花' },
  { id:'orn-angel', en:'Golden Angel', zh:'金色天使' }, { id:'orn-reindeer', en:'Reindeer', zh:'驯鹿' },
];
const I18N = {
  en: { prevLetter:'Previous letter', nextLetter:'Next letter', wishFirst:'Your wish gave {name} one Star.', wishAgain:'Your wish is on {name}’s tree. Each friend gives one Star.', missingTree:'Tree not found. Check the eight-character code with your friend.', visitFriend:'Visit a friend by tree code', previewOnly:'This is your visitor preview. Send the link to a friend to receive a wish.', copyFailed:'Copy failed. Select and copy the link manually.', posterFailed:'The poster could not be created. Reopen it to retry.', calendar:'Add opening day to calendar', calendarTitle:'Open your Christmas letters', settings:'Tree settings', navMy:'My Tree', navWishes:'Wishes', navRanking:'Ranking', rotateHint:'Drag or swipe to rotate 360°', ownersTree:'{name}’s Christmas Tree', countdown:'Christmas in {d}d {h}h {m}m', stats:'Wishes: {wishes} · Stars: {pts}', danmakuOn:'Danmaku On', danmakuOff:'Danmaku Off', inviteCta:'Invite Friends to Send Wishes', sendWishCta:'Send Wishes to {name}', createTreeBtn:'Create My Tree (Free)', currentStyle:'Current Style: {name}', currentStars:'Current Stars: {pts}', starEarnTip:'Each friend who leaves a wish adds one star. Stars unlock more tree styles.', wishesTitle:'Wishes', tabReceived:'Received ({count})', tabSent:'Sent ({count})', rankingTitle:'Ranking', rankGlobal:'Global Ranking', rankCircle:'Friends Circle', rankDesc:'Ranked by wishes received. Tap any entry to view their tree.', rankEmpty:'No trees on the board yet. Share your link to get the first wish!', myRank:'My Ranking', rankNumber:'Rank #{rank}', wishesAndPts:'{wishes} wishes',
    shareOwnersTreeTitle:'Share {name}’s tree', treeReadyGuide:'Invite friends to decorate your tree with wishes.', shareInviteText:'{name} invites you to leave a wish and decorate the Christmas tree!', sharePageDesc:'It’s Christmas again—leave the words you want to say to me.', copyLink:'Copy Link', shareActionBtn:'Share', posterBtn:'Poster', savePosterBtn:'Save Poster', backToShareBtn:'Back', copiedLink:'Link copied!', copiedText:'Invite message copied!', unlockByShare:'Share once to social media to unlock early viewing of all wishes', unlockedToast:'Unlocked! You can read all wishes early.',
    sendWishTitle:'Send Ornament & Wish', pickOrnament:'Choose a Christmas Ornament', yourWish:'Your Christmas Blessing', yourWishPh:'Write a warm Christmas wish...', yourName:'Your name (required)', anonymous:'Anonymous', signed:'Signed', submitWish:'Hang on Tree', wishSent:'Wish hung! +{pts} Star for {name}', wishSuccessTitle:'Wish Hung on the Tree!', wishSuccessDesc:'Your gift is now on {name}’s tree (+{pts} Star)! Your secret wish unlocks on Dec 25.', wishSuccessInvite:'Plant your own free Christmas tree now and collect secret wishes from friends!', stayOnTree:'Stay on This Tree', backToMyTree:'My Tree',
    customizeTitle:'Tree styles', freeTag:'Free', inUseTag:'Active', unlockedTag:'Unlocked', pointsUnlock:'{pts} Stars', equipBtn:'Equip This Tree', lockedNeed:'Need {pts} Stars',
    switchTreeHelp:'This browser will switch to the tree you recover. Keep the current tree’s code and private key if you want to switch back.', noReceived:'Invite a friend to hang the first wish on your tree.', noSent:'Wishes you leave on friends’ trees will appear here.', guestIntro:'You can start without signing in. This browser remembers your tree.', haveTree:'Already have a tree? Recover it', saveTreeChanges:'Save changes', treeCode:'Tree Code', treeCodeTip:'Share the tree code with friends. Keep your recovery key private.', editTree:'Edit name and tree', recoveryKey:'Private recovery key', showKey:'Show my recovery key', recoveryHelp:'On a new device, enter your tree code and private key.', invalidKey:'Check the tree code and private recovery key.', christmasOpen:'Christmas wishes are open', opensAt:'Opens {when}', nickname:'Nickname', retry:'Retry', copyCode:'Copy Code', findMyTree:'Find My Tree', enterCode:'Enter a tree code', treeRecovered:'Tree recovered — you are back on your tree', treeNotFound:'No tree found with that code', netErr:'Network error, please try again', howToPlay:'How to Play', howToPlayTitle:'How to Play in 3 Steps', step1:'Pick a tree style for free', step2:'Share once to unlock wishes early', step3:'Collect stars to unlock tree styles', wishLockedTitle:'Blessing Sealed Until Dec 25', wishLockedDesc:'Share once to social media to unlock early viewing, or wait for Dec 25.', unlockCta:'Share to Unlock Early', from:'From {name}', previewVisitor:'Test Friend View', backToOwner:'Back to Owner View', remind:'Remind me on Dec 25', lang:'Language', slotTree:'Tree', slotTopper:'Topper', slotLights:'Lights', slotGifts:'Gifts', slotRibbon:'Ribbon', slotScene:'Scene', dressTitle:'Dress Up Your Tree', dressDesc:'Mix and match parts freely — everything is unlocked', dressUp:'Dress Up', writeWishCta:'Write My Christmas Wish', inviteCta2:'Invite Friends to Comment', shareFriends:'Share', rotateLocked:'🔒 360° spin unlocks at Lv.{lv}', backMine:'Back to My Tree', ownWishTitle:'My Christmas Wish', ownWishSent:'Your wish is on your tree!', selfFrom:'From', ownWishDesc:'Write a wish and hang it on your own tree.', rowWishes:'{n} wishes' },
  zh: { prevLetter:'上一封', nextLetter:'下一封', wishFirst:'你的祝福给 {name} 增加了 1 颗星。', wishAgain:'祝福已挂到 {name} 的树上。每位好友只加 1 颗星。', missingTree:'没找到这棵树，请和好友核对 8 位树码。', visitFriend:'用树码拜访好友', previewOnly:'这是你的访客预览。把链接发给好友，就能收到祝福。', copyFailed:'复制失败，请手动选择并复制链接。', posterFailed:'海报生成失败，请重新打开海报。', calendar:'将拆信时间加入日历', calendarTitle:'打开你的圣诞祝福信', settings:'圣诞树设置', navMy:'我的树', navWishes:'祝福', navRanking:'排行榜', rotateHint:'拖动可 360° 旋转', ownersTree:'{name}的圣诞树', countdown:'距圣诞 {d} 天 {h} 小时 {m} 分', stats:'祝福 {wishes} · 星星 {pts}', danmakuOn:'弹幕开', danmakuOff:'弹幕关', inviteCta:'邀请好友来送祝福', sendWishCta:'给 {name} 送祝福', createTreeBtn:'免费创建我的树', currentStyle:'当前样式：{name}', currentStars:'当前星星：{pts}', starEarnTip:'每位好友首次留言加 1 颗星，攒星星可以解锁更多树型。', wishesTitle:'祝福', tabReceived:'收到的（{count}）', tabSent:'送出的（{count}）', rankingTitle:'排行榜', rankGlobal:'全球榜', rankCircle:'好友圈', rankDesc:'按收到的祝福数排名，点任意一行可以去看他的树。', rankEmpty:'还没有人上榜，把你的树分享出去，拿到第一份祝福吧！', myRank:'我的排名', rankNumber:'第 {rank} 名', wishesAndPts:'{wishes} 条祝福',
    shareOwnersTreeTitle:'分享 {name} 的圣诞树', treeReadyGuide:'邀请朋友来挂祝福、装饰你的树。', shareInviteText:'{name} 邀请你一起留言装扮圣诞树！', sharePageDesc:'又是一年圣诞，留下你想对我说的话吧。', copyLink:'复制链接', shareActionBtn:'分享', posterBtn:'海报', savePosterBtn:'保存海报', backToShareBtn:'返回', copiedLink:'链接已复制', copiedText:'文案已复制', unlockByShare:'分享到社交媒体 1 次，即可提前查看全部祝福', unlockedToast:'已解锁：可以提前查看全部祝福',
    sendWishTitle:'送挂件和祝福', pickOrnament:'选一个圣诞挂件', yourWish:'你的圣诞祝福', yourWishPh:'写一句温暖的圣诞祝福…', yourName:'你的名字（必填）', anonymous:'匿名', signed:'署名', submitWish:'挂到树上', wishSent:'已挂上！{name} +{pts} 颗星', wishSuccessTitle:'祝福已挂到树上！', wishSuccessDesc:'你的礼物已经在 {name} 的树上（+{pts} 星）！祝福会在 12 月 25 日解锁。', wishSuccessInvite:'现在免费种一棵自己的圣诞树，收集朋友的秘密祝福！', stayOnTree:'留在这棵树', backToMyTree:'我的树',
    customizeTitle:'选择树型', freeTag:'免费', inUseTag:'使用中', unlockedTag:'已解锁', pointsUnlock:'{pts} 星', equipBtn:'换上这棵树', lockedNeed:'需要 {pts} 星',
    switchTreeHelp:'找回后，这个浏览器会切换到原树。要切回当前的树，请先在设置里保存它的树码和私密恢复密钥。', noReceived:'邀请好友来挂上第一份祝福。', noSent:'你寄给好友的祝福会出现在这里。', guestIntro:'可以直接建树。下次用同一浏览器打开，就能回到自己的树。', haveTree:'已经有树？找回我的树', saveTreeChanges:'保存修改', treeCode:'树码', treeCodeTip:'树码可发给好友。恢复密钥请由自己保管。', editTree:'修改昵称和树型', recoveryKey:'私密恢复密钥', showKey:'查看我的恢复密钥', recoveryHelp:'在新设备输入树码和私密恢复密钥，即可找回原树。', invalidKey:'请核对树码和私密恢复密钥。', christmasOpen:'圣诞祝福已开放', opensAt:'{when} 开封', nickname:'昵称', retry:'重试', copyCode:'复制树码', findMyTree:'找回我的树', enterCode:'请输入树码', treeRecovered:'已找回你的树', treeNotFound:'没有找到这个树码对应的树', netErr:'网络异常，请重试', howToPlay:'怎么玩', howToPlayTitle:'三步玩懂', step1:'免费选一个树样式', step2:'分享 1 次即可提前看祝福', step3:'用星星解锁更多树型', wishLockedTitle:'祝福封存到 12 月 25 日', wishLockedDesc:'分享到社交媒体 1 次即可提前查看，或等到 12 月 25 日。', unlockCta:'分享解锁提前查看', from:'来自 {name}', previewVisitor:'预览好友视角', backToOwner:'回到主人视角', remind:'12 月 25 日提醒我', lang:'语言', slotTree:'树体', slotTopper:'树顶', slotLights:'灯光', slotGifts:'礼物', slotRibbon:'彩带', slotScene:'场景', dressTitle:'给圣诞树换装', dressDesc:'所有部位自由搭配，全部开放', dressUp:'换装', writeWishCta:'写下我的圣诞祝福', inviteCta2:'邀请好友来留言', shareFriends:'分享给朋友', rotateLocked:'🔒 360° 旋转 · Lv.{lv} 解锁', backMine:'回到我的树', ownWishTitle:'我的圣诞祝福', ownWishSent:'你的祝福已挂上树！', selfFrom:'来自', ownWishDesc:'写一句祝福，挂到你自己的树上。', rowWishes:'{n} 条祝福' },
};
const DEFAULTS = { name:'miren', code:'', tier:'2d-snowy', points:0, lang:'en', danmaku:true, music:true, tab:'my', visitor:false, wishTab:'received', rankTab:'global', peeked:0, pushed:false, shared:false, friendCode:'', posterView:false, look:{ topper:'star', lights:null, gifts:null, ribbon:'none', scene:null }, lookTab:'tree', viewing:null, meta:true,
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
    const snapshot = DEMO ? S : {
      lang:S.lang, danmaku:S.danmaku, meta:S.meta, lookTab:S.lookTab, wishTab:S.wishTab, rankTab:S.rankTab,
      code:S.code, wishes:S.wishes.map(({id,x,y,read,isNew})=>({id,x,y,read,isNew}))
    };
    localStorage.setItem(localKey(),JSON.stringify(snapshot));
  } catch (_) {}
}
let S = load();
S.lang = [Q.get('lang'), S.lang].find(lang => ['en', 'zh'].includes(lang)) || 'en';
S.modal = null; S.music = false;
if (DEMO) {
if (Q.get('view') === 'visitor') S.visitor = true;
if (Q.get('tab')) S.tab = Q.get('tab');
if (Q.get('modal')) S.modal = { type: Q.get('modal') }; if (Q.get('self') && S.modal) S.modal.self = true;
if (Q.get('shared') === '1') { S.shared = true; S.revealed = true; }
if (Q.get('tier') && TIERS.some(x => x.id === Q.get('tier'))) S.tier = Q.get('tier');
if (Q.get('looktab')) S.lookTab = Q.get('looktab');
if (Q.get('look')) Q.get('look').split(',').forEach(k => { const [slot, id] = k.split(':'); if (slot === 'tree') { if (TIERS.some(x => x.id === id)) S.tier = id; } else if (LOOKS[slot] && LOOKS[slot].opts.some(o => o.id === id)) S.look[slot] = id; });
if (Q.get('points')) S.points = +Q.get('points');
if (Q.get('person')) { const p = PEOPLE[+Q.get('person')]; if (p) S.viewing = { name: p.name, tier: p.tier, points: p.points, wishes: p.list.map((w, i) => ({ id: 'v' + i, from: w.from, orn: w.orn, text: w.text, x: 32 + Math.random() * 36, y: 34 + Math.random() * 34, t: Date.now() - 864e5 * (i + 1), read: false })) }; }
}
if (DEMO && !S.code) { S.code = Array.from({length:8},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join(''); save(); }
const t = (k, v={}) => (I18N[S.lang]||I18N.en)[k].replace(/\{(\w+)\}/g, (_,n) => v[n] ?? '');
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tier = () => TIERS.find(x=>x.id===S.tier)||TIERS[2];
const unlocked = () => TIERS.filter(x=>x.cost<=S.points).map(x=>x.id);
const ornName = id => { const o = ORN.find(x=>x.id===id)||ORN[0]; return o[S.lang]||o.en; };
const shareUrl = () => new URL(PAGE, location.href).href + '?view=visitor&code=' + S.code + '&lang=' + S.lang;
const fmtCode = c => c.slice(0,4)+'-'+c.slice(4);
function countdown(){ const ms=Math.max(0, (S.revealAt || Date.UTC(2026,11,25))-(Date.now()+Net.clockOffset)); return { d:Math.floor(ms/864e5), h:Math.floor(ms%864e5/36e5), m:Math.floor(ms%36e5/6e4) }; }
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
}
const timeAgo = ts => { const m=Math.floor((Date.now()-ts)/6e4); if(m<60) return m+'m'; const h=Math.floor(m/60); if(h<24) return h+'h'; return Math.floor(h/24)+'d'; };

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
const viewLook = () => (S.viewing && S.viewing.look) ? Object.assign({ topper:'star', lights:null, gifts:null, ribbon:'none', scene:null }, S.viewing.look) : S.look;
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
const viewTree = () => S.viewing ? S.viewing : { name: S.name, tier: S.tier, wishes: S.wishes, points: S.points };
const canRotate = () => levelOf(viewTree().tier).lv >= ROTATE_MIN_LEVEL;

/* ================= 服务端同步（可选）：线上走 /api；无后端时回退 localStorage ================= */
const API_ON = location.protocol === 'http:' || location.protocol === 'https:';
const Net = { on: false, sig: '', ranks: {}, rankRequest:0, rankError:false, clockOffset:0, revealTimer:null };
const LOOK0 = { topper:'star', lights:null, gifts:null, ribbon:'none', scene:null };
const apiReq = (p, body) => fetch('/api/' + PRODUCT + p, { method: body ? 'POST' : 'GET', credentials: 'same-origin', headers: { ...(body && {'Content-Type':'application/json'}), ...(welfareTree && {'X-Christmas-Tree':welfareTree}) }, body: body ? JSON.stringify(body) : undefined })
  .then(r => r.text().then(t => { let j; try { j = JSON.parse(t); } catch (e) { throw new Error('bad_json'); } if (!r.ok) throw new Error(j.error || ('http_' + r.status)); return j; }));
const newIdem = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
function stateSignature(st){
  return JSON.stringify([st.code, st.profileSet, st.name, st.tier, st.look, st.stars, st.wishes[0]?.id, st.wishes.length, st.friendCode, st.shared, st.revealed]);
}
function applyServer(st){
  if (!st) return;
  if (S.code !== st.code) S.wishes = [];
  Net.linkedProduct = st.linkedProduct; Net.loginProducts = st.loginProducts;
  S.code = st.code; S.points = st.stars; S.friendCode = st.friendCode || '';
  S.shared = !!st.shared; S.revealed = !!st.revealed; S.revealAt = st.revealAt;
  Net.clockOffset = st.serverTime - Date.now();
  clearTimeout(Net.revealTimer);
  if (!st.revealed && st.revealAt > st.serverTime) {
    Net.revealTimer = setTimeout(netPoll, Math.min(st.revealAt - st.serverTime + 100, 2147483647));
  }
  S.profileSet = !!st.profileSet; S.name = st.name; S.tier = st.tier;
  S.look = Object.assign({}, LOOK0, st.look || {});
  if (st.sent) S.sent = st.sent;
  const old = S.wishes.slice(), byId = new Map((st.wishes || []).map(w => [w.id, w]));
  const merged = old.filter(w => byId.has(w.id)).map(w => Object.assign({}, byId.get(w.id), { text: byId.get(w.id).text || '', x: w.x, y: w.y, read: w.read, isNew: w.isNew }));
  (st.wishes || []).forEach(w => { if (!old.some(o => o.id === w.id)) merged.push({ id: w.id, from: w.from, orn: w.orn, text: w.text || '', x: 30 + Math.random() * 40, y: 34 + Math.random() * 34, t: w.t, read: false, mine: !!w.mine }); });
  S.wishes = merged.sort((a,b) => b.t-a.t || b.id.localeCompare(a.id, 'en', {numeric:true}));
  Net.sig = stateSignature(st);
  save();
}
async function saveLook(slot, id) {
  if (Net.savingLook) return;
  const selected = slot === 'tree' ? TIERS.find(x => x.id === id) : lookOpt(slot, id);
  if (!selected) return;
  const cost = slot === 'tree' ? selected.cost : LEVELS[(selected.lv || 1) - 1].need;
  if (cost > S.points) return toast(t('lockedNeed', {pts: cost}));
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
      const result = await apiReq('/wishes', {...body, idem: modal.idem});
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
      const result = await apiReq('/profile', { name, tier:pick.tier, look:S.look });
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

function authText(zh,en) { return S.lang === 'zh' ? zh : en; }
function loginControls(settings) {
  if (DEMO || !Net.on || welfareTree) return '';
  if (Net.linkedProduct) {
    if (!settings) return '';
    return `<p class="x-lab">${authText('这棵树已绑定','Tree linked to')} ${BRAND.name}</p>
      <button type="button" class="x-btn x-btn--sm x-btn--ghost" data-login-leave>${authText('在此设备退出活动账号','Sign out on this device')}</button>`;
  }
  return (Net.loginProducts || []).filter(p=>p===PRODUCT).map(p=>`<button type="button" class="x-btn x-btn--sm x-btn--ghost mt-2" data-login-product="${p}">${S.lang==='zh'?'登录 '+BRAND.name+' 保存我的树':'Save my tree with '+BRAND.name}</button>`).join('');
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
  loginPage(authText('活动账号登录','Activity sign-in'),message,`<button class="x-btn" id="loginBack">${authText('返回活动','Return to the activity')}</button>`);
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
    const message=e.message==='login_unavailable' ? authText('这个产品的登录尚未开放。你仍可用游客身份参加。','Sign-in is not available for this app yet. You can still play as a guest.') : t('netErr');
    if (button) { button.disabled=false; toast(message); } else loginBack(message);
  }
}
async function finishLogin(params,choice) {
  try {
    const result=await apiReq('/login/finish',{state:params.get('xmas_state'),ticket:params.get('xmas_ticket'),choice});
    if (result.status !== 'choose') { returnFromLogin(result.returnTo); return; }
    loginPage(authText('选择使用哪棵树','Choose your tree'),
      authText('账号已有一棵树。两棵树的祝福和星数会分别保留。','Your account already has a tree. Each tree keeps its own wishes and stars.'),
      `<button class="x-btn" data-login-choice="account">${authText('回到账号原树','Use account tree')} · ${esc(result.accountName)}</button>
       <button class="x-btn x-btn--ghost mt-2" data-login-choice="guest">${authText('继续用游客树','Keep guest tree')} · ${esc(result.guestName)}</button>
       <button class="x-btn x-btn--sm x-btn--ghost mt-2" id="guestBackup">${authText('查看游客树找回资料','Show guest tree recovery details')}</button>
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
    if(e.message==='login_expired')loginBack(authText('登录已失效，请用刚才的浏览器重新登录。原来的树和祝福已保留。','Sign in again in the browser where you started. Your original tree and wishes are safe.'));
    else {
      loginPage(authText('登录暂未完成','Sign-in interrupted'),t('netErr'),`<button class="x-btn" id="loginRetry">${t('retry')}</button><button class="x-btn x-btn--ghost mt-2" id="loginBack">${authText('返回活动','Return to the activity')}</button>`);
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
    url.searchParams.delete('cid');
    url.searchParams.delete('join');
    if (inv && !publicVisit) {
      url.searchParams.set('view','visitor');
      url.searchParams.set('code',inv);
    }
    rememberEntry(url);
    let j;
    try { j = await apiReq('/session', publicVisit && inv ? {inv} : {}); }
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
      const message = e.message === 'invalid_cid' ? authText('福利社链接里的 CID 无效。','This welfare link has an invalid CID.') : authText('请允许 Cookie 后重新打开福利社。','Allow cookies and reopen the welfare center.');
      $('#root').innerHTML = `<div class="x-card"><p>${message}</p><a class="x-btn" href="${PAGE}?lang=${S.lang}">${authText('以游客身份进入','Continue as a guest')}</a></div>`;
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
  if (!Net.on || Net.savingLook || document.visibilityState !== 'visible' || (S.modal && S.modal.type !== 'wish') || S.viewing) return;
  const before = Net.sig;
  apiReq('/me').then(r => {
    if (!Net.on || Net.savingLook || before !== Net.sig || (S.modal && S.modal.type !== 'wish') || S.viewing) return;
    if (stateSignature(r.state) !== Net.sig) { applyServer(r.state); render(); }
  }).catch(() => {});
}

const pick = { tier: '2d-snowy', orn: 'orn-bauble', anon: false };

/* ================= 分享：优先拉起 App，解锁提前看 ================= */
async function markShared(){
  if (S.shared || Net.sharing) return;
  Net.sharing = true;
  try {
    if (Net.on) applyServer((await apiReq('/share', {idem:newIdem()})).state);
    else { S.shared = true; S.revealed = true; save(); }
    render(); toast(t('unlockedToast'));
  } catch (_) { toast(t('netErr')); }
  finally { Net.sharing = false; }
}
function shareMsg(){ return t('shareInviteText',{name:S.name}) + ' 🎄 ' + BRAND.shareText(S.lang,S.friendCode); }
function appUrls(k, url, msg, full){
  const e = encodeURIComponent;
  if (k === 'whatsapp') return { app: 'whatsapp://send?text=' + e(full), web: 'https://api.whatsapp.com/send?text=' + e(full) };
  if (k === 'x') return { app: 'twitter://post?message=' + e(full), web: 'https://twitter.com/intent/tweet?text=' + e(msg) + '&url=' + e(url) };
  if (k === 'facebook') { const web = 'https://www.facebook.com/sharer/sharer.php?u=' + e(url) + '&quote=' + e(msg); return { app: 'fb://facewebmodal/f?href=' + e(web), web }; }
  return { app: null, web: 'https://www.threads.net/intent/post?text=' + e(full) };   // Threads：universal link 直接拉起 App
}
function launch(app, web){
  if (!app) { window.open(web, '_blank', 'noopener'); return; }
  let opened = false;
  const tm = setTimeout(() => { if (!opened && !document.hidden) window.open(web, '_blank', 'noopener'); }, 900);
  const onHide = () => { if (document.hidden) { opened = true; clearTimeout(tm); document.removeEventListener('visibilitychange', onHide); } };
  document.addEventListener('visibilitychange', onHide);
  window.location.href = app;
}
async function nativeShare(withPoster){
  const url = shareUrl(), msg = shareMsg();
  try {
    if (navigator.share) {
      const data = { title: BRAND.name + ' · ' + t('shareOwnersTreeTitle',{name:S.name}), text: msg + ' ' + t('sharePageDesc'), url };
      if (withPoster) { const c = $('#poster'); if (c) { const blob = await new Promise(r => c.toBlob(r, 'image/png')); const f = new File([blob], 'christmas-tree.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) data.files = [f]; } }
      await navigator.share(data); markShared(); return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  copy(msg + ' ' + url, t('copiedText'));
}

// Pre-rendered from each 3D style. Cards and posters can be displayed before WebGL loads.
const treePreview = th => 'assets/gen/preview-' + th.style + '.webp';
const dressing = () => S.modal?.type === 'dress' || S.modal?.type === 'customize';

/* ================= 真 3D 树（three.js，懒加载；WebGL 不可用自动回退 2D 图） ================= */
let treeStill;
let T3 = null, t3Canvas = null, t3Style = '', t3OrnKey = '', t3Angle = 0, t3Loading = null, tagEls = {}, t3Look = '';
function load3D(){
  if (t3Loading) return t3Loading;
  t3Loading = new Promise((res, rej) => {
    const add = (src, cb) => { const el = document.createElement('script'); el.src = src; el.onload = cb; el.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(el); };
    add('assets/vendor/three.min.js', () => add('assets/tree3d.js?v=4195c27575', res));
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
  document.documentElement.lang = S.lang === 'zh' ? 'zh-CN' : 'en';
  document.title = BRAND.name + ' · Decorate My Christmas Tree';
  const th = sceneTh(); const c = countdown(); const owner = !S.visitor && !S.viewing;
  const root = $('#root');
  const previousStudio = root.querySelector('.wardrobe');
  if (dressing()) {
    const sameTab = previousStudio?.dataset.wardSlot === S.lookTab;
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
      ${S.tab==='wishes' ? wishesTab(th) : S.tab==='ranking' ? rankingTab(th) : myTab(th, c, owner)}
    </div>
    ${bottomNav(th)}
  </main>
  ${S.modal ? modal() : ''}
`;
  bind(); if (S.tab==='my') { drawSnow(); sparkles(); } sync3D();
  if (previousStudio) root.querySelector('[data-act="dress"]')?.focus({preventScroll:true});
}

/* ---------- 顶栏 ---------- */
function topBar(th){
  return `<header class="relative z-40 w-full transition-colors duration-700" style="background:linear-gradient(to bottom, ${th.top[0]}${Math.round(th.top[1]*255).toString(16).padStart(2,'0')}, ${th.top[0]}${Math.round(th.top[2]*255).toString(16).padStart(2,'0')}, transparent)">
    <div class="mx-auto flex w-full max-w-6xl items-center justify-between px-3.5 pt-3.5 pb-2.5 sm:px-8 lg:pt-5">
      <button type="button" data-act="brand" class="group inline-flex items-center gap-1.5 whitespace-nowrap text-left font-holiday-serif text-[21px] font-extrabold leading-none tracking-tight sm:text-[27px] lg:text-[30px]" style="color:${th.accent};text-shadow:0 2px 10px rgba(0,0,0,.5);-webkit-text-stroke:.45px currentColor">${ICON.brand}<span>${BRAND.name}</span></button>
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        ${S.visitor?'':`<button type="button" data-act="settings" aria-label="${t('settings')}" title="${t('settings')}" class="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 text-white/85 backdrop-blur-md transition hover:border-white/35 hover:text-white" style="background:${th.card}">${ICON.gear}</button>`}
        <button type="button" data-act="music" aria-label="${S.lang==='zh'?'背景音乐':'Background music'}" aria-pressed="${S.music}" class="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border backdrop-blur-md transition ${S.music?'text-white/15':''}" style="border-color:${S.music?th.accentBorder:'rgba(255,255,255,.15)'};background:${S.music?'rgba(255,255,255,.15)':th.card};color:${S.music?th.accent:'rgba(255,255,255,.65)'}">${ICON.music(S.music)}</button>
        <button type="button" data-act="lang" class="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-white/15 px-3 text-xs text-white/90 backdrop-blur-md transition hover:border-white/35" style="background:${th.card}">${ICON.globe}<span class="uppercase text-[11px] font-semibold tracking-wider" style="color:${th.accent}">${S.lang==='zh'?'中':'EN'}</span></button>
      </div>
    </div>
  </header>`;
}

/* ---------- 我的树 ---------- */
function myTab(th, c, owner){
  const v = viewTree(), name = v.name, is3D = !S.force2d, rot = canRotate(), viewing = !!S.viewing, showTags = owner || viewing;
  return `<div class="activity-home relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col sm:px-8">
    <div class="home-space relative min-h-0 flex-1 w-full">
      <div class="pointer-events-none absolute inset-x-3.5 sm:inset-x-0 top-0.5 z-30 flex items-start justify-between gap-3">
        <div class="pointer-events-auto max-w-[52%] sm:max-w-sm">
          <button type="button" data-act="toggleMeta" class="inline-flex max-w-full items-center gap-1 text-left font-holiday-serif text-lg sm:text-2xl font-bold drop-shadow" style="color:${th.accent}"><span class="truncate">${esc(owner && !S.profileSet && name==='My Tree' ? (S.lang==='zh'?'我的圣诞树':'My Christmas Tree') : t('ownersTree',{name}))}</span><span class="text-xs text-white/60">${S.meta?'▴':'▾'}</span></button>
          ${S.meta?`<div class="mt-0.5 space-y-0.5 text-[11px] sm:text-xs text-white/85 drop-shadow"><div>${Date.now()+Net.clockOffset >= (S.revealAt || Date.UTC(2026,11,25)) ? t('christmasOpen') : t('countdown',c)}</div><div class="font-semibold" style="color:${th.accent}">${t('stats',{wishes:v.wishes.length,pts:v.points})}</div></div>`:''}
        </div>
      </div>
      ${owner?`<div class="absolute right-3.5 sm:right-0 top-0.5 z-30 flex flex-col items-center gap-2">
        <button type="button" data-act="share" aria-label="${t('shareFriends')}" class="group flex flex-col items-center text-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition hover:scale-105 active:scale-95">
          <span class="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/20 bg-black/35 text-[#F6E2B5] backdrop-blur">${ICON.upload}</span>
          <span class="mt-0.5 max-w-[84px] truncate text-[11px] font-semibold leading-tight text-[#F6E2B5]">${t('shareFriends')}</span></button>
      </div>`:''}
      ${S.danmaku?`<div class="x-danmaku" id="danmaku"></div>`:''}
      <div class="home-scene relative z-20 h-full w-full">
        <div class="x-stage">
          <div class="x-tree ${is3D?'x-tree--3d':''}" id="tree">
            ${is3D ? `<img class="tree-still" src="${treePreview(th)}" alt=""><div id="tree3dSlot" class="absolute inset-0"></div>` : `<img src="${treePreview(th)}" alt="">`}
            ${v.wishes.map(w=> is3D
              ? `<button type="button" class="x-orn x-orn--3d" data-wish="${w.id}" style="left:0;top:0;opacity:0"><img src="assets/gen/${w.orn}.webp" alt="">${showTags?`<span class="tag">${esc(w.from)}</span>`:''}</button>`
              : `<button type="button" class="x-orn ${w.isNew?'is-new':''}" data-wish="${w.id}" style="left:${w.x}%;top:${w.y}%"><img src="assets/gen/${w.orn}.webp" alt="">${showTags?`<span class="tag">${esc(w.from)}</span>`:''}</button>`).join('')}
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
        ? `<span class="rounded-full border border-white/15 bg-black/45 px-3 py-0.5 text-[10px] sm:text-[11px] text-white/75 backdrop-blur">${t('rotateHint')}</span>`
        : `<button type="button" data-act="dress" class="rounded-full border border-white/15 bg-black/45 px-3 py-0.5 text-[10px] sm:text-[11px] text-white/75 backdrop-blur">${t('rotateLocked',{lv:ROTATE_MIN_LEVEL})}</button>`}</div>
      ${owner?`
        <button type="button" data-act="${S.profileSet ? 'writeWish' : 'create'}" class="flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F6E2B8] to-[#DFB66C] text-sm sm:text-[15px] font-bold text-[#1A140B] shadow-[0_6px_24px_rgba(223,182,108,0.32)] transition hover:brightness-105 active:scale-[0.98]"><span>${S.profileSet ? '✍️' : '🎄'}</span><span>${t(S.profileSet ? 'writeWishCta' : 'createTreeBtn')}</span></button>
        <div class="mt-2 flex justify-center"><button type="button" data-act="share" class="x-btn x-btn--sm x-btn--ghost" style="width:auto;padding:0 18px">${ICON.upload}<span>${t('inviteCta2')}</span></button></div>
        <button type="button" data-act="dress" class="mt-2 w-full text-center">
          <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 text-[11px] sm:text-xs font-medium text-white/85"><span>🌲 ${t('currentStyle',{name:th.name[S.lang]||th.name.en})}</span><span class="font-semibold" style="color:${th.accent}">★ ${t('currentStars',{pts:S.points})}</span></div>
          <p class="mt-1 text-center text-[10px] sm:text-[11px] leading-snug text-[#F3D9A4]/80">${t('starEarnTip')}</p>
        </button>`:`
        <button type="button" data-act="sendWish" class="flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F6E2B8] to-[#DFB66C] text-sm sm:text-[15px] font-bold text-[#1A140B] shadow-[0_6px_24px_rgba(223,182,108,0.32)] transition hover:brightness-105 active:scale-[0.98]"><span>🎁</span><span>${t('sendWishCta',{name:esc(v.name)})}</span></button>
        ${S.viewing?.fromWelfare ? `<button type="button" class="invite-details" data-act="recover">${authText('这是我的树，用密钥找回','This is my tree · use recovery key')}</button>` : ''}
        <button type="button" class="invite-details" data-act="appInvite">${BRAND.visitorTitle(S.lang)}</button>
        ${viewing && (S.profileSet || !S.viewing.fromLink)
          ? `<button type="button" data-act="backMine" class="mt-2 flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#133C2B] via-[#1B523B] to-[#113627] text-sm sm:text-[15px] font-bold text-[#F7E4B8] shadow-[0_6px_22px_rgba(11,42,30,0.55),inset_0_1px_0_rgba(255,244,214,0.2)] transition hover:brightness-105 active:scale-[0.98]"><span>←</span><span>${t('backMine')}</span></button>`
          : `<button type="button" data-act="create" class="mt-2 flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#133C2B] via-[#1B523B] to-[#113627] text-sm sm:text-[15px] font-bold text-[#F7E4B8] shadow-[0_6px_22px_rgba(11,42,30,0.55),inset_0_1px_0_rgba(255,244,214,0.2)] transition hover:brightness-105 active:scale-[0.98]"><span>🎄</span><span>${t('createTreeBtn')}</span></button>`}`}
    </div>
  </div>`;
}

function wishesTab(th){
  const open = S.revealed || S.shared;
  const received = S.wishTab === 'received';
  const list = received ? S.wishes : S.sent;
  const hasSealedLetters = received && !open && list.some(w => !w.mine);
  return `<div class="relative mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-y-auto px-3.5 pt-2 pb-6 sm:px-8">
    <h1 class="font-holiday-serif text-[22px] font-bold" style="color:${th.accent}">${t('wishesTitle')}</h1>
    <div class="mt-2 grid grid-cols-2 gap-2.5">
      <button type="button" data-wishtab="received" class="flex h-11 items-center justify-center rounded-full border ${S.wishTab==='received'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.wishTab==='received'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('tabReceived',{count:S.wishes.length})}</button>
      <button type="button" data-wishtab="sent" class="flex h-11 items-center justify-center rounded-full border ${S.wishTab==='sent'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.wishTab==='sent'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('tabSent',{count:S.sent.length})}</button>
    </div>
    ${!hasSealedLetters ? '' : `<div class="x-card mt-3"><b class="text-sm" style="color:${th.accent}">🔒 ${t('wishLockedTitle')}</b><div class="mt-1 text-[11px] text-white/70">${t('wishLockedDesc')}</div><button class="x-btn x-btn--sm mt-2" data-act="share">${ICON.upload}<span>${t('unlockCta')}</span></button></div>`}
    <div class="mt-3 grid gap-2">
      ${list.map(w=>`<button type="button" class="x-wish" ${w.id.startsWith('w')?`data-wish="${w.id}"`:''}><img src="assets/gen/${w.orn}.webp" alt=""><span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">${esc(S.wishTab==='received'?w.from:w.to)}</span><small class="truncate">${S.wishTab==='received'?(open||w.mine?esc(w.text):'🔒 '+t('wishLockedTitle')):esc(w.text)}</small></span><span class="text-[11px] text-white/60">${timeAgo(w.t)}</span></button>`).join('') || `<p class="text-xs text-white/70">${t(received?'noReceived':'noSent')}</p>`}
    </div>
    <div class="x-sticky"><button class="x-btn" data-act="share">${ICON.upload}<span>${t('inviteCta')}</span></button></div>
  </div>`;
}

function rankingTab(th){
  const srv = DEMO ? null : (Net.ranks[S.rankTab] || []);
  const rows = srv
    ? srv.map((r, i) => ({ n: i + 1, name: r.name, wishes: r.wishes, tier: r.tier, code: r.code, me: r.code === S.code }))
    : PEOPLE.map((p, i) => ({ n: i + 1, i, name: p.name, wishes: p.wishes, tier: p.tier })).concat([{ n: 6, name: S.name, wishes: S.wishes.length, tier: S.tier, me: true }]);
  const list = rows;
  const mine = rows.findIndex(r => r.me), rankNo = mine >= 0 ? mine + 1 : (srv ? 0 : 6), rankTxt = rankNo ? t('rankNumber',{rank:rankNo}) : '—';
  return `<div class="relative mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-y-auto px-3.5 pt-2 pb-6 sm:px-8">
    <h1 class="font-holiday-serif text-[22px] font-bold" style="color:${th.accent}">${t('rankingTitle')}</h1>
    <div class="mt-2 grid grid-cols-2 gap-2.5">
      <button type="button" data-ranktab="global" class="flex h-11 items-center justify-center rounded-full border ${S.rankTab==='global'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.rankTab==='global'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('rankGlobal')}</button>
      <button type="button" data-ranktab="circle" class="flex h-11 items-center justify-center rounded-full border ${S.rankTab==='circle'?'border-[#E8C987]/50 font-bold text-[#F7E4B8]':'border-white/20 text-white/80'} text-xs sm:text-sm" style="${S.rankTab==='circle'?'background:linear-gradient(90deg,#133C2B,#1B523B,#113627)':''}">${t('rankCircle')}</button>
    </div>
    <p class="mt-2 text-xs text-white/70">${t('rankDesc')}</p>
    <div class="mt-3 grid gap-2">
      ${list.length ? list.map(r=>`<button type="button" class="x-rank" ${r.me?'data-act="myTree"':(r.code?`data-code="${r.code}"`:`data-person="${r.i}"`)}><span class="n">${r.n}</span><img src="${treePreview(TIERS.find(x=>x.id===r.tier)||tier())}" alt=""><span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">${esc(r.name)}${r.me?' · '+t('myRank'):''}</span><small class="text-[11px] text-white/60">${t('rowWishes',{n:r.wishes})}</small></span>${r.me?`<span class="rounded-full bg-[#F0CE8B]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#F3D79B]">${rankTxt}</span>`:''}</button>`).join('') : `<p class="x-card px-4 py-6 text-center text-xs text-white/70">${Net.rankError ? t('netErr') : !DEMO && !Net.ranks[S.rankTab] ? '…' : t('rankEmpty')}</p>`}
    </div>
    <div class="x-card mt-3"><div class="x-kv"><span>${t('myRank')}</span><b>${rankTxt}</b></div><div class="x-kv"><span>${t('stats',{wishes:S.wishes.length,pts:S.points})}</span><b>${t('currentStars',{pts:S.points})}</b></div></div>
  </div>`;
}

/* ---------- 底部导航 ---------- */
function bottomNav(th){
  const items = [ ['my',t('navMy'),ICON.tree], ['wishes',t('navWishes'),ICON.mail], ['ranking',t('navRanking'),ICON.crown] ];
  return `<nav class="relative z-40 shrink-0 w-full border-t backdrop-blur-xl transition-colors duration-700" style="background:${th.nav}f2;border-color:${th.navBorder}">
    <div class="mx-auto grid h-14 sm:h-15 w-full max-w-xl grid-cols-3 px-2">
      ${items.map(([id,label,icon])=>{ const on=S.tab===id; return `<button type="button" data-tab="${id}" class="relative flex flex-col items-center justify-center gap-0.5 text-xs tracking-wide transition ${on?'font-semibold':'font-normal text-white/60 hover:text-white/90'}" style="${on?`color:${th.accent}`:''}">
        ${on?`<span class="absolute -top-[4px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 shadow-[0_0_8px_#FBBF24]" style="background:${th.diamond}"></span>`:''}
        <div class="relative">${icon}${id==='wishes'&&S.wishes.some(w=>!w.peeked&&!w.read)?`<span class="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white shadow">${S.wishes.filter(w=>!w.peeked&&!w.read).length}</span>`:''}</div>
        <span class="text-[11px] sm:text-xs">${label}</span></button>`; }).join('')}
    </div>
  </nav>`;
}

/* ================= 弹层 ================= */
function sheet(title, sub, body){
  return `<div class="x-overlay" data-close><div class="x-sheet relative" onclick="event.stopPropagation()"><button class="x-x" data-close aria-label="${S.lang==='zh'?'关闭':'Close'}">✕</button>${title?`<h2 style="color:${sceneTh().accent}">${title}</h2>`:''}${sub?`<p class="sub">${sub}</p>`:''}${body}</div></div>`;
}
function wardrobeOption(slot, id, label, art, selected, locked, stars) {
  const status = selected ? t('inUseTag') : locked ? t('lockedNeed',{pts:stars}) : t('unlockedTag');
  return `<button type="button" class="ward-option ${selected?'is-on':''}" data-look="${slot}:${id}" aria-pressed="${selected}">
    <span class="ward-art">${art}</span>
    ${selected?'<span class="ward-check" aria-hidden="true">✓</span>':''}
    <span class="ward-label"><strong>${esc(label)}</strong><small>${status}</small></span>
  </button>`;
}

function wardrobeScreen(th, tabs, tab, grid) {
  const tree = tier(), name = tree.name[S.lang] || tree.name.en;
  return `<main class="wardrobe" data-ward-slot="${tab}" style="--night:${th.bg};--glimmer:${th.sp2}">
    <section class="ward-preview" aria-label="${esc(name)}">
      <div class="ward-brand">${ICON.brand}<span>${BRAND.name}</span></div>
      <div class="ward-tree">
        <img class="tree-still" src="${treePreview(tree)}" alt="${esc(name)}">
        ${S.force2d ? '' : '<div id="tree3dSlot"></div>'}
      </div>
      <div class="ward-caption"><strong>${esc(name)}</strong>${S.force2d ? `<small>${S.lang==='zh'?'2D 树型预览':'2D tree preview'}</small>` : ''}</div>
    </section>
    <section class="ward-panel" aria-labelledby="ward-title">
      <header class="ward-head"><div><h1 id="ward-title">${t('dressTitle')}</h1><p class="ward-balance">${t('currentStars',{pts:S.points})}</p></div>
      </header>
      <nav class="ward-tabs" aria-label="${t('dressUp')}">${tabs.map(([id,label])=>`<button type="button" class="ward-tab" data-looktab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')}</nav>
      <div class="ward-list" role="region" aria-label="${tabs.find(([id])=>id===tab)[1]}" tabindex="0">${grid}</div>
      <footer class="ward-foot"><button type="button" class="ward-done" data-act="close">${S.lang==='zh'?'完成换装':'Finish decorating'}</button></footer>
    </section>
  </main>`;
}

function modal(){
  const th = sceneTh(); const m = S.modal;
  if (m.type === 'share'){
    const url = shareUrl(), bare = url.replace(/^https?:\/\//i, ''), msg = shareMsg(), full = msg + ' ' + url;
    if (S.posterView) return sheet(t('posterBtn'), '', `
      <div class="flex justify-center rounded-2xl border border-white/10 bg-black/40 p-2.5"><canvas id="poster" width="720" height="960" class="max-h-[54dvh] w-auto rounded-xl"></canvas></div>
      <div class="x-sticky"><button class="x-btn" data-act="savePoster" disabled>⬇ ${t('savePosterBtn')}</button><button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="sharePoster" disabled>${t('shareActionBtn')}</button><button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="backShare">← ${t('backToShareBtn')}</button></div>`);
    return sheet('', '', `
      <div class="flex flex-col items-center pt-1">
        <div class="x-preview"><img src="${treePreview(th)}" alt=""></div>
        <h2 class="mt-2.5 max-w-full truncate px-2 text-center text-xl font-bold tracking-tight text-white">${t('shareOwnersTreeTitle',{name:esc(S.name)})}</h2>
        <p class="mt-1.5 text-center text-xs leading-snug text-white/65">${t('treeReadyGuide')}</p>
        <div class="mt-4 flex h-11 w-full items-center gap-2.5 rounded-xl border border-white/15 bg-black/35 px-3.5"><span class="text-white/60">🔗</span><span class="min-w-0 flex-1 truncate text-[13px] text-white/90">${esc(bare)}</span></div>
        <div class="mt-3 flex w-full items-center gap-2.5">
          <button class="x-btn x-btn--red flex-1" data-act="copyLink">${t('copyLink')}</button>
          <button class="x-btn x-btn--ghost shrink-0" style="width:auto;padding:0 18px" data-act="nativeShare">${t('shareActionBtn')}</button>
        </div>
        <div class="mt-4 w-full border-t border-white/10 pt-4">
          <div class="grid grid-cols-5 gap-1">
            ${SOCIAL.map(x=>`<button type="button" class="x-social" data-app="${x.k}"><span class="x-social__dot" style="background:${x.bg}">${x.icon}</span><span class="text-[10px] text-white/75">${x.label}</span></button>`).join('')}
            <button type="button" class="x-social" data-act="poster"><span class="x-social__dot" style="background:linear-gradient(135deg,#F6E2B8,#DFB66C)">🖼</span><span class="text-[10px] text-white/75">${t('posterBtn')}</span></button>
          </div>
        </div>
        <div class="x-card mt-3 w-full">
          <div class="x-kv"><span>${t('treeCode')}</span><b>${fmtCode(S.code)}</b></div>
          <p class="mt-2 text-center text-[10px] text-white/60">${S.shared?t('unlockedToast'):t('unlockByShare')}</p>
        </div>
        ${BRAND.invitation({owner:true,code:S.friendCode,lang:S.lang,esc})}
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
        ? `<div class="x-card mt-2"><div class="x-kv"><span>${t('selfFrom')}</span><b>${esc(S.name)}</b></div></div>`
        : `<span class="x-lab">${t('yourName')}</span><input class="x-in" id="wishFrom" maxlength="24" placeholder="${t('yourName')}">
      <div class="mt-2 grid grid-cols-2 gap-2"><button type="button" class="x-btn x-btn--sm x-btn--ghost" id="anonBtn">${t('anonymous')}</button><button type="button" class="x-btn x-btn--sm x-btn--ghost is-on" id="signedBtn" style="border-color:#F0CE8B">${t('signed')}</button></div>`}
      <div class="x-sticky"><button class="x-btn" data-act="submitWish">${t('submitWish')}</button></div>`);
  }
  if (m.type === 'appInvite'){
    return sheet(BRAND.visitorTitle(S.lang), '', BRAND.invitation({owner:false,code:S.viewing ? S.viewing.friendCode : S.friendCode,lang:S.lang,esc}));
  }
  if (m.type === 'wishOk'){
    return sheet(t('wishSuccessTitle'), '', `<div class="x-postcard"><div>${esc(m.text)}</div><div class="from">— ${esc(m.from)}</div></div>
      <p class="sub mt-3">${m.self ? t('ownWishSent') : t(m.first ? 'wishFirst' : 'wishAgain', {name:esc(m.recipient)})}</p>
      <div class="x-card">${S.profileSet?'':`<b class="text-sm" style="color:${th.accent}">${t('wishSuccessInvite')}</b>`}<button class="x-btn mt-2" data-act="${S.profileSet?'backMine':'create'}">${t(S.profileSet?'backMine':'createTreeBtn')}</button></div>
      <button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="close">${t('stayOnTree')}</button>`);
  }
  if (m.type === 'wish'){
    const letters = viewTree().wishes, index = letters.findIndex(w => w.id === m.id);
    const w = letters[index]; if (!w) return '';
    const owner = !S.visitor && !S.viewing;
    const open = owner && (w.mine || S.revealed || S.shared);
    return sheet(open ? t('from',{name:esc(w.from)}) : t('wishLockedTitle'), '', `
      <div class="x-postcard" id="letterCard">${open?esc(w.text):`<div class="text-sm">🔒 ${t('wishLockedDesc')}${S.revealAt ? '<br>' + t('opensAt', {when:new Date(S.revealAt).toLocaleString(S.lang, {dateStyle:'medium',timeStyle:'short'})}) : ''}</div>`}</div>
      ${owner && letters.length > 1 ? `<nav class="letter-pages"><button data-letter="-1" aria-label="${t('prevLetter')}" ${index===0?'disabled':''}>‹</button><span>${index+1} / ${letters.length}</span><button data-letter="1" aria-label="${t('nextLetter')}" ${index===letters.length-1?'disabled':''}>›</button></nav>` : ''}
      ${!owner || open?'':`<div class="x-sticky"><button class="x-btn" data-act="share">${ICON.upload}<span>${t('unlockCta')}</span></button></div>`}
      <button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="close">OK</button>`);
  }
  if (m.type === 'dress' || m.type === 'customize'){
    const tab = S.lookTab || 'tree', lv = level();
    const tabs = [['tree',t('slotTree')],['topper',t('slotTopper')],['lights',t('slotLights')],['gifts',t('slotGifts')],['ribbon',t('slotRibbon')],['scene',t('slotScene')]];
    let grid = '';
    if (tab === 'tree') {
      grid = LEVELS.map(l => {
        const cards = TIERS.filter(x=>x.level===l.lv).map(x => wardrobeOption('tree', x.id, x.name[S.lang] || x.name.en,
          `<img src="${treePreview(x)}" alt="" decoding="async">`, x.id===S.tier, x.cost>S.points, x.cost)).join('');
        return `<section><div class="ward-group"><h2>${l.name[S.lang] || l.name.en}</h2><span>${l.need} ★</span></div><div class="ward-trees">${cards}</div></section>`;
      }).join('');
    } else {
      const slot = LOOKS[tab], cur = S.look[tab], t0 = tier(), st = (window.Tree3D && window.Tree3D.STYLES && window.Tree3D.STYLES[t0.style]) || {};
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
      grid = `<div class="ward-parts">${slot.opts.map(o => wardrobeOption(tab, o.id, o.name[S.lang] || o.name.en,
        prev(o), (cur || defaultId) === o.id, (o.lv || 1)>lv, LEVELS[(o.lv || 1)-1].need)).join('')}</div>`;
    }
    return wardrobeScreen(th, tabs, tab, grid);
  }
  if (m.type === 'settings'){
    return sheet(t('settings'), t('treeCodeTip'), `
      ${loginControls(true)}
      <div class="x-card"><div class="x-kv"><span>${t('treeCode')}</span><b>${fmtCode(S.code)}</b></div><div class="x-kv"><span>${t('stats',{wishes:S.wishes.length,pts:S.points})}</span></div></div>
      <div class="mt-2 grid grid-cols-2 gap-2"><button class="x-btn x-btn--sm x-btn--ghost" data-act="copyCode">${t('copyCode')}</button><button class="x-btn x-btn--sm x-btn--ghost" data-act="remind">${t('calendar')}</button></div>
      <button class="x-btn x-btn--ghost mt-2" data-act="create">${t(S.profileSet ? 'editTree' : 'createTreeBtn')}</button>
      <button class="x-btn x-btn--ghost mt-2" data-act="showKey">${t('showKey')}</button>
      <input class="x-in mt-2" id="ownerKey" aria-label="${t('recoveryKey')}" readonly hidden>
      <button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="recover">${t('findMyTree')}</button>
      <label class="x-lab" for="visitCode">${t('visitFriend')}</label><input class="x-in" id="visitCode" maxlength="12" placeholder="ABCD-EFGH"><button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="visitCode">${t('visitFriend')}</button>
      <span class="x-lab">${t('lang')}</span>
      <div class="grid grid-cols-2 gap-2"><button class="x-btn x-btn--sm ${S.lang==='en'?'':'x-btn--ghost'}" data-lang="en">English</button><button class="x-btn x-btn--sm ${S.lang==='zh'?'':'x-btn--ghost'}" data-lang="zh">中文</button></div>`);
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
    return sheet(t(S.profileSet?'editTree':'createTreeBtn'), S.profileSet?'':t('guestIntro'), `<label class="x-lab" for="newName">${t('nickname')}</label><input class="x-in" id="newName" maxlength="24" value="${esc(S.name)}"><span class="x-lab">${t('customizeTitle')}</span><div class="x-tiers">${TIERS.filter(x=>x.cost<=S.points).map(x=>`<button type="button" class="x-tier ${x.id===pick.tier?'is-on':''}" aria-pressed="${x.id===pick.tier}" data-tier="${x.id}"><span class="lv">Lv.${x.lv}</span><img src="${treePreview(x)}" alt=""><span class="block truncate">${x.name[S.lang]||x.name.en}</span></button>`).join('')}</div>${Net.on && !S.profileSet ? `<button class="x-btn x-btn--sm x-btn--ghost mt-2" data-act="recover">${t('haveTree')}</button>` : ''}<div class="x-sticky"><button class="x-btn" data-act="saveCreate">${t(S.profileSet?'saveTreeChanges':'createTreeBtn')}</button></div>`);
  }
  return '';
}

function bind(){
  tagEls = {}; $$('#tree .x-orn--3d').forEach(b => { tagEls[b.dataset.wish] = b; });
  $$('button[data-tab]').forEach(b => b.onclick = () => { leaveInvite(); S.tab = b.dataset.tab; save(); render(); refreshRanking(); });
  $$('[data-wishtab]').forEach(b => b.onclick = () => { S.wishTab = b.dataset.wishtab; save(); render(); });
  $$('[data-ranktab]').forEach(b => b.onclick = () => { S.rankTab = b.dataset.ranktab; Net.rankError = false; save(); render(); refreshRanking(); });
  $$('[data-wish]').forEach(b => b.onclick = () => { const w = viewTree().wishes.find(x=>x.id===b.dataset.wish); if(!w) return; w.read = true; save(); S.modal = { type:'wish', id:w.id }; render(); });
  $$('[data-person]').forEach(b => b.onclick = () => { const p = PEOPLE[+b.dataset.person]; S.viewing = { name: p.name, tier: p.tier, points: p.points, wishes: p.list.map((w, i) => ({ id: 'v' + Date.now() + i, from: w.from, orn: w.orn, text: w.text, x: 32 + Math.random() * 36, y: 34 + Math.random() * 34, t: Date.now() - 864e5 * (i + 1), read: false })) }; S.visitor = false; S.tab = 'my'; S.modal = null; save(); render(); });
  $$('[data-code]').forEach(b => b.onclick = () => { apiReq('/tree/' + encodeURIComponent(b.dataset.code)).then(t => { S.viewing = t.tree.mine ? null : treeFromServer(t.tree); S.visitor = false; S.tab = 'my'; S.modal = null; render(); }).catch(() => toast(t('netErr'))); });
  const card = $('#letterCard');
  if (card && !S.visitor && !S.viewing) {
    const turn = step => {
      const pos = S.wishes.findIndex(w => w.id === S.modal.id);
      const next = S.wishes[pos + step]; if (!next) return;
      next.read = true; S.modal.id = next.id; save(); render();
    };
    let start;
    card.onpointerdown = e => { start = [e.clientX,e.clientY]; card.setPointerCapture(e.pointerId); };
    card.onpointercancel = () => { start = null; };
    card.onpointerup = e => {
      if (!start) return;
      const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? 1 : -1);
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
  $$('[data-lang]').forEach(b => b.onclick = () => { S.lang = b.dataset.lang; save(); render(); });
  $$('[data-login-product]').forEach(button=>button.onclick=()=>startLogin(button.dataset.loginProduct,button));
  const leave=$('[data-login-leave]');
  if (leave) leave.onclick=async()=>{
    leave.disabled=true;
    try { await apiReq('/login/leave',{});try { localStorage.removeItem(KEY); } catch (_) {} returnFromLogin(PAGE+'?lang='+S.lang); }
    catch (_) { leave.disabled=false;toast(t('netErr')); }
  };
  $$('[data-app]').forEach(b => b.onclick = () => { const url = shareUrl(), msg = shareMsg(), u = appUrls(b.dataset.app, url, msg, msg + ' ' + url); markShared(); launch(u.app, u.web); });
  $$('[data-close]').forEach(b => b.onclick = e => { if (e.target===b || b.classList.contains('x-x')) { S.modal = null; S.posterView = false; render(); } });
  const an = $('#anonBtn'), sg = $('#signedBtn');
  if (an) { an.onclick = () => { pick.anon = true; an.style.borderColor='#F0CE8B'; sg.style.borderColor=''; }; sg.onclick = () => { pick.anon = false; sg.style.borderColor='#F0CE8B'; an.style.borderColor=''; }; }
  $$('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act, b));
  if (BRAND.bindInvitation) BRAND.bindInvitation({
    lang:S.lang, copy, toast, code:S.viewing ? S.viewing.friendCode : S.friendCode,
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
  else if (a === 'lang') { S.lang = S.lang === 'en' ? 'zh' : 'en'; save(); render(); }
  else if (a === 'toggleMeta') { S.meta = !S.meta; render(); }
  else if (a === 'danmaku') { S.danmaku = !S.danmaku; save(); render(); }
  else if (a === 'dress' || a === 'customize') { S.modal = { type:'dress' }; render(); }
  else if (a === 'writeWish') { pick.orn = ORN[0].id; pick.anon = false; S.modal = { type:'sendWish', self:true }; render(); }
  else if (a === 'myTree' || a === 'backMine') { leaveInvite(); S.modal = null; save(); render(); }
  else if (a === 'appInvite') { S.modal = {type:'appInvite'}; render(); }
  else if (a === 'share') { S.posterView = false; S.modal = { type:'share' }; render(); }
  else if (a === 'poster') { S.posterView = true; render(); }
  else if (a === 'backShare') { S.posterView = false; render(); }
  else if (a === 'sharePoster') { nativeShare(true); }
  else if (a === 'sendWish') { if (S.visitor && !DEMO) return toast(t('previewOnly')); pick.orn = ORN[0].id; pick.anon = false; S.modal = { type:'sendWish' }; render(); }
  else if (a === 'peekTree') { S.viewing = null; S.tab = 'my'; render(); }
  else if (a === 'create') { pick.tier = S.tier; S.modal = { type:'create' }; render(); }
  else if (a === 'saveCreate') saveCreatedTree(el);
  else if (a === 'close') { S.modal = null; S.posterView = false; render(); }
  else if (a === 'submitWish') submitWish(el);
  else if (a === 'visitor') { S.visitor = true; S.modal = null; S.posterView = false; S.tab = 'my'; save(); render(); }
  else if (a === 'copyLink') copy(shareUrl(), t('copiedLink'));
  else if (a === 'copyText') copy(shareMsg() + ' ' + shareUrl(), t('copiedText'));
  else if (a === 'copyCode') copy(S.code, S.lang==='zh'?'树码已复制':'Tree code copied');
  else if (a === 'nativeShare') nativeShare(false);
  else if (a === 'savePoster') { const c = $('#poster'); const a2 = document.createElement('a'); a2.download = 'christmas-tree-' + S.name + '.png'; a2.href = c.toDataURL('image/png'); a2.click(); }
  else if (a === 'remind') downloadCalendar();
  else if (a === 'visitCode') {
    const code = $('#visitCode').value.trim().toUpperCase().replace(/[\s-]/g,'');
    if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) return toast(t('missingTree'));
    location.assign(location.pathname + '?view=visitor&code=' + code + '&lang=' + S.lang);
  }
  else if (a === 'recover') { S.modal = {type:'recover'}; render(); }
  else if (a === 'findTree') recoverTree();
  else if (a === 'showKey') showRecoveryKey(el);
}
function drawPoster(){
  const c = $('#poster'); if(!c) return; const x = c.getContext('2d'); const th = tier();
  const g = x.createLinearGradient(0,0,0,960); g.addColorStop(0, th.bg); g.addColorStop(1,'#020604'); x.fillStyle=g; x.fillRect(0,0,720,960);
  const beam = x.createRadialGradient(360,-40,10,360,300,520); beam.addColorStop(0, th.sp1); beam.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=beam; x.fillRect(0,0,720,960);
  const img = new Image(); img.onload = () => { const h=600, w=h*img.width/img.height; x.drawImage(img, 360-w/2, 150, w, h);
    x.textAlign='center'; x.fillStyle=th.accent; x.font='700 46px "Cormorant Garamond", Georgia, serif'; x.fillText(t('ownersTree',{name:S.name}), 360, 820, 670);
    x.fillStyle='rgba(255,255,255,.85)'; x.font='500 22px system-ui, sans-serif'; x.fillText(S.lang==='zh' ? '扫码挂祝福 · 圣诞节拆信' : 'Scan to hang a wish · opens Dec 25', 360, 862);
    x.fillStyle='rgba(255,255,255,.6)'; x.font='500 18px system-ui, sans-serif'; x.fillText(t('treeCode')+' '+fmtCode(S.code), 360, 900);
    x.fillStyle='rgba(255,255,255,.7)'; x.font='600 18px system-ui, sans-serif'; x.fillText(BRAND.name, 360, 936);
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
  };
  img.onerror = () => { if (c.isConnected) toast(t('posterFailed')); };
  img.src = treePreview(th);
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
  } catch (_) { toast(S.lang === 'zh' ? '此浏览器无法播放音乐' : 'Audio unavailable in this browser'); }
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
  const lines = viewTree().wishes.slice(0,20).map(w => S.lang === 'zh' ? w.from + ' 挂上了' + ornName(w.orn) : w.from + ' hung a ' + ornName(w.orn));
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
apiBoot();
window.addEventListener('pageshow', event=>{ if (event.persisted && !DEMO) location.reload(); });
document.addEventListener('visibilitychange', netPoll);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dressing()) act('close'); });
setInterval(netPoll, 30000);
})();
