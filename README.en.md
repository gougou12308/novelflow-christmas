<a name="top"></a>
<p align="center"><a href="README.md" lang="zh-CN">简体中文</a> · <strong>English</strong></p>

<p align="center"><img src="docs/christmas-mark.svg" width="80" alt=""></p>
<h1 align="center">Christmas Wishes</h1>
<p align="center">Grow a Christmas tree, send it to your friends, and open the letters they hang on its branches.</p>

<p align="center">
  <a href="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml"><img src="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml/badge.svg?branch=main" alt="Christmas checks on main"></a>
  <a href="https://github.com/gougou12308/novelflow-christmas/stargazers"><img src="https://img.shields.io/github/stars/gougou12308/novelflow-christmas?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
  <a href="api/package.json"><img src="https://img.shields.io/badge/Node.js-22.13%2B-286443?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 22.13+"></a>
  <a href="api/server.js"><img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&amp;logo=sqlite&amp;logoColor=white" alt="SQLite"></a>
</p>
<p align="center">
  <a href="https://christmas.novelflow.top/?lang=en"><strong>Open NovelFlow</strong></a> ·
  <a href="https://christmas.novelflow.top/?join=earnnovel&amp;lang=en"><strong>Open EarnNovel</strong></a>
</p>
<p align="center"><a href="#start">Quick start</a> · <a href="#play">How to play</a> · <a href="#integration">App integration</a> · <a href="#project-links">Project links</a></p>

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/dress-mobile.en.jpg">
    <img src="docs/dress-desktop.en.jpg" width="860" alt="Tree wardrobe with a live Christmas tree preview and a choice of tree styles">
  </picture>
</p>
<p align="center"><a href="docs/dress-desktop.en.jpg">Desktop preview</a> · <a href="docs/dress-mobile.en.jpg">Mobile preview</a> · <a href="docs/how-to-play.zh.webp">Illustrated guide (Chinese)</a></p>

<a name="play"></a>

## How to play

| Who | What they do |
| --- | --- |
| Tree owner | Pick a name and tree style. Send friends a link or a poster with a QR code. Return in the same browser, or recover the tree on a new device using the public tree code and the private recovery key from Settings. |
| Friends | Visit the tree, choose an ornament and leave a signed or anonymous letter. Each friend’s first wish adds one star, even anonymously. Extra wishes, self-addressed letters and shares do not add stars. |
| Tree owner | Unlock new tree styles at 0, 3, 8, 15 and 20 stars without spending them. Try any locked tree and its decorations for free. Leaving the preview or sharing restores your own tree. Browsers without WebGL use a still image. |
| A wish arrives | A new ornament appears. The sender and message stay hidden. |
| One daily peek | Share your tree once per UTC day, then choose one letter and tap **Peek**. Reread opened letters anytime. More shares earn no extra peeks. Unused peeks expire at 00:00 UTC. |
| Christmas morning | On December 25, 2026 at 00:00 UTC, every remaining letter opens for its owner. Visitors never see private messages. Anonymous wishes stay anonymous. |
| Read letters | Open **Wishes** and choose **Received** or **Sent**. Swipe across the card or use the arrows to turn the page. You can reread letters you sent at any time. |

Opening the share panel or cancelling the system share sheet earns nothing. The site accepts a successful system share callback. After copying a link, saving a poster or opening a social app, return and confirm that you shared. This does not verify delivery. The same tree shares one daily allowance across devices. Letters already unlocked in the previous version stay readable.

**Decorating and rankings.** All 12 toppers turn with the tree. The global list includes 15 curated trees marked with a gold envelope. Rows only show a rank or featured marker, a tree thumbnail, the name and the wish count. They never link to a tree or reveal a letter. Trees appear by wish count, with user trees first on ties. Curated trees have no rank and stay out of friend circles, star totals and campaign metrics.

**NovelFlow.** An owner can paste their existing NovelFlow friend code into the share panel. Friends can copy it and enter it on the app’s new-user welcome page or under *Me*. The activity’s eight-character tree code is for visiting or recovering a tree. Previously shared Christmas links still open the original NovelFlow tree.

