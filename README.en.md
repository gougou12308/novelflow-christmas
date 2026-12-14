<a name="top"></a>
<p align="center"><a href="README.md" lang="zh-CN">简体中文</a> · <strong>English</strong></p>

<p align="center"><img src="docs/christmas-mark.svg" width="80" alt=""></p>
<h1 align="center">Christmas Wishes</h1>
<p align="center">Invite friends to hang secret notes on your tree. Share for a daily peek, then open every letter on Christmas Day.</p>

<p align="center">
  <a href="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml"><img src="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml/badge.svg?branch=main" alt="Christmas checks on main"></a>
  <a href="https://github.com/gougou12308/novelflow-christmas/stargazers"><img src="https://img.shields.io/github/stars/gougou12308/novelflow-christmas?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
  <a href="api/package.json"><img src="https://img.shields.io/badge/Node.js-22.13%2B-286443?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 22.13+"></a>
  <a href="api/server.js"><img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&amp;logo=sqlite&amp;logoColor=white" alt="SQLite"></a>
</p>
<p align="center">
  <a href="https://christmas.novelflow.top/?lang=en"><strong>Open NovelFlow</strong></a> ·
  <a href="https://christmas.novelflow.top/?join=earnnovel&amp;lang=en"><strong>Open EarnNovel</strong></a> ·
  <a href="https://christmas.novelflow.top/?join=novelvio&amp;lang=en"><strong>Open Novelvio</strong></a>
</p>
<p align="center"><a href="#start">Quick start</a> · <a href="#play">How to play</a> · <a href="#sharing">Sharing &amp; attribution</a> · <a href="#integration">App integration</a> · <a href="#project-links">Project links</a></p>

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/dress-mobile.en.jpg">
    <img src="docs/dress-desktop.en.jpg" width="860" alt="Tree wardrobe with a live Christmas tree preview and a choice of tree styles">
  </picture>
</p>
<p align="center"><a href="docs/dress-desktop.en.jpg">Desktop preview</a> · <a href="docs/dress-mobile.en.jpg">Mobile preview</a></p>

<a name="play"></a>

## How to play

| Who | What they do |
| --- | --- |
| Tree owner | Pick a name and tree style. Send friends a link or a poster with a QR code. Return in the same browser, or recover the tree on a new device using the public tree code and the private recovery key from Settings. |
| Friends | Visit the tree, choose an ornament and leave a signed or anonymous letter. Each friend’s first wish adds one star, even anonymously. Extra wishes, self-addressed letters and shares do not add stars. |
| Tree owner | Unlock new tree styles at 0, 3, 8, 15 and 20 stars without spending them. Try any locked tree and its decorations for free. Leaving the preview or sharing restores your own tree. Browsers without WebGL use a still image. |
| A wish arrives | A new ornament appears. The sender and message stay hidden. |
| One daily peek | Share your tree once per UTC day, then choose one letter and tap **Peek**. Reread opened letters anytime. More shares earn no extra peeks. Unused peeks expire at 00:00 UTC. |
| Christmas Day | On December 25, 2026 at 00:00 UTC, every remaining letter opens for its owner. Visitors never see private messages. Anonymous wishes stay anonymous. |
| Read letters | Open **Wishes** and choose **Received** or **Sent**. Swipe across the card or use the arrows to turn the page. You can reread letters you sent at any time. |

Opening the share panel or cancelling the system share sheet earns nothing. The site accepts a successful system share callback. After copying a link, saving a poster or opening a social app, return and confirm that you shared. This does not verify delivery. The same tree shares one daily allowance across devices. Letters already unlocked in the previous version stay readable.

**Decorating and rankings** — All 12 toppers turn with the tree. The global list includes 15 curated trees marked with a gold envelope. Tap any tree to leave a wish, then return to the same ranking. Visitors cannot read other people’s letters or see signatures. Trees appear by wish count, with user trees first on ties. Curated trees have separate inboxes per brand. Their counts start with one to three ornaments and increase as visitors write. They have no numeric rank and stay out of friend circles and account totals.

<a name="sharing"></a>

## Sharing and attribution

