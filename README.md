# 圣诞树活动站

| 活动入口 | 好友打开邀请后 |
|---|---|
| [NovelFlow 圣诞树](https://christmas.novelflow.top/novelflow.html?lang=zh) | 可以给树主留言，也可以复制树主已有的 NovelFlow 好友分享码，到 App 的新用户承接页或「我的」填写。 |
| [EarnNovel 圣诞树](https://christmas.novelflow.top/earnnovel.html?lang=zh) | 可以给树主留言，或从邀请页前往 App Store / Google Play，下载并注册 EarnNovel，按 App 内规则参加阅读任务。 |

两版各有自己的树、访客身份、榜单、分享链接和海报。老的圣诞站首页及已发出的树链接继续进入 NovelFlow。两版支持中英文，网址加 `lang=en` 可打开英文版。[飞书开发需求](https://hi7mz08ahlv.feishu.cn/wiki/At5TwXrHLiuO8Qk6kFbcKDz8nsc) · [自动检查](https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml)

福利社活动卡的展示、按钮和跳转地址见[App 福利社入口配置](docs/welfare-christmas.md)。

## NovelFlow 的好友分享码

树主建树后，在分享页粘贴从 NovelFlow App 复制的好友分享码，点「保存」。好友打开树，点「好友的 NovelFlow 邀请」即可复制。没有填写分享码也能建树、寄信。活动站的 8 位树码只用来拜访或找回树。新老用户资格及填写结果沿用 App 现有规则。

活动站也支持由 NovelFlow 账号后端在登录时带回已有分享码。真实账号接口尚待联调，目前可用的是树主手动粘贴的方式。

## EarnNovel 的注册邀请

邀请页和分享文案介绍在 EarnNovel 注册、读小说、做任务，商店按钮分别指向 EarnNovel 的 iOS 和 Android 应用。两版活动均不发 VIP、金币或现金。EarnNovel 的注册和任务收益由 App 处理，活动页的打开、点击或留言均不能作为注册成功的依据。

## 建树、装扮和拆信

- **建树与找回。** 游客起昵称、选树型后即可分享。同一浏览器记住每版各自的树。换设备时，在对应版本用公开树码和私密恢复密钥找回。设置里可查看密钥。
- **分享与寄信。** 可复制链接、发社交邀请、下载带二维码的海报。好友免登录，选一个挂件，匿名或署名寄信。同一个访客重复留言，信会全部保留，只有第一封为树主增加一颗装扮星。
- **换装。** 0、3、8、15、25 星逐档开放树型。手机竖屏上方看树，下方选配件；电脑左侧看树，右侧选配件。「完成换装」固定可见。无 WebGL 时显示树型静态图。
- **拆信。** 树主可从社交分享入口提前解锁。2026 年 12 月 25 日 00:00 UTC（北京时间 08:00）自动开封，可在「祝福」中左右翻信。公开树页只展示挂件和署名。
- **App 登录。** 账号服务开通后，福利社 Join 可沿用本产品 App 身份，游客登录后可保留已有树和祝福。账号已有树时由本人选择。当前已用模拟账号服务验证活动侧流程。正式 App 的 WebView、账号绑定与原生填码仍需各产品测试环境。[登录接口和验收范围](docs/app-login.md)

[NovelFlow 电脑首页](docs/hero-tree.jpg) · [电脑换装](docs/dress-up.jpg) · [EarnNovel 手机首页](docs/owner-view.jpg) · [手机换装](docs/mobile-dress-up.jpg)

## 本地运行与检查

Node.js 22.13+。本地静态演示可使用下列任一独立入口。

```sh
python3 -m http.server 8011 --directory dist
# http://127.0.0.1:8011/novelflow.html?offline=1&lang=zh
# http://127.0.0.1:8011/earnnovel.html?offline=1&lang=zh
```

```sh
npm --prefix api start
npm --prefix api test
npm ci --prefix test/browser
npm --prefix test/browser test
```

浏览器测试自带静态服务和 API 转发，需要 Google Chrome。覆盖两版真实页面的建树、邀请、寄信、模拟 App 登录、装扮布局和无 WebGL 回退。API 测试覆盖产品隔离、重复留言、私密找回和圣诞开封时间。

## 代码和部署

- `dist/novelflow.html` 和 `dist/earnnovel.html` 分别加载自己的邀请脚本。通用树、祝福与装扮由 `dist/assets/activity.js`、`activity.css` 和 `wardrobe.css` 提供。
- 后端使用 Node.js 和 SQLite。两版分别使用 `/api/novelflow/` 与 `/api/earnnovel/`。无产品前缀的历史接口保留给 NovelFlow。常用接口有 `session`、`me`、`profile`、`tree/:code`、`wishes`、`share`、`ranking`、`recover`。仅 NovelFlow 提供 `POST friend-code` 保存或清除树主的 App 分享码。历史 `claim` 接口已关闭。
- 发布范围为 Christmas 站的 `/opt/christmas/` 和 `christmas-web.service`。替换前备份旧文件，发布后验证两个公开入口及 `/api/health`。

Proprietary · 第三方库与字体按各自许可使用。
