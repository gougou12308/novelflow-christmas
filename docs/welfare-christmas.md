# 圣诞树活动｜App 福利社入口配置

NovelFlow 和 EarnNovel 的福利社各放一张圣诞树活动卡。点按钮时，App 把当前用户的 CID 填进本产品的网址，在 App 内打开。网页负责自动建树和回访。

| 配置项 | 配置值 / 说明 |
| --- | --- |
| 展示位置 | 两款 App 各自的福利社。 |
| 卡片类型 | 限时活动入口，无奖励。活动期内卡片持续展示，可重复点击。 |
| 投放范围 | 两款 App 分别按运营配置的国家投放。入口暂定开放至 12 月 30 日，具体下线时刻待运营确认。 |
| 标题和按钮 | 跟随 App 当前语言，见下表。 |
| NovelFlow 跳转地址 | https://christmas.novelflow.top/novelflow.html?join=novelflow&lang=en&cid={CID} |
| EarnNovel 跳转地址 | https://christmas.novelflow.top/earnnovel.html?join=earnnovel&lang=en&cid={CID} |

`{CID}` 在每次点击时替换为当前用户的真实值，沿用 TG 入口的 32 或 33 位十六进制格式。没有 CID 时省略该参数，按游客进入。

## 打开后看到哪棵树

| 怎么打开 | 看到的树 |
| --- | --- |
| 第一次从福利社点进来 | 本产品为该 CID 建一棵新树，可直接装扮、分享。 |
| 同一 App、同一 CID 再点 | 回到原树，保留祝福。切到另一个 CID 会进入另一棵树。 |
| 普通网站入口 | 按当前浏览器 Cookie 打开游客树，与福利社树分开。 |
| 好友分享 | 按公开树码拜访，可挂祝福。分享链接只含公开树码、访问方式和语言。 |
| 换设备或清掉 Cookie，又从福利社点进来 | 打开同一棵树的访客页。点「这是我的树，用密钥找回」，填原设备设置中的私密恢复密钥，即可重新管理。 |

## 卡片文案

| App 语言 | 卡片标题 | 按钮文案 |
| --- | --- | --- |
| 英语 en | Christmas Tree | Open Christmas Tree |
| 印尼语 id | Pohon Natal | Buka Pohon Natal |
| 葡语 pt | Árvore de Natal | Abrir árvore de Natal |
| 泰语 th | ต้นคริสต์มาส | เปิดต้นคริสต์มาส |
| 越南语 vi | Cây thông Noel | Mở cây thông Noel |

**验收**　在两款 App 的福利社分别核对卡片展示和五种语言文案，用同一账号连点两次确认树码一致。切换账号后确认树码改变；再切回原账号，确认原来的祝福还在。两个品牌各自验收。
