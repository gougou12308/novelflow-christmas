<div align="center">

# 🎄 Novelflow Christmas

**一棵会转的 3D 圣诞树，把「装饰 → 邀请 → 祝福 → 奖励」做成一条可度量的增长闭环**

`实时 3D 渲染` · `局部换装` · `服务端权威防刷` · `零依赖 API` · `中英双语`

[线上体验](https://christmas.novelflow.top/) · [API 一览](#api-一览) · [部署](#部署)

<img src="docs/hero-tree.jpg" alt="Novelflow Christmas 3D 圣诞树" width="100%">

</div>

> **English abstract** — Novelflow Christmas is an invite-driven holiday campaign experience for the Novelflow reading app. Users build a real-time 3D Christmas tree, friends hang wishes on it, and every new friend adds a star that unlocks new tree styles and VIP days. Identity, invitations, wishes and rewards are all decided server-side (HttpOnly session, transactional + idempotent writes, per-IP rate limiting), so the growth loop stays measurable and resistant to abuse.

---

## 这是什么

Novelflow Christmas 是 Novelflow 圣诞季的活动站。用户半分钟建一棵属于自己的 3D 圣诞树，把链接发给好友；好友在树上挂祝福、点亮星星；星星越多，解锁的树体越多、可领的 VIP 天数越多。所有身份、邀请关系、祝福与奖励都由服务端裁决，前端只负责体验。

<table>
<tr><td width="50%"><img src="docs/owner-view.jpg" alt="主人视角"></td><td width="50%"><img src="docs/dress-up.jpg" alt="局部换装"></td></tr>
<tr><td align="center">主人视角：祝福挂件、弹幕、星星与 VIP 进度</td><td align="center">换装：树体 / 树顶 / 灯光 / 礼物 / 彩带 / 场景</td></tr>
</table>

## 核心亮点

### 1. 自研 3D 树引擎

- 基于 three.js 从零编写的实时渲染引擎（`dist/assets/tree3d.js`，约 29 KB），不依赖任何现成的 3D 场景或模型
- 霜化针叶、星芒粒子、顶部光柱、螺旋灯串、立体礼物（盒盖 / 丝带 / 蝴蝶结 / 接触阴影）、树脚柔和接触阴影
- 10 款树体风格，5 个换装槽位共 49 个配件（树顶 12 / 灯光 10 / 礼物 10 / 彩带 8 / 场景 9）
- 全等级可 360° 拖拽旋转；移动端自动降像素比保帧率

### 2. 奇迹暖暖式局部换装

树体、树顶、灯光、礼物、彩带、场景六个标签页独立搭配，改哪件换哪件，实时预览。配件不设等级门槛，树体按星星档位解锁。

### 3. 服务端权威的增长与防刷

| 风险 | 处置 |
|---|---|
| 伪造身份 / 伪造奖励 | 身份只认 HttpOnly Cookie；星星、VIP 天数、档位解锁全部由服务端按库计算，前端传什么都不算 |
| 自邀 | 邀请码等于自己的树码时拒绝绑定 |
| 刷星 | 星星 = 收到祝福的**不同好友数**；同一好友多条留言只算 1 颗，自写祝福不加星 |
| 重复提交 | 留言 / 领奖走事务 + 幂等键；重复领奖 0 天、VIP 不叠加 |
| 偷看祝福 | 好友祝福在分享解锁或 2026-12-25 00:00 UTC 起向树主开放。公开树页仅展示挂件和署名 |
| 脚本刷接口 | 每 IP 每分钟限流（留言 / 分享 / 领奖 20 次，找回 10 次） |

### 4. 跨设备找回

在原设备的设置里保存公开树码和私密恢复密钥。换设备时输入这两项即可找回原树，原设备仍可访问。分享链接只包含公开树码。

### 5. 裂变闭环

建树 → 分享（WhatsApp / X / Facebook / Threads，优先拉起 App）→ 好友挂祝福 → 星星解锁树体与 VIP → 分享一次提前看祝福。5 档奖励：0 / 3 / 8 / 15 / 25 星 → 1 / 3 / 7 / 14 / 30 天 VIP。

### 6. 工程与交付

- **前端**：无构建、纯静态（HTML + 原生 JS + 预编译 CSS），首屏即树；显式离线演示使用 localStorage，在线建树以服务端保存成功为准
- **后端**：零第三方依赖，Node 22 内置 `node:http` + `node:sqlite`（WAL），单文件约 18 KB
- **部署**：rsync + systemd（`MemoryMax=512M`、`ProtectSystem=strict`），独立二级域名 + Caddy 自动 HTTPS

### 玩法参考与本站规则

[Deco My Tree](https://decomytree.net/) 的主要流程是分享树、选挂件、写祝福、圣诞节拆信。[AnyStories 圣诞树](https://christmas.anystories.app/) 的公开页面把每位新好友与一颗星联系起来。本站允许访客直接留言。重复来信会多挂一封信，星星按不同好友计算。树主发起社交分享可提前拆信，活动统一在北京时间 12 月 25 日 08:00 开封。复制树码或链接只用于邀请。

站内领取的 VIP 天数记在活动账本。App 会员发放仍待接入。海报在本机生成二维码，好友也可在设置里输入公开树码拜访。

## 系统架构

```
  浏览器 / App WebView ──► christmas.novelflow.top (Caddy)
                              │ /*                 │ /api/*
                     ┌────────▼────────┐   ┌───────▼────────────┐
                     │ dist 静态站      │   │ Node API :4190     │
                     │ 3D 引擎 + UI     │   │ 会话/邀请/祝福/领奖  │
                     └─────────────────┘   └───────┬────────────┘
                                                   │ 事务 + 幂等键
                                            ┌──────▼───────┐
                                            │ SQLite (WAL) │
                                            └──────────────┘
```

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

## 目录结构

```
.
├── dist/                  # 无构建静态站，对应线上 /opt/christmas/dist
│   ├── index.html         # 单文件应用（UI + 状态 + API 层）
│   └── assets/
│       ├── tree3d.js      # 自研 three.js 圣诞树引擎
│       ├── vendor/        # three.min.js、预编译 CSS
│       ├── gen/           # 挂件、树顶、缩略图（WebP）
│       └── fonts/         # 自托管字体
├── api/                   # 零依赖 Node 服务，对应线上 /opt/christmas/api
│   ├── server.js
│   └── package.json
└── docs/                  # 产品截图
```

## 本地运行

```bash
# 前端：任意静态服务器
cd dist && python3 -m http.server 8011     # http://127.0.0.1:8011/?offline=1 强制离线演示

# 后端
cd api && PORT=4190 HOST=127.0.0.1 DB_PATH=./data/christmas.sqlite3 node server.js
# 前端与后端同域时自动接入 /api；在线连接失败时提供重试
```

## 部署

```bash
npm --prefix api test
```

使用 `christmasdeploy@43.160.219.223`，先在 `/opt/christmas/releases/` 暂存新文件和本次被替换文件的备份，再安装到 `/opt/christmas/dist/` 和 `/opt/christmas/api/`。先发布静态依赖，再发布引用它们的 HTML。后端有改动时重启 `christmas-web.service`，检查公开健康接口和发布文件校验和。

环境变量 `PORT` / `HOST` / `DB_PATH` 由 systemd `EnvironmentFile` 注入。

## 路线图

- [ ] 网赚版：按有效人头回站阅读 10 分钟生效 + 礼品卡兑换通道（方案已定稿，待参数）
- [ ] 创作者激励：树视频投稿换奖励（入口显示尚未开放，待接服务端审核）
- [ ] App 账号打通：App 传签名身份或一次性 ticket，账号级同一棵树，VIP 直接发到 App 账号

## License

Proprietary · Novelflow 内部项目，未经授权不得对外分发。
