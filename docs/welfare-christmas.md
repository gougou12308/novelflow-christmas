# 圣诞树活动｜App 福利社入口配置

NovelFlow、EarnNovel 和 Novelvio 可各自配置一张圣诞树活动卡。点按钮时，App 把当前用户的 CID 和国家码填进本产品的网址，在 App 内打开。网页负责自动建树和回访。

| 配置项 | 配置值 / 说明 |
| --- | --- |
| 展示位置 | 三款 App 各自的福利社。 |
| 卡片类型 | 限时活动入口，点击卡片不发奖励。活动期内卡片持续展示，可重复点击。 |
| 投放范围 | 三款 App 分别按运营配置的国家投放。入口暂定开放至 12 月 30 日，具体下线时刻待运营确认。 |
| 标题和按钮 | 跟随 App 当前语言，见下表。 |
| NovelFlow 跳转地址 | https://christmas.novelflow.top/?join=novelflow&country={COUNTRY}&cid={CID} |
| EarnNovel 跳转地址 | https://christmas.novelflow.top/?join=earnnovel&country={COUNTRY}&cid={CID} |
| Novelvio 跳转地址 | https://christmas.novelflow.top/?join=novelvio&country={COUNTRY}&cid={CID} |

`{CID}` 在每次点击时替换为当前用户的真实值，沿用 TG 入口的 32 或 33 位十六进制格式。没有 CID 时省略该参数，按游客进入。

`{COUNTRY}` 取 App 在本次点击时使用的两位国家码，沿用 TG 参数的含义，例如 `BR`、`MX`、`JP`。大小写均可，取不到国家码就省略。三款 App 各配一条链接即可。

请保留 `join`，它决定打开哪个产品。EarnNovel 和 Novelvio 在网页内部跳转，打开后地址栏可能显示原页面名。之前带扩展名的地址继续兼容。若无 CID，省略整个 `&cid={CID}`，不要传空值。

网页依次使用国家对应语言、链接里有效的 `lang`、访客上次手动选择的语言、浏览器支持的语言，最后回退到英语。页面顶部的地球按钮和设置页都可以切换语言。同一产品的同一 CID 换国家仍然打开原树，昵称、来信正文保留原文。

## 打开后看到哪棵树

| 怎么打开 | 看到的树 |
| --- | --- |
| 第一次从福利社点进来 | 本产品为该 CID 建一棵新树，可直接装扮、分享。 |
| 同一 App、同一 CID 再点 | 回到原树，保留祝福。切到另一个 CID 会进入另一棵树。 |
| 普通网站入口 | 按当前浏览器 Cookie 打开游客树，与福利社树分开。 |
| 好友分享 | 按公开树码拜访，可挂祝福。新分享链接带公开树码、访客模式和来源标签。好友按自己的语言打开。 |
| 换设备或清掉 Cookie，又从福利社点进来 | 打开同一棵树的访客页。点「这是我的树，用密钥找回」，填原设备设置中的私密恢复密钥，即可重新管理。 |

## 分享与拆信（三个版本已实现）

- 星星按不同留言人计数。每位好友首次留言 +1 星，匿名也算。自己写、重复留言、单纯分享都不加星。分享所得的每日偷看机会单独计算。
- 换装页显示当前星数和获取方法。0、3、8、15、20 星各解锁两款树，换装不扣星。所有树型可预览，未解锁时显示还差几星。试搭不保存，退出预览或分享都恢复自己的树。
- 新祝福只显示挂件和收到祝福的提示。树主看不到未拆信的署名和正文。自己写的信仍可读。
- 每天分享自己的树，获得 1 次机会。系统分享成功返回自动记一次。复制链接、下载海报或跳转社交平台后，发送完返回点「我已分享」。网页无法验证实际送达。仅打开分享面板或取消系统分享不算。
- 树主选中一封，点「偷看这封」才消耗机会。翻页不消耗，已拆可反复看。每棵树跨设备每天限 1 封，重复分享不叠加。UTC 零点（北京时间 08:00）刷新，昨天的机会不保留。
- 2026 年 12 月 25 日 00:00 UTC 全部开放给树主。访客始终看不到祝福正文，匿名信始终匿名。旧版已可读的信继续可读，新来信按新规则处理。
- 分享和偷看由 H5 处理，App 无需为此计次或发奖。网页调用本产品的 `POST share` 记当天机会，`POST peek` 只拆指定信件。服务端校验树主、日期和次数。好友邀请只保留允许的来源标签、访客模式和树码，不携带 CID、国家、语言或私密密钥。

