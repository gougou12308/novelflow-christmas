<a name="top"></a>
<p align="center"><strong>简体中文</strong> · <a href="README.en.md" lang="en">English</a></p>

<p align="center"><img src="docs/christmas-mark.svg" width="80" alt=""></p>
<h1 align="center">圣诞祝福</h1>
<p align="center">把圣诞树发给朋友，收下他们写的悄悄话。每天分享可提前拆一封，圣诞节全部揭晓。</p>

<p align="center">
  <a href="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml"><img src="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml/badge.svg?branch=main" alt="Christmas checks on main"></a>
  <a href="https://github.com/gougou12308/novelflow-christmas/stargazers"><img src="https://img.shields.io/github/stars/gougou12308/novelflow-christmas?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
  <a href="api/package.json"><img src="https://img.shields.io/badge/Node.js-22.13%2B-286443?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 22.13+"></a>
  <a href="api/server.js"><img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&amp;logo=sqlite&amp;logoColor=white" alt="SQLite"></a>
</p>
<p align="center">
  <a href="https://christmas.novelflow.top/?lang=zh"><strong>打开 NovelFlow</strong></a> ·
  <a href="https://christmas.novelflow.top/?join=earnnovel&amp;lang=zh"><strong>打开 EarnNovel</strong></a> ·
  <a href="https://christmas.novelflow.top/?join=novelvio&amp;lang=zh"><strong>打开 Novelvio</strong></a>
</p>
<p align="center"><a href="#start">快速开始</a> · <a href="#play">活动玩法</a> · <a href="#sharing">分享与归因</a> · <a href="#integration">客户端接入</a> · <a href="#project-links">项目动态</a></p>

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/mobile-dress-up.jpg">
    <img src="docs/dress-up.jpg" width="860" alt="换装页面，保留整树预览，点选树型即可试装">
  </picture>
</p>
<p align="center"><a href="docs/dress-up.jpg">电脑换装</a> · <a href="docs/mobile-dress-up.jpg">手机换装</a></p>

<a name="play"></a>

## 活动玩法

| 谁来操作 | 怎么玩 |
| --- | --- |
| 树主建树 | 起昵称、选树型，把链接或带二维码的海报发给朋友。同一浏览器能回到原树。换设备时，用设置里的公开树码和私密恢复密钥找回。 |
| 好友挂祝福 | 打开树，选挂件，匿名或署名留一封信。同一好友首次留言给树主加 1 颗星，匿名也算。重复留言、自己写和分享不加星。 |
| 树主换装 | 0、3、8、15、20 星逐档解锁，不消耗星星。所有树型都能免费预览。预览时可试换顶饰，退出或分享时恢复自己的树。无 WebGL 时显示静态树型。 |
| 收到祝福 | 树上出现新挂件，先不显示来信人和正文。 |
| 每日偷看 | 分享自己的树，任选一封点「偷看这封」。每棵树每天最多拆 1 封，已拆可反复读。多分享不加次数，未用机会在 UTC 零点（北京时间 08:00）清零。 |
| 圣诞拆信 | 2026 年 12 月 25 日 00:00 UTC（北京时间 08:00）树主可读全部来信。访客始终看不到正文，匿名信不显示真实署名。 |
| 回看祝福 | 点底部「祝福」，选择「收到的」或「送出的」。手机左右滑动信纸翻页，电脑可点左右箭头。自己寄出的信随时可以回看。 |

只打开面板或取消系统分享不算。系统分享成功返回后自动获得机会。复制链接、保存海报或跳转社交平台后，分享完需返回点「我已分享」。网页无法核实好友是否收到。同一棵树跨设备共用次数。旧版已解锁的信保留可读。

**换装与榜单**　拖动圣诞树时，12 款树顶装饰都会随树身转动。全球榜按祝福数穿插展示 15 棵精选树，同数时用户的树在前。金色信封标识精选。点树图或昵称进入树页，可以挂祝福，也可以返回原榜。访客始终看不到其他人的署名和信件正文。精选树由活动维护，按品牌独立收信，不占用户排名，不进入好友圈。每棵树保留 1～3 个初始挂件，之后按实际留言增加。

<a name="sharing"></a>

## 分享与归因