**NovelFlow Christmas gift.** Open the gift box on the tree page and copy `CHRISTMAS`. [Open or download NovelFlow](https://social.novelplatform.vip/s/JN9af8), go to *Me → Access Code*, paste the code and tap *Confirm* to redeem seven days of VIP once per account. The app confirms redemption. The gift code is separate from the friend code and tree code, and sharing or opening a letter won’t use the gift.

**EarnNovel.** Friends can leave a wish or follow the invitation to the App Store or Google Play, register, and take part in EarnNovel’s reading tasks. Each edition has its own trees, visitor identities, rankings, share links and posters. Stars unlock decorations. EarnNovel does not show the reading gift.

<a name="start"></a>

### Sharing the activity

Use separate [Facebook](https://christmas.novelflow.top/fb) and [Instagram](https://christmas.novelflow.top/ig) links for NovelFlow. Append `?lang=en` to open in English. For EarnNovel, append `&src=fb` or `&src=ig` after `?join=earnnovel`. [Link examples and reporting definitions (Chinese)](docs/channels.md)

For a public post, use the [NovelFlow landing page](https://christmas.novelflow.top/) or [EarnNovel landing page](https://christmas.novelflow.top/?join=earnnovel). Upload the unbranded image and remove the automatic link preview, which can show the default product. Leave the CID, country and personal tree code out of public posts.

To collect letters on your own tree, tap Share and copy the invitation link or save the QR poster. The link includes only the product page, visitor mode and a public tree code. If you arrived from the app, you can also visit a friend by entering their tree code in Settings and then return to your original tree.

## Quick start

**Preview the site locally.** From the repository root, start a static server and open either demo. The demo stores progress in the current browser.

```sh
python3 -m http.server 8011 --directory dist
```

[Local NovelFlow demo](http://127.0.0.1:8011/?offline=1&lang=en) · [Local EarnNovel demo](http://127.0.0.1:8011/earnnovel.html?offline=1&lang=en)

**Run the API and tests.** Use Node.js 22.13 or newer. In one terminal run `npm --prefix api start`. The API listens on `127.0.0.1:4190` by default. In another terminal, run the checks.

```sh
npm --prefix api test
npm ci --prefix test/browser
npm --prefix test/browser test
```

The browser tests require Google Chrome and start their own API and static server. They cover both editions’ tree, invitation and wish flows, edition isolation, wardrobe layouts, guest recovery and the Christmas opening time.

<a name="integration"></a>

## App integration

Each app’s welfare center displays an activity card in the app’s language. On tap, insert the two-letter country code and the current CID into the product URL. The site selects the market language and offers a language menu with 23 options covering 22 languages, including both Simplified and Traditional Chinese. Returning in the same app opens the same tree. Direct web visits keep a separate guest tree in the browser. To manage a welfare tree on another device, use its private recovery key. The configuration guide includes both destination URLs and card copy for every supported locale. [Activity card configuration (Chinese)](docs/welfare-christmas.md) · [Full activity requirements (Feishu, Chinese)](https://hi7mz08ahlv.feishu.cn/wiki/At5TwXrHLiuO8Qk6kFbcKDz8nsc)

**Optional account linking.** Both editions support guests. Activity-side sign-in has been tested with a mock account service. Production account integration, the native WebView and in-app friend-code entry still need verification. Once the account service is connected, guests can keep their tree and letters when they sign in. If the account already has a tree, the user chooses which tree to use. NovelFlow can also supply an existing friend code at sign-in. Manual entry is available today. [Account integration guide (Chinese)](docs/app-login.md)

## Code and deployment

| Location | Purpose |
| --- | --- |
| [NovelFlow entry](dist/index.html) · [EarnNovel entry](dist/earnnovel.html) | Each page loads its own invitation script. Both use [activity.js](dist/assets/activity.js), [activity.css](dist/assets/activity.css) and [wardrobe.css](dist/assets/wardrobe.css) for trees, wishes and decorations. |
| [API server](api/server.js) · [Login handler](api/login.js) | Node.js and SQLite. The API prefixes are `/api/novelflow/` and `/api/earnnovel/`. Older, unprefixed endpoints serve NovelFlow. |
| [API tests](test) · [Browser tests](test/browser) | Account linking, anonymous and repeat wishes, private recovery, the opening time and layouts at different screen sizes. |

Common endpoints include `session`, `me`, `profile`, `tree/:code`, `wishes`, `share`, `peek`, `ranking` and `recover`. Only NovelFlow supports `POST friend-code` to save or clear a friend code. The old `claim` endpoint is retired.

The Christmas site runs under `/opt/christmas/` with the `christmas-web.service` unit. Back up the current release before replacing it, then verify both public entry pages and `/api/health`.

<a name="project-links"></a>

## Project

When reporting a bug, include the edition (NovelFlow or EarnNovel), browser and steps to reproduce. [Report an issue](https://github.com/gougou12308/novelflow-christmas/issues) · [Commit history](https://github.com/gougou12308/novelflow-christmas/commits/main/) · [CI results](https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml)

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
