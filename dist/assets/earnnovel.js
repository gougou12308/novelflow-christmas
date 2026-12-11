'use strict';
window.christmasBrand = {
  id:'earnnovel', name:'EarnNovel',
  visitorTitle(lang) { return lang === 'zh' ? '好友邀你注册 EarnNovel' : 'Join your friend on EarnNovel'; },
  shareText(lang) {
    return lang === 'zh' ? '也邀请你注册 EarnNovel，读小说、做任务赚取收益。' : 'Join me on EarnNovel to read and earn through in-app tasks.';
  },
  invitation({owner,lang}) {
    const zh = lang === 'zh';
    return `<section class="app-invite">${owner?`<h3>${zh?'邀请好友注册 EarnNovel':'Invite a friend to EarnNovel'}</h3>`:''}
      <p>${owner ? (zh?'把树分享给好友，也邀请他们注册 EarnNovel，读小说、做任务赚取收益。':'Share your tree and invite friends to sign up for EarnNovel to read and earn through in-app tasks.')
      : (zh?'下载 EarnNovel，在 App 里注册，就可以读小说、做任务赚取收益。具体任务以 App 内说明为准。':'Get EarnNovel and register in the app to read and earn through eligible tasks. See the app for details.')}</p>
      ${owner?'':'<div class="stores"><a href="https://apps.apple.com/app/id6823469515" target="_blank" rel="noopener">App Store</a><a href="https://play.google.com/store/apps/details?id=com.earnnovel.cash" target="_blank" rel="noopener">Google Play</a></div>'}</section>`;
  }
};
