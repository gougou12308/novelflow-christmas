'use strict';
window.christmasBrand = {
  id:'novelflow', name:'NovelFlow',
  readingGift: {
    code:'CHRISTMAS', endsAt:Date.parse('2026-12-31T13:35:32Z'),
    url:'https://novelflow.onelink.me/fOLw?af_dp=novelflow%3A%2F%2F&deep_link_value=novelflow%3A%2F%2F&deep_link_sub1=novelflow%3A%2F%2F&af_xp=custom&pid=novelflow_web&af_channel=christmas_tree&c=christmas_gift_2026',
    ios:'https://apps.apple.com/app/id1627205148',
    android:'https://play.google.com/store/apps/details?id=com.rnovel.android.app'
  },
  visitorTitle(t) { return t('novelInvitation'); },
  shareText(t, code) { return code ? t('friendCodeMessage',{code}) : ''; },
  invitation({owner,code,t,esc}) {
    const title = t('novelCode');
    if (owner) return `<section class="app-invite"><h3>${title}</h3>
      <label for="friend-code">${t('pasteFriendCode')}</label>
      <div class="code-row"><input class="x-in" id="friend-code" maxlength="64" autocomplete="off" spellcheck="false" value="${esc(code || '')}"><button type="button" data-save-code>${t('save')}</button></div></section>`;
    const tip = code ? (t('enterFriendCode'))
      : (t('readTogether'));
    return `<section class="app-invite"><p>${tip}</p>
      ${code?`<div class="code-row"><strong>${esc(code)}</strong><button type="button" data-copy-friend>${t('copyFriendCode')}</button></div>`:''}
      <div class="stores mt-2"><a href="https://apps.apple.com/app/id1627205148" target="_blank" rel="noopener">App Store</a><a href="https://play.google.com/store/apps/details?id=com.rnovel.android.app" target="_blank" rel="noopener">Google Play</a></div></section>`;
  },
  bindInvitation({t,copy,toast,code,saveCode}) {
    const save = document.querySelector('[data-save-code]');
    if (save) save.onclick = async () => {
      const value = document.querySelector('#friend-code').value.trim();
      if (/[\s\p{C}<>]/u.test(value)) return toast(t('pasteOnly'));
      save.disabled = true;
      try { await saveCode(value); toast(t('saved')); }
      catch (_) { save.disabled=false; toast(t('saveError')); }
    };
    const button = document.querySelector('[data-copy-friend]');
    if (button) button.onclick = () => copy(code,t('copiedFriendCode'));
  }
};
