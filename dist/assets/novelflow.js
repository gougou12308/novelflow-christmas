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
    return `<section class="app-invite"><p>${t('readTogether')}</p>
      <div class="stores mt-2"><a href="https://apps.apple.com/app/id1627205148" target="_blank" rel="noopener">App Store</a><a href="https://play.google.com/store/apps/details?id=com.rnovel.android.app" target="_blank" rel="noopener">Google Play</a></div></section>`;
  }
};
