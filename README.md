<a name="top"></a>
<p align="center"><strong>简体中文</strong> · <a href="README.en.md" lang="en">English</a></p>

<p align="center"><img src="docs/christmas-mark.svg" width="80" alt=""></p>
<h1 align="center">圣诞祝福</h1>
<p align="center">种一棵圣诞树，发给朋友。等到圣诞早晨，拆开他们挂在枝头的信。</p>

<p align="center">
  <a href="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml"><img src="https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml/badge.svg?branch=main" alt="Christmas checks on main"></a>
  <a href="https://github.com/gougou12308/novelflow-christmas/stargazers"><img src="https://img.shields.io/github/stars/gougou12308/novelflow-christmas?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
  <a href="api/package.json"><img src="https://img.shields.io/badge/Node.js-22.13%2B-286443?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 22.13+"></a>
  <a href="api/server.js"><img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&amp;logo=sqlite&amp;logoColor=white" alt="SQLite"></a>
</p>
<p align="center">
  <a href="https://christmas.novelflow.top/?lang=zh"><strong>打开 NovelFlow 圣诞树</strong></a> ·
  <a href="https://christmas.novelflow.top/?join=earnnovel&amp;lang=zh"><strong>打开 EarnNovel 圣诞树</strong></a>
</p>
<p align="center"><a href="#start">快速开始</a> · <a href="#play">活动玩法</a> · <a href="#integration">客户端接入</a> · <a href="#project-links">项目动态</a></p>

<p align="center">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/mobile-dress-up.jpg">
    <img src="docs/dress-up.jpg" width="860" alt="换装页面，保留整树预览，点选树型即可试装">
  </picture>
</p>
<p align="center"><a href="docs/dress-up.jpg">电脑换装</a> · <a href="docs/mobile-dress-up.jpg">手机换装</a> · <a href="docs/how-to-play.zh.webp">一图看懂玩法</a></p>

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

**换装与榜单**　拖动圣诞树时，12 款树顶装饰都会随树身转动。全球榜按祝福数穿插展示 15 棵精选树，同数时用户的树在前。金色信封标识精选。榜单只展示名次或标记、树型缩略图、昵称和祝福数，无法进入树页或展开祝福。精选内容不占名次，不进好友圈，也不生成星星或分享记录。

**NovelFlow** 的树主可以把 App 里已有的好友分享码贴到分享页。朋友从树上复制后，在 App 新用户承接页或「我的」填写。活动的 8 位树码用于拜访或找回树。原先发出的圣诞站链接仍可访问 NovelFlow 的树。

