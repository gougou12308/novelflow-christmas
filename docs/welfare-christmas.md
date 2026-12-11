# 圣诞树活动｜App 福利社入口配置

NovelFlow 和 EarnNovel 的福利社各放一张圣诞树活动卡。点按钮时，App 把当前用户的 CID 和国家码填进本产品的网址，在 App 内打开。网页负责自动建树和回访。

| 配置项 | 配置值 / 说明 |
| --- | --- |
| 展示位置 | 两款 App 各自的福利社。 |
| 卡片类型 | 限时活动入口，无奖励。活动期内卡片持续展示，可重复点击。 |
| 投放范围 | 两款 App 分别按运营配置的国家投放。入口暂定开放至 12 月 30 日，具体下线时刻待运营确认。 |
| 标题和按钮 | 跟随 App 当前语言，见下表。 |
| NovelFlow 跳转地址 | https://christmas.novelflow.top/novelflow.html?join=novelflow&country={COUNTRY}&cid={CID} |
| EarnNovel 跳转地址 | https://christmas.novelflow.top/earnnovel.html?join=earnnovel&country={COUNTRY}&cid={CID} |

`{CID}` 在每次点击时替换为当前用户的真实值，沿用 TG 入口的 32 或 33 位十六进制格式。没有 CID 时省略该参数，按游客进入。

`{COUNTRY}` 取 App 在本次点击时使用的两位国家码，沿用 TG 参数的含义，例如 `BR`、`MX`、`JP`。大小写均可，取不到国家码就省略。两款 App 各配一条链接即可。

网页依次使用国家对应语言、链接里有效的 `lang`、访客上次手动选择的语言、浏览器支持的语言，最后回退到英语。页面顶部的地球按钮和设置页都可以切换语言。同一产品的同一 CID 换国家仍然打开原树，昵称、来信正文保留原文。

## 打开后看到哪棵树

| 怎么打开 | 看到的树 |
| --- | --- |
| 第一次从福利社点进来 | 本产品为该 CID 建一棵新树，可直接装扮、分享。 |
| 同一 App、同一 CID 再点 | 回到原树，保留祝福。切到另一个 CID 会进入另一棵树。 |
| 普通网站入口 | 按当前浏览器 Cookie 打开游客树，与福利社树分开。 |
| 好友分享 | 按公开树码拜访，可挂祝福。新分享链接只带公开树码和访问方式。好友按自己的语言打开。 |
| 换设备或清掉 Cookie，又从福利社点进来 | 打开同一棵树的访客页。点「这是我的树，用密钥找回」，填原设备设置中的私密恢复密钥，即可重新管理。 |

## 国家与语言

网页支持 22 种语言。简体和繁体中文各有独立文案，因此选择器共有 23 项。表中列出常见国家；完整映射见[活动站语言配置](../dist/assets/i18n.js)。多语国家有一个默认语言，用户可自行切换。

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

**客户端验收**　在两个 App 的福利社各用真实账号点一次，检查国家码和 CID 随点击传入。用同一 CID 依次测试 MX 和 BR，页面应分别为西班牙语和葡语，树码相同。再用另一台设备打开好友分享，确认沿用好友自己的语言。