## 页面与分享

- NovelFlow 好友邀请的 App Store 与 Google Play 两个按钮独立归因，和书礼分开。EarnNovel 继续使用两个商店直链，Novelvio 只展示 Google Play。见[分享与报表](channels.md#stores)。

- 三款产品浏览器标签固定显示 `Christmas Tree`。正文按国家和手选语言显示。树主点祝福条数可直接看收件箱。换装页左上角有返回按钮。
- 只有 NovelFlow 在分享按钮下方显示阅读礼盒。好友打开公开树或留言成功后也能点。点开礼盒才展示阅读介绍和 `CHRISTMAS`，不打断送祝福。
- 手机和电脑统一点击「打开或下载 NovelFlow」，跳转[圣诞书礼专属短链](https://social.novelplatform.vip/s/JN9af8)。链接不传 CID、树码和权益码。归因按礼盒链接单独核对，安装、打开和权益兑换分开统计。
- 12 款树顶装饰与树身共用转轴。无 WebGL 时显示静态预览。
- 全球榜和好友圈展示树型缩略图、昵称和祝福数。点击整行可拜访、送祝福并返回原榜。点击自己回到自己的树。排行榜不建立邀请关系。访客即使在圣诞节后也看不到其他人的署名和信件正文。
- 全球榜按祝福数穿插 15 棵带金色信封的活动精选树，保留真实用户的数字名次，同数时优先展示真实用户。精选树可留言，按品牌和树独立收信，发信人在「送出的」可回看。展示条数为初始挂件数（1～3）加实际来信数。精选树没有个人账号，不进好友圈。精选来信单独存储，不计入好友裂变、真实用户来信或新增账号。
- 分享页和登录流程已移除 App 好友码。设置页保留复制树码和找回密钥，去掉下载日历文件。圣诞拆信时间和规则不变。

## NovelFlow 书礼兑换

- 在 App 的「我的 → 权益码」粘贴后确认。每个 CID 对同一码限领一次，7 天 VIP 由 NovelFlow 的权益码服务发放。H5 不调用领奖接口，复制、下载和跳转都不代表领取成功。
- 运营在「运营工具 → 权益码管理」维护 `CHRISTMAS`、`7-Day VIP` 和有效期。前端入口的截止时间由 `dist/assets/novelflow.js` 中的 `readingGift.endsAt` 控制，延期时同步更新。该权益码与社媒归因码和树码独立。
- 真机验收需覆盖已安装、未安装、首次领取和同一 CID 重复提交。用 App 内成功提示及 VIP 到期时间核对奖励。

## 福利社卡片与 H5 首次引导（设计稿）

下列图片为前两款产品的参考稿。Novelvio 复用布局与多语言文案，使用自己的品牌名和入口，不展示书礼。

[NovelFlow 英文稿](welfare/NovelFlow-en.png) · [中文稿](welfare/NovelFlow-zh.png) · [EarnNovel 英文稿](welfare/EarnNovel-en.png) · [中文稿](welfare/EarnNovel-zh.png) · [23 套文案 JSON](welfare/welcome.json)

![福利社卡片和 H5 引导示意图](welfare/NovelFlow-en.png)

| 负责方 | 交付和验收 |
| --- | --- |
| App | 复用福利社限时卡片和现有 WebView。点击时替换参数，保留 Cookie。无需新原生页面、站外跳转、停留计时、领奖或完成回调。 |
| 设计 | 三款 App 共用金星、圣诞树和信封图标，使用透明底，图内不加字。标题和按钮为活文字，长文可换行，阿拉伯语从右向左。 |
| H5（待开发） | 仅从福利社进入且成功打开新树的树主，才展示一次介绍。直接在原页面显示，提供关闭入口，不新增跳转地址。按产品和树记录引导状态，不以明文 CID 做存储键。 |
| 分享 | “分享我的树”打开原有分享面板，由用户确认发送。点击引导按钮不等于分享成功，不能触发提前拆信。点“先看看我的树”或关闭则留在原树。 |
| 跳过 | 已有树、回访、好友链接和站外游客跳过介绍。建树失败不标记已看。自动开信时间后直接进树，避免出现过期提示。 |

[图标 SVG](welfare/christmas-wishes.svg) · [48 px](welfare/christmas-wishes-48.png) · [96 px](welfare/christmas-wishes-96.png) · [144 px](welfare/christmas-wishes-144.png) · [512 px](welfare/christmas-wishes-512.png)

引导文案按网页语言展示。开信时刻为 2026 年 12 月 25 日 00:00 UTC。示意图仅作排版参考，第三步使用 JSON 内含每日偷看规则的新文案，接入时请按访客时区显示实际日期。23 套文案为设计稿，待语言审核。

## 国家与语言

网页支持 22 种语言。简体和繁体中文各有独立文案，因此选择器共有 23 项。表中列出常见国家。完整映射见[活动站语言配置](../dist/assets/i18n.js)。多语国家有一个默认语言，用户可自行切换。

| 国家示例 | 页面语言 | 福利社标题 | 按钮 |
| --- | --- | --- | --- |
| US、GB、CA、AU | 英语 en | Christmas Wishes | Open Christmas Tree |
| ID | 印尼语 id | Ucapan Natal | Buka Pohon Natal |
| BR、PT | 葡语 pt（巴葡文案） | Mensagens de Natal | Abrir árvore de Natal |
| TH | 泰语 th | คำอวยพรคริสต์มาส | เปิดต้นคริสต์มาส |
| VN | 越南语 vi | Lời chúc Giáng sinh | Mở cây thông Noel |
| MX、ES、AR | 西班牙语 es | Mensajes de Navidad | Abrir árbol de Navidad |
| EG、SA、AE | 阿拉伯语 ar | تهاني عيد الميلاد | افتح شجرة عيد الميلاد |
| DK | 丹麦语 da | Julehilsner | Åbn juletræet |
| DE、AT | 德语 de | Weihnachtsgrüße | Weihnachtsbaum öffnen |
| FR、BE | 法语 fr | Vœux de Noël | Ouvrir le sapin |
| IN | 印地语 hi | क्रिसमस की शुभकामनाएँ | क्रिसमस ट्री खोलें |
| IT | 意大利语 it | Auguri di Natale | Apri l’albero di Natale |
| JP | 日语 ja | クリスマスメッセージ | クリスマスツリーを開く |
| KR | 韩语 ko | 크리스마스 인사 | 크리스마스트리 열기 |
| MY、BN | 马来语 ms | Ucapan Krismas | Buka pokok Krismas |
| NL | 荷兰语 nl | Kerstwensen | Open de kerstboom |
| NO | 挪威语 no | Julehilsener | Åpne juletreet |
| PL | 波兰语 pl | Życzenia świąteczne | Otwórz choinkę |
| SE | 瑞典语 sv | Julhälsningar | Öppna julgranen |
| PH | 菲律宾语 tl | Mga pagbati sa Pasko | Buksan ang Christmas tree |
| TR | 土耳其语 tr | Noel dilekleri | Noel ağacını aç |
| CN | 简体中文 zh | 圣诞祝福 | 打开圣诞树 |
| TW、HK、MO | 繁体中文 zh-TW | 聖誕祝福 | 開啟聖誕樹 |

**客户端验收**　在三个 App 的福利社各用真实账号点一次，检查国家码和 CID 随点击传入。用同一 CID 依次测试 MX 和 BR，页面应分别为西班牙语和葡语，树码相同。再用另一台设备打开好友分享，确认沿用好友自己的语言。
