'use strict';
window.christmasBrand = {
  id:'novelvio', name:'Novelvio',
  visitorTitle(t) { return t('earnInvitation',{brand:this.name}); },
  shareText(t) { return t('earnShare',{brand:this.name}); },
  invitation({owner,t}) {
    return `<section class="app-invite">${owner?`<h3>${t('earnInviteFriend',{brand:this.name})}</h3>`:''}
      <p>${owner ? (t('earnOwner',{brand:this.name}))
      : (t('earnGuest',{brand:this.name}))}</p>
      ${owner?'':'<div class="stores"><a href="https://play.google.com/store/apps/details?id=com.novelvio.cash" target="_blank" rel="noopener">Google Play</a></div>'}</section>`;
  }
};
