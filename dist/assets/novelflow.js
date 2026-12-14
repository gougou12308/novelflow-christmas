'use strict';
window.christmasBrand = {
  id:'novelflow', name:'NovelFlow',
  readingGift: {
    code:'CHRISTMAS', endsAt:Date.parse('2026-12-31T13:35:32Z'),
    url:'https://social.novelplatform.vip/s/JN9af8'
  },
  visitorTitle(t) { return t('novelInvitation'); },
  invitation({owner,t}) {
    if (owner) return '';
    const apple = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(navigator.userAgent);
    // The social redirect picks a store by OS and defaults to Apple on desktop.
    // Keep that flow for the native store. Otherwise pin the user's choice in
    // OneLink using the same campaign and ad IDs, without launching a native app.
    function storeButton(label, native, slug, adName, adId, groupId, store) {
      let href = 'https://social.novelplatform.vip/s/' + slug;
      if (!native) {
        const campaign = 'NovelFlow_SocialMedia_web_novelflow-christmas-xujt';
        const link = new URL('https://novelflow.onelink.me/fOLw');
        link.search = new URLSearchParams({
          pid:'SocialMedia', af_channel:'SocialMedia', af_xp:'custom',
          c:campaign, af_c:campaign, af_c_id:'6b1f9797af4c82cf21be4bc3',
          af_ad:adName,
          af_ad_id:adId, af_adset_id:groupId,
          af_web_dp:store, af_r:store, af_param_forwarding:'false'
        });
        href = link.href;
      }
      return `<a href="${href.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    }
    const ios = storeButton('App Store', apple, 'vjx764',
      'NovelFlow-Christmas-Tree-Invite-AppStore-2026', '6b1fb383342b3dc09ec93898',
      'dbd9ff252360945aa020d8ec4184f4fd', 'https://apps.apple.com/app/id1627205148');
    const play = storeButton('Google Play', android, 'Xx17KC',
      'NovelFlow-Christmas-Tree-Invite-GooglePlay-2026', '6b1fb3844c152313b4398f28',
      '76d100c8fdb1f3c5234cc8ad8b55f015', 'https://play.google.com/store/apps/details?id=com.rnovel.android.app');
    return `<section class="app-invite"><p>${t('readTogether')}</p>
      <div class="stores mt-2">${ios}${play}</div></section>`;
  }
};
