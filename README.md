# NovelFlow 圣诞树活动站

建一棵自己的圣诞树，把链接、树码或海报发给朋友。朋友可以直接选挂件、写祝福，树主在圣诞节拆信。站点支持中文和英文。

[中文版](https://christmas.novelflow.top/?lang=zh) · [English](https://christmas.novelflow.top/?lang=en) · [自动检查](https://github.com/gougou12308/novelflow-christmas/actions/workflows/christmas.yml)

## 手机和电脑怎样换装

从首页点「换装」。手机竖屏上方保留整棵树，下方可以单独滚动选配件。宽屏和手机横屏把树放在左侧、选项放在右侧。点选后保存，点「完成」回到树页。键盘也可用 Esc 返回。

<table>
<tr><th>电脑换装</th><th>手机换装</th></tr>
<tr><td width="72%"><img src="docs/dress-up.jpg" alt="电脑上左侧显示完整圣诞树，右侧按档位选择树型"></td><td width="28%"><img src="docs/mobile-dress-up.jpg" alt="手机上方展示整树，下方切换树体、树顶等分类"></td></tr>
</table>

可搭配树体、树顶、灯光、礼物、彩带和场景。10 款树型按星数解锁。树型卡直接加载由同一套 3D 模型生成的 WebP 小图。支持 WebGL 的浏览器可以拖动树体旋转；没有 WebGL 时显示静态树型预览。[电脑首页](docs/hero-tree.jpg) · [手机首页](docs/owner-view.jpg)

## 分享、祝福与拆信

| 用户操作 | 活动站的处理 |
|---|---|
| 建树、换装 | 输入昵称并选择树型。线上保存成功后，再显示新状态。 |
| 邀请好友 | 可复制链接、分享 8 位公开树码或下载带二维码的海报。海报二维码在浏览器内生成。好友也可在设置里用树码拜访。 |
| 寄信 | 访客可以署名或匿名。同一好友给同一棵树寄两封信，树主收到两封、获得 1 星。给自己写信不增加星数。 |
| 拆信 | 树主从社交分享入口发起分享，可提前看好友来信。2026 年 12 月 25 日 00:00 UTC（北京时间 08:00）自动开封。复制链接或树码用于邀请。公开树页只显示挂件和署名。 |
| 翻信 | 在「祝福」里打开收到的信，左右滑动或点箭头翻页。设置里可下载拆信日历。 |
| 看榜 | 按收到的信件数排序，同分看星数。好友榜依据邀请和寄信关系生成，匿名来信保护寄件人身份。 |
| 换设备 | 原设备在设置中查看私密恢复密钥。新设备输入树码和密钥后即可找回原树。公开树码可放心分享，请自行保管恢复密钥。 |

### 奖励进度

| 所需星数 | 0 | 3 | 8 | 15 | 25 |
|---|---:|---:|---:|---:|---:|
| 各档可领的 VIP 天数 | 1 | 3 | 7 | 14 | 30 |

每档只能领取一次，已领天数记录在活动站。App 会员实际发放、创作者投稿审核和 EarnNovel 奖励结算仍待接入。

玩法参考了 [Deco My Tree](https://decomytree.net/) 的挂件寄信和 [AnyStories 圣诞树](https://christmas.anystories.app/) 的首次好友加星设计。

## 本地运行与验收

从仓库根目录启动静态演示，然后打开下方地址。演示数据保存在当前浏览器。

```sh
python3 -m http.server 8011 --directory dist
# http://127.0.0.1:8011/?offline=1&lang=zh
```

联调需要 Node.js 22.13 或以上版本。前端同域的 `/api/` 请求应转发到后端。以下命令分别运行 API 和测试。

```sh
npm --prefix api start
npm --prefix api test

# 浏览器测试使用已安装的 Google Chrome
npm ci --prefix test/browser
npm --prefix test/browser test
```

- API 测试用两个独立身份核对定时开封、公开页隐私、恢复密钥、重复留言和领奖。
- 浏览器回归从首页点进换装，检查首帧渲染、切换配件、返回和分享入口，覆盖手机竖屏、横屏、平板和电脑，另测无 WebGL 的静态预览。
- 本轮人工操作和尺寸复核覆盖 320 至 1920 CSS 像素宽，并在 macOS WebKit 的 390 × 844 视口验证换装。手机尺寸均为浏览器模拟。

## API 一览

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 健康检查（含库状态、用户数） |
| POST | `/api/session` | 建会话；带 `inv` 绑定邀请人（禁自邀） |
| GET | `/api/me` | 当前状态：树码、星星、祝福、VIP、已领档位 |
| POST | `/api/profile` | 改名字 / 换树 / 换装（服务端校验星星门槛） |
| GET | `/api/tree/:code` | 看别人的树（不返回祝福正文） |
| POST | `/api/wishes` | 留言挂件（幂等；返回是否首条、主人星数） |
| POST | `/api/share` | 标记已分享，解锁提前看祝福 |
| POST | `/api/claim` | 按档位领 VIP 天数（事务 + 幂等） |
| POST | `/api/recovery-key` | 当前树主在设置中查看自己的恢复密钥 |
| POST | `/api/recover` | 校验树码和私密恢复密钥后绑定设备 |
| GET | `/api/ranking` | 按收到的信件数排序，同分看星数。scope=circle 仅看本人、有邀请关系或互寄过祝福的树，匿名来信不向收件人暴露寄件人树码 |

数据表：`users`（树与资料）、`wishes`（祝福）、`claims`（领奖记录）、`idem`（幂等键）。

## 项目与部署

- `dist/index.html` 提供界面、交互、双语文案和 API 对接。`dist/assets/wardrobe.css` 管理换装布局，`dist/assets/tree3d.js` 渲染实时树体，`dist/assets/gen/` 存放静态素材。
- `api/server.js` 使用 Node.js 内置 HTTP 和 SQLite。会话依赖 HttpOnly Cookie。星数、换装资格和领取天数由服务端核定。
- 部署圣诞站使用 `christmasdeploy@43.160.219.223`，在 `/opt/christmas/releases/` 暂存文件并备份旧版。先安装静态依赖，再切换 HTML。后端有变化时才重启 `christmas-web.service`。发布后检查公开健康接口和文件校验和。

## License

Proprietary · NovelFlow 内部项目。第三方库和字体按各自许可使用。
