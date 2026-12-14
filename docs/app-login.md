# 圣诞活动账号绑定（可选）

福利社按钮带 CID 打开专属树，country 决定网页的默认语言，站外游客按浏览器 Cookie 参与。客户端配置和换设备说明见[福利社入口](welfare-christmas.md)。以下接口仅用于另行接入正式账号、把游客树绑定到账号。

圣诞站已为三个产品提供下列接口。真实账号服务与福利社 WebView 仍待联调。生产按产品独立开启。

## 各产品需提供什么

| 产品 | 已有线索 | 接入需要 |
|---|---|---|
| EarnNovel | TG Join 的交接记录约定，由公司后端从 App 登录态读取 CID 和账号 UID，再返回带一次性凭据的 Bot 链接。 | 复用读取当前 UID 的服务端能力，为圣诞活动提供登录承接 URL。确定站外用户走哪个官方登录页。 |
| NovelFlow | 福利社旧活动的入口可跳 H5。现有推广站登录面向推广者，当前资料尚未确认可用于阅读 App 账号的接口。 | 提供读取当前读者 UID 的账号服务、福利社 WebView 的登录承接 URL，以及站外官方登录入口。 |
| Novelvio | 支持独立福利社和游客树。 | 提供自己的登录承接 URL 和签发票据的服务端凭据，不复用 EarnNovel 的账号身份。 |

每个产品需要一组独立服务端凭据、测试账号和可打开福利社卡片的测试包或入口。活动服务按「产品 + 稳定 UID」找树。账号服务从已验证的会话中取得 UID，网页传来的 CID、树码和昵称只作活动上下文。

## 一次登录怎么走

1. 用户在活动页面选择本产品的账号登录。
2. H5 向本站 `POST /api/{产品}/login/start` 发送产品和站内返回位置。活动服务生成五分钟有效的 `state`，并用 HttpOnly Cookie 标记发起浏览器。H5 打开配置好的产品登录承接 URL，其中含 `state` 和 `cancel_uri`。
3. 产品登录承接页在 WebView 中复用现有 App 登录态，在普通浏览器中完成官方登录。产品**后端**向活动站申请票据。账号标识须来自此刻的已验证会话。
4. 产品将当前浏览器导航到响应里的 `callback`。H5 把网址片段中的票据发给 `POST /api/{产品}/login/finish`，核对发起浏览器、产品和有效期后回到活动。取消时返回 `cancel_uri`。产品仅允许跳回圣诞活动站，回跳要使用发起时的浏览器或 WebView。
5. 账号无树时原地绑定，树码、来信和星数全部保留。账号已有树且游客也有进度时，让用户选「回到账号原树」或「继续用游客树」，并提供游客树的找回资料。不同产品使用相同 UID 时，仍各自拥有一棵树。退出活动只影响当前浏览器。

### 产品后端调用

```http
POST /api/earnnovel/login/ticket
Authorization: Bearer <本产品服务端密钥>
Content-Type: application/json

{"product":"earnnovel","subject":"<当前登录账号的稳定UID>","state":"<本次活动登录state>"}
```

NovelFlow 和 Novelvio 分别使用 `POST /api/novelflow/login/ticket` 和 `POST /api/novelvio/login/ticket`，请求中的 `product` 也要对应替换。活动页已移除好友码，旧版登录请求中的 `friendCode` 会被忽略。树码和私密找回密钥仍按原规则使用。

成功返回 `{"callback":"https://christmas.novelflow.top/…#xmas_state=…&xmas_ticket=…"}`。同一账号、同一有效请求重试返回相同票据。凭据错误返回 401，过期、产品不匹配或已完成返回 409。浏览器换设备或超时应从原入口重新发起。分享链接只保留产品路径、来源标签、访客模式和公开树码。

### 部署与验收

每个产品配置 `XMAS_NOVELFLOW_LOGIN_URL`、`XMAS_EARNNOVEL_LOGIN_URL` 或 `XMAS_NOVELVIO_LOGIN_URL` 和相应的 `_LOGIN_KEY`。URL 使用 HTTPS，每个 KEY 至少 32 个字符，单独随机生成并只分发给对应产品后端。两项都缺省时该产品保持关闭。`GET /api/{产品}/login/options` 返回当前可用产品。正式账号服务未接通时，普通入口继续使用游客树。带 CID 的福利社入口独立运行。恢复密钥只用于找回本产品的活动树。

| 已在本地验证（真实浏览器、活动 API、SQLite，三个福利社入口，模拟 NovelFlow、EarnNovel 账号服务） | 还需真实 App 验证 |
|---|---|
| 游客建树、好友寄信、登录保留原链接和来信、另一浏览器回到同一棵树 | iOS、Android 各点福利社 Join，核对与 App 当前读者 UID 一致 |
| 两产品 UID 相同仍隔离、账号已有树时的两个选择、取消、退出本设备 | 站外官方登录往返同一浏览器、App 内切换账号、应用内嵌浏览器的 Cookie 和回跳 |
| 票据过期、浏览器不匹配、重复提交、跨产品错配 | 各产品测试环境发起一次真实服务端出票并核对结果 |

运行 `npm --prefix api test` 和 `npm --prefix test/browser test` 可复测活动侧。
