'use strict';
window.christmasBrand = {
  id:'novelflow', name:'NovelFlow',
  visitorTitle(lang) { return lang === 'zh' ? '好友的 NovelFlow 邀请' : 'Your NovelFlow invitation'; },
  shareText(lang, code) {
    if (!code) return '';
    return lang === 'zh' ? '我的 NovelFlow 好友分享码是 '+code+'。' : 'My NovelFlow friend code is '+code+'.';
  },
  invitation({owner,code,lang,esc}) {
    const zh = lang === 'zh';
    const title = zh ? 'NovelFlow 好友分享码' : 'NovelFlow friend code';
    if (owner) return `<section class="app-invite"><h3>${title}</h3>
      <label for="friend-code">${zh?'想邀请好友用 NovelFlow？把你在 App 里已有的好友分享码粘贴到这里，好友打开你的树就能复制。':'Paste your existing code from the NovelFlow app so friends can copy it when they visit your tree.'}</label>
      <div class="code-row"><input class="x-in" id="friend-code" maxlength="64" autocomplete="off" spellcheck="false" value="${esc(code || '')}"><button type="button" data-save-code>${zh?'保存':'Save'}</button></div></section>`;
    const tip = code ? (zh?'复制树主的好友分享码。在 NovelFlow 的新用户承接页，或 App「我的」里的填写入口粘贴。':'Copy your friend’s code. Enter it on the NovelFlow welcome page for new users or from Me in the app.')
      : (zh?'来 NovelFlow 一起读小说。':'Join me on NovelFlow to read together.');
    return `<section class="app-invite"><p>${tip}</p>
      ${code?`<div class="code-row"><strong>${esc(code)}</strong><button type="button" data-copy-friend>${zh?'复制好友分享码':'Copy friend code'}</button></div>`:''}
      <div class="stores mt-2"><a href="https://apps.apple.com/app/id1627205148" target="_blank" rel="noopener">App Store</a><a href="https://play.google.com/store/apps/details?id=com.rnovel.android.app" target="_blank" rel="noopener">Google Play</a></div></section>`;
  },
  bindInvitation({lang,copy,toast,code,saveCode}) {
    const save = document.querySelector('[data-save-code]');
    if (save) save.onclick = async () => {
      const value = document.querySelector('#friend-code').value.trim();
      if (/[\s\p{C}<>]/u.test(value)) return toast(lang==='zh'?'请只粘贴好友分享码':'Paste the code only');
      save.disabled = true;
      try { await saveCode(value); toast(lang==='zh'?'已保存':'Saved'); }
      catch (_) { save.disabled=false; toast(lang==='zh'?'保存失败，请重试':'Could not save. Try again.'); }
    };
    const button = document.querySelector('[data-copy-friend]');
    if (button) button.onclick = () => copy(code,lang==='zh'?'已复制好友分享码':'Friend code copied');
  }
};
