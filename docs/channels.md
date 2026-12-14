# 圣诞树活动链接与统计

## 公开发帖

复制对应链接即可，默认跟随访客语言。指定英语时，NovelFlow 短地址加 `?lang=en`，已有 `?src=` 的地址追加 `&lang=en`。不在帖子里填写 CID、国家码或个人树码。

| 渠道 | NovelFlow | EarnNovel | Novelvio |
| --- | --- | --- | --- |
| Telegram | https://christmas.novelflow.top/tg | https://christmas.novelflow.top/earnnovel.html?src=tg | https://christmas.novelflow.top/novelvio.html?src=tg |
| Discord | https://christmas.novelflow.top/discord | https://christmas.novelflow.top/earnnovel.html?src=discord | https://christmas.novelflow.top/novelvio.html?src=discord |
| Facebook | https://christmas.novelflow.top/fb | https://christmas.novelflow.top/earnnovel.html?src=fb | https://christmas.novelflow.top/novelvio.html?src=fb |
| Instagram | https://christmas.novelflow.top/ig | https://christmas.novelflow.top/earnnovel.html?src=ig | https://christmas.novelflow.top/novelvio.html?src=ig |

- **选择预览图**　社媒抓取通常先读 HTML。上表用产品直达地址，分别返回蓝色、红色、狐狸三张 1200 × 630 的无品牌预览图。`?join=` 用于[福利社](welfare-christmas.md)，浏览器执行跳转前会先读到默认蓝图。平台可能缓存旧图。
- **指定渠道**　入口路径的渠道名优先，其次为 `src`、`utm_source`。可识别 `fb`、`ig`（兼容 `ins`）、`tg`、`discord`、`wa`、`x`、`threads`、`tiktok`、`youtube`。未知来源按 `direct` 处理。标签只能说明使用了哪条链接。
- **邀请好友**　分享链接包含 `src`、`view=visitor`、公开树码 `code` 和产品路径。复制链接、系统分享、海报默认保留已识别的渠道，未知时用 `src=share`。点具体社交平台按钮时改用对应平台的标签。分享不携带 CID、语言、国家或找回密钥。
- **查看归因**　访问他人的有效用户树记作 `friend`，即使带 `src=tg` 也不会再算一次 TG 投放。加 `--friend-sources` 可看已识别的好友来源，默认 `share` 无细分渠道。福利社专属树记作 `welfare`。精选树不绑定邀请关系。

## 活动站报表

在圣诞活动服务目录执行以下只读命令。省略日期时查看累计，指定日期时按北京时间的打开日归集该次访问发生的后续操作。

```sh
node api/channels.js
node api/channels.js 2026-12-14 --product=novelvio --languages
node api/channels.js 2026-12-14 --product=novelflow --friend-sources --json
```

可选产品为 `novelflow`、`earnnovel`、`novelvio`。`--languages` 按进站语言细分。各标签页独立记录，排除标记为测试的访问。

| 字段 | 含义 |
| --- | --- |
| opens | 成功建立活动会话的次数，含刷新。只抓取 HTML 预览不计。 |
| visitors | 各时间和渠道分组内按活动树 ID 去重。清 Cookie 或换浏览器可能产生新身份。跨组人数不可直接相加。 |
| trees | 当前访问首次提交昵称建树。自动建树、改名和换装不计。 |
| writers / wishes | 给其他用户树成功留言的去重人数和信件数。自写、精选树留言、失败和幂等重试不计。 |

<a name="stores"></a>

## NovelFlow 好友邀请的商店归因

访客打开好友的树，点击「好友的 NovelFlow 邀请」后，两个商店按钮各用一个归因 ID。查询时先选渠道 `NovelFlow_SocialMedia_web_novelflow-christmas-xujt`，再按 `af_ad_id` 拆分。VIP 礼盒继续用独立短链 `JN9af8`。

| 按钮 | 本机商店短链 | af_ad_id |
| --- | --- | --- |
| App Store | https://social.novelplatform.vip/s/vjx764 | `6b1fb383342b3dc09ec93898` |
| Google Play | https://social.novelplatform.vip/s/Xx17KC | `6b1fb3844c152313b4398f28` |

短链按设备自动跳转。电脑端或用户选择另一系统的商店时，网页直接使用携带同一按钮归因 ID 的 AppsFlyer OneLink，指定所选商店。这部分点击不会经过社媒短链，核对总量时以 AppsFlyer 对应 ID 为准。按钮只区分入口和商店，不传树码、CID 或邀请人身份。实际安装和激活以归因平台回传为准。

| 入口 | 数据来源 |
| --- | --- |
| NovelFlow 阅读礼盒 | [圣诞书礼短链](https://social.novelplatform.vip/s/JN9af8) 单独归因。权益码 `CHRISTMAS` 的领取结果以 App 兑换记录为准。 |
| EarnNovel 与 Novelvio | 活动站记录来源，两款产品的应用商店按钮沿用直链。不可用 H5 点击推断安装量。 |

每次更换链接时，同步核对[品牌脚本](../dist/assets/novelflow.js)、两份 README 和测试里的归因 ID。新旧链路对比应分开统计短链点击、App 安装、激活和兑换。