| 版本 | 公开入口 | 好友点开邀请后 |
| --- | --- | --- |
| NovelFlow | [活动首页](https://christmas.novelflow.top/) · [Discord](https://christmas.novelflow.top/discord) | App Store 和 Google Play 分开归因。圣诞书礼单独统计。 |
| EarnNovel | [活动首页](https://christmas.novelflow.top/?join=earnnovel) | 可从 App Store 或 Google Play 下载，阅读任务和奖励以 App 为准。 |
| Novelvio | [活动首页](https://christmas.novelflow.top/?join=novelvio) | 只跳 Google Play，包名 `com.novelvio.cash`。 |

**发社媒**　用[分渠道链接表](docs/channels.md)选择产品和渠道。活动链接可指定语言，公开帖子无需 CID 或树码。每个版本有独立的分享预览图、访客身份、树和榜单。

**邀好友**　在自己的树上点「分享给朋友」。复制链接、系统分享和二维码海报都指向这棵树。链接包含来源 `src`、访客模式和公开树码，好友按自己的语言打开。树码可公开，恢复密钥只留给自己。

**领取书礼**　只有 NovelFlow 显示礼盒。复制 `CHRISTMAS`，点「打开或下载 NovelFlow」，在 App「我的 → 权益码」里粘贴并确认，领取 7 天 VIP。每个账号限领一次，以 App 提示为准。星星只用于解锁树型，分享、偷看和领取书礼互不影响。

**核对数据**　活动站统计访问、建树和留言。NovelFlow 好友邀请按商店分别记录，礼盒另用一条链接。安装和激活看 AppsFlyer，兑换看权益码后台。详情见[按钮归因与报表口径](docs/channels.md#stores)。

<a name="start"></a>

## 快速开始

在仓库根目录启动静态演示，进度只保存在当前浏览器。示例信件保留各自的原文。跨设备留言和账号功能需要 API。

```sh
python3 -m http.server 8011 --bind 127.0.0.1 --directory dist
```

[本地 NovelFlow](http://127.0.0.1:8011/?offline=1&lang=zh) · [本地 EarnNovel](http://127.0.0.1:8011/earnnovel.html?offline=1&lang=zh) · [本地 Novelvio](http://127.0.0.1:8011/novelvio.html?offline=1&lang=zh)

使用 Node.js 22.13 或更新版本和 Google Chrome 运行检查。浏览器测试会自行启动独立服务和临时数据库。

```sh
npm --prefix api test
npm ci --prefix test/browser
npm --prefix test/browser test
```

单独运行后端可用 `npm --prefix api start`，默认监听 `127.0.0.1:4190`。浏览器测试覆盖三个产品、23 个语言选项、分享与匿名寄信、排行榜拜访、换装、找回树和拆信时间。

<a name="integration"></a>

## 客户端接入

福利社卡片按 App 语言显示。点击时把当前产品、两位国家码和 CID 填入[福利社入口模板](docs/welfare-christmas.md)。同一产品和 CID 回到原树。新设备首次打开已有树时，需用恢复密钥才能管理。普通网页按浏览器 Cookie 保留独立游客树。

网页支持 **22 种语言、23 个选项**，简繁中文分开。依次使用有效国家码、链接语言、上次手选、浏览器语言、英语。地球按钮可手动切换。浏览器标签固定为 `Christmas Tree`。

正式账号绑定是可选功能。游客已有树和来信时，登录后可保留。三款产品都支持福利社与游客入口，账号流程使用模拟服务测试，真实 App 登录与 WebView 仍待联调。[账号接入说明](docs/app-login.md) · [飞书需求](https://hi7mz08ahlv.feishu.cn/wiki/At5TwXrHLiuO8Qk6kFbcKDz8nsc)

## 代码与部署

| 位置 | 用途 |
| --- | --- |
| [NovelFlow](dist/index.html) · [EarnNovel](dist/earnnovel.html) · [Novelvio](dist/novelvio.html) | 各自加载品牌脚本，共用[活动逻辑](dist/assets/activity.js)、[样式](dist/assets/activity.css)和[换装布局](dist/assets/wardrobe.css)。 |
| [语言配置](dist/assets/i18n.js) · [翻译](dist/assets/locales) | 国家映射、语言选择和按需加载的文案。修改资源后同步更新引用的内容哈希。 |
| [活动 API](api/server.js) · [登录](api/login.js) · [渠道报表](api/channels.js) | SQLite。前缀为 `/api/novelflow/`、`/api/earnnovel/`、`/api/novelvio/`。历史无前缀接口保留给 NovelFlow。 |
| [自动检查](test) · [浏览器回归](test/browser) | 验证品牌隔离、语言、信件隐私和手机、电脑端交互。 |

活动目录 `/opt/christmas/`，服务 `christmas-web.service`。发布前备份，发布后核对三个公开入口、旧链接兼容性与 `/api/health`。

<a name="project-links"></a>

## 项目链接

反馈问题时请附上活动版本（NovelFlow、EarnNovel 或 Novelvio）、浏览器和复现步骤。 [提交 Issue](https://github.com/gougou12308/novelflow-christmas/issues) · [更新记录](https://github.com/gougou12308/novelflow-christmas/commits/main/) · [查看 CI 结果](https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml)

<p align="center">
  <a href="https://www.star-history.com/?repos=gougou12308%2Fnovelflow-christmas&amp;type=date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=gougou12308/novelflow-christmas&amp;type=date&amp;theme=dark">
      <img src="https://api.star-history.com/chart?repos=gougou12308/novelflow-christmas&amp;type=date" width="560" alt="本仓库 GitHub Stars 趋势图">
    </picture>
  </a>
</p>

项目采用专有授权。随附的第三方库和字体遵循各自许可。

<p align="center"><a href="#top">↑ 返回顶部</a> · <a href="README.en.md">English</a></p>
