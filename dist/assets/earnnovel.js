'use strict';
window.christmasBrand = {
  id:'earnnovel', name:'EarnNovel',
  visitorTitle(t) { return t('earnInvitation'); },
  shareText(t) { return t('earnShare'); },
  invitation({owner,t}) {
    return `<section class="app-invite">${owner?`<h3>${t('earnInviteFriend')}</h3>`:''}
      <p>${owner ? (t('earnOwner'))
      : (t('earnGuest'))}</p>
      ${owner?'':'<div class="stores"><a href="https://apps.apple.com/app/id6823469515" target="_blank" rel="noopener">App Store</a><a href="https://play.google.com/store/apps/details?id=com.earnnovel.cash" target="_blank" rel="noopener">Google Play</a></div>'}</section>`;
  }
};