| Edition | Public entry | What friends see |
| --- | --- | --- |
| NovelFlow | [Website](https://christmas.novelflow.top/?lang=en) · [Discord](https://christmas.novelflow.top/discord?lang=en) | The App Store and Google Play buttons have separate attribution IDs. The reading gift uses its own link. |
| EarnNovel | [Website](https://christmas.novelflow.top/?join=earnnovel&lang=en) | Friends can download the app from either store. The app explains its reading tasks and rewards. |
| Novelvio | [Website](https://christmas.novelflow.top/?join=novelvio&lang=en) | Google Play only, package `com.novelvio.cash`. |

**Promoting the event** — Pick an edition and channel from the [campaign links](docs/channels.md). Public posts need no CID or personal tree code. Each edition has its own preview image, visitor identities, trees and rankings.

**Inviting a friend** — Tap Share on your tree. The link, system share and QR poster all lead to your tree. Invitations carry a source tag (`src`), visitor mode and the public tree code. Friends see the site in their own language. Keep your recovery key private.

**Redeeming the reading gift** — Only NovelFlow shows the gift box. Copy `CHRISTMAS`, tap **Open or download NovelFlow**, then go to **Me → Access Code** in the app. Paste the code and tap **Confirm** for seven days of VIP, once per account. Check the confirmation in the app. Stars unlock tree styles. Neither sharing nor opening letters uses up the gift.

**Reporting** — The website counts visits, trees and wishes. Check AppsFlyer for app installs and activations by button, and the access code service for redemptions. [Attribution IDs and metrics (Chinese)](docs/channels.md#stores)

<a name="start"></a>

## Quick start

Run the static demo from the repository root. Progress stays in the browser. Sample letters keep their original language. Cross-device messaging and account features require the API.

```sh
python3 -m http.server 8011 --bind 127.0.0.1 --directory dist
```

[Local NovelFlow](http://127.0.0.1:8011/?offline=1&lang=en) · [Local EarnNovel](http://127.0.0.1:8011/earnnovel.html?offline=1&lang=en) · [Local Novelvio](http://127.0.0.1:8011/novelvio.html?offline=1&lang=en)

Use Node.js 22.13 or newer and Google Chrome. Browser tests start their own servers and temporary database.

```sh
npm --prefix api test
npm ci --prefix test/browser
npm --prefix test/browser test
```

Run `npm --prefix api start` to start the API separately on `127.0.0.1:4190`. Tests cover all three editions, 23 locale options, sharing, anonymous wishes, ranking visits, decorating, recovery and letter opening times.

<a name="integration"></a>

## App integration

Display the event card in the app’s language. On tap, fill in the [URL template](docs/welfare-christmas.md) with the product, two-letter country code and CID. The same product and CID reopen the same tree. A new device needs the private recovery key to manage an existing tree. Ordinary web visits use a separate browser cookie for the guest tree.

The site offers **22 languages with 23 locale options**, including Simplified and Traditional Chinese. It checks the country mapping, language parameter, saved preference and browser languages in that order, then falls back to English. Tap the globe to switch. The tab title stays **Christmas Tree**.

Account linking is optional. Guests can keep their tree and letters when they sign in. All three editions support app entry and guests. Tests use mock account services. Production sign-in and in-app WebViews still need verification. [Account guide (Chinese)](docs/app-login.md) · [Requirements in Feishu (Chinese)](https://hi7mz08ahlv.feishu.cn/wiki/At5TwXrHLiuO8Qk6kFbcKDz8nsc)

## Code and deployment

| Location | Purpose |
| --- | --- |
| [NovelFlow](dist/index.html) · [EarnNovel](dist/earnnovel.html) · [Novelvio](dist/novelvio.html) | Separate brand scripts share [activity logic](dist/assets/activity.js), [styles](dist/assets/activity.css) and the [wardrobe](dist/assets/wardrobe.css). |
| [Language settings](dist/assets/i18n.js) · [Translations](dist/assets/locales) | Country mapping, language selection and on-demand copy. Update the content hashes when changing assets. |
| [API](api/server.js) · [Sign-in](api/login.js) · [Reporting](api/channels.js) | SQLite with `/api/novelflow/`, `/api/earnnovel/` and `/api/novelvio/` endpoints. Older unprefixed endpoints serve NovelFlow. |
| [Tests](test) · [Browser checks](test/browser) | Brand isolation, localization, letter privacy and mobile and desktop interactions. |

The site runs in `/opt/christmas/` under `christmas-web.service`. Back up the release before deploying, then verify all three public entries, legacy links and `/api/health`.

<a name="project-links"></a>

## Project

When reporting a bug, include the edition (NovelFlow, EarnNovel or Novelvio), browser and steps to reproduce. [Report an issue](https://github.com/gougou12308/novelflow-christmas/issues) · [Commit history](https://github.com/gougou12308/novelflow-christmas/commits/main/) · [CI results](https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml)

<p align="center">
  <a href="https://www.star-history.com/?repos=gougou12308%2Fnovelflow-christmas&amp;type=date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=gougou12308/novelflow-christmas&amp;type=date&amp;theme=dark">
      <img src="https://api.star-history.com/chart?repos=gougou12308/novelflow-christmas&amp;type=date" width="560" alt="GitHub stars for this repository over time">
    </picture>
  </a>
</p>

Proprietary. Bundled libraries and fonts retain their own licenses.

<p align="center"><a href="#top">↑ Back to top</a> · <a href="README.md">简体中文</a></p>