**NovelFlow 圣诞书礼**　点树页右侧的礼盒，复制 `CHRISTMAS`，点[打开或下载 NovelFlow](https://social.novelplatform.vip/s/JN9af8)，到 App 的「我的 → 权益码」粘贴并确认，即可兑换 7 天 VIP。每个账号限领一次，以 App 成功提示为准。这个码与好友分享码、树码各自独立，分享和偷看不消耗礼物。

**EarnNovel** 的树主分享自己的树后，朋友可以留言，也可以从邀请页前往 App Store 或 Google Play，注册后参加 App 内的阅读任务。两版的树、访客身份、榜单、分享链接和海报各自独立。星星只解锁装扮。EarnNovel 不展示阅读礼盒。

<a name="start"></a>

### 如何分享

NovelFlow 的 [Facebook 帖子](https://christmas.novelflow.top/fb) 和 [Instagram 帖子](https://christmas.novelflow.top/ig) 可以分别统计。加 `?lang=en` 可直接打开英文页。EarnNovel 在 `?join=earnnovel` 后追加 `&src=fb` 或 `&src=ig`。[链接示例和统计口径](docs/channels.md)

在社媒发活动介绍时，使用 [NovelFlow 公开入口](https://christmas.novelflow.top/) 或 [EarnNovel 公开入口](https://christmas.novelflow.top/?join=earnnovel)。站外发帖请附上无品牌配图，移除平台自动生成的品牌预览卡。公开发帖无需添加 CID、国家码或个人树码。

邀请朋友给自己的树写信时，在树页点「分享」并复制链接或保存二维码海报。邀请链接只包含产品页面、访客标识和公开树码。从福利社进入后，也可以在设置里输入朋友的树码，拜访完点「回到我的树」。

## 快速开始

**本地看页面。** 在仓库根目录启动静态服务，打开任一演示地址。演示进度保存在当前浏览器。

```sh
python3 -m http.server 8011 --directory dist
```

[本地 NovelFlow 演示](http://127.0.0.1:8011/?offline=1&lang=zh) · [本地 EarnNovel 演示](http://127.0.0.1:8011/earnnovel.html?offline=1&lang=zh)

**运行 API 并测试。** 需要 Node.js 22.13+。在一个终端运行 `npm --prefix api start`，默认监听 `127.0.0.1:4190`。在另一个终端运行以下测试。

```sh
npm --prefix api test
npm ci --prefix test/browser
npm --prefix test/browser test
```

浏览器测试需要 Google Chrome，会自行启动测试用 API 和静态服务。测试覆盖两版建树、邀请、寄信、跨版隔离、装扮布局、游客找回和圣诞开封时间。

<a name="integration"></a>

## 客户端接入

福利社只需展示活动卡，按 App 语言显示标题、按钮，点击时将两位国家码（country）和当前用户的 CID 填进本产品的网址。网页按国家显示语言，支持 22 种语言、23 个选项（中文分简繁），可点地球按钮切换。同一 App 再点回到原树，普通网页按浏览器 Cookie 保留独立游客树。换设备用恢复密钥重新管理福利社树。两版地址、国家映射和各语种的卡片文案可直接复制。[福利社入口配置](docs/welfare-christmas.md) · [完整活动需求（飞书）](https://hi7mz08ahlv.feishu.cn/wiki/At5TwXrHLiuO8Qk6kFbcKDz8nsc)

**福利社 CID 入口已独立实现。** 如需绑定正式 App 账号，可另行对接账号服务。 目前两版均支持游客参与；活动侧已用模拟账号服务验证登录绑树。正式账号接口、App WebView 和原生填码仍待联调。账号服务开通后，登录可保留游客树与来信；账号已有树时可选择要保留使用的树。NovelFlow 还可由账号后端带回好友分享码，目前支持手动粘贴。[登录接入说明](docs/app-login.md)

## 代码与部署

| 位置 | 用途 |
| --- | --- |
| [NovelFlow 入口](dist/index.html) · [EarnNovel 入口](dist/earnnovel.html) | 每个入口加载本产品的邀请脚本。树、祝福与装扮共用 [activity.js](dist/assets/activity.js)、[activity.css](dist/assets/activity.css) 和 [wardrobe.css](dist/assets/wardrobe.css)。 |
| [API 服务](api/server.js) · [登录处理](api/login.js) | Node.js + SQLite，接口前缀分别为 `/api/novelflow/`、`/api/earnnovel/`。历史无前缀接口保留给 NovelFlow。 |
| [API 测试](test) · [浏览器回归](test/browser) | 测试账号绑定、匿名寄信、重复留言、私密恢复、开封时间，以及操作在不同屏幕尺寸下的表现。 |

常用接口有 `session`、`me`、`profile`、`tree/:code`、`wishes`、`share`、`peek`、`ranking` 和 `recover`。仅 NovelFlow 提供 `POST friend-code` 来保存或清空好友分享码。历史领奖接口 `claim` 已关闭。

圣诞站的部署目录为 `/opt/christmas/`，服务名为 `christmas-web.service`。发布前备份，发布后检查两个公开入口和 `/api/health`。

<a name="project-links"></a>

## 项目链接

反馈问题时请附上活动版本（NovelFlow 或 EarnNovel）、浏览器和复现步骤。 [提交 Issue](https://github.com/gougou12308/novelflow-christmas/issues) · [更新记录](https://github.com/gougou12308/novelflow-christmas/commits/main/) · [查看 CI 结果](https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml)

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
