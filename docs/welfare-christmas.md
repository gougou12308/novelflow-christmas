# 圣诞树活动｜福利社接入开发需求

福利社新增一张限时活动卡。点击后，在 App 内打开本产品的圣诞树网页。用户可以建树、留言、分享，以后再点同一张卡回来看信。NovelFlow 和 EarnNovel 分开配置、分开投放。

## 一、福利社怎么配

| 配置项 | 配置值 / 说明 |
| --- | --- |
| 任务类型 | 可重复进入的 H5 活动。优先用后台已有的无奖励 H5 类型；如需新增，建议标识 christmas_tree，由客户端和配置后台确认。保留原 Telegram 任务的独立配置。 |
| 福利社按钮 | 按 App 当前语言展示，文案见第四节。点一次就在当前 App 的 WebView 打开对应网址。 |
| 投放国家与语言 | 在两款 App 的活动配置中各自选择投放国家。同一产品各国使用同一活动页。现有 H5 支持英语和中文，本次五种投放语言先统一传 lang=en；中文预览可改成 lang=zh。 |
| 阅读器解锁入口 | 本期只投福利社。阅读器的解锁落地页地址单独留空，解锁按钮文案留空，阅读器不展示入口。保留现有 TG 解锁配置。 |
| 回到 App | 用户可以随时返回福利社。停留 2 秒或 10 秒处理一致，卡片在活动期内保留，可反复进入。 |
| 奖励与弹窗 | 活动奖励关闭。无需 5 秒计时、领取接口、金币或 VIP 发放，也无需「领取成功／未完成／已完成」弹窗。网页里的星星只用于解锁树型。 |
| 活动时间 | 福利社入口暂按原计划开放至 12 月 30 日，具体下线时刻待运营确认。自动拆信时间已定为 2026 年 12 月 25 日 00:00 UTC（北京时间 08:00）。 |

## 二、NovelFlow｜用 App 已有的好友分享码

| 配置项 | 配置值 / 说明 |
| --- | --- |
| 福利社 Join 地址 | https://christmas.novelflow.top/novelflow.html?join=novelflow&lang=en |
| 好友怎么进 | 树主从树上分享个人链接或海报。好友从微信等渠道打开，直接看到这棵树，可先留言。 |
| 好友码从哪来 | 树主从 NovelFlow App 复制自己已有的好友分享码，在网页分享页粘贴并保存。树主没填码，仍可正常分享、收信。 |
| 好友在哪里填 | 好友点「好友的 NovelFlow 邀请」复制分享码，然后在 App 的新用户承接页，或「我的」已有入口填写。填写资格及邀请关系沿用 App 现有规则。网页的 8 位树码只用于拜访或找回树。 |

## 三、EarnNovel｜邀请好友注册、读书做任务

| 配置项 | 配置值 / 说明 |
| --- | --- |
| 福利社 Join 地址 | https://christmas.novelflow.top/earnnovel.html?join=earnnovel&lang=en |
| 好友怎么进 | 树主分享 EarnNovel 版个人链接或海报。好友打开可直接留言，也可点「好友邀你注册 EarnNovel」查看邀请。 |
| 邀请页写什么 | 「下载 EarnNovel，在 App 里注册，就可以读小说、做任务赚取收益。具体任务以 App 内说明为准。」 |
| 邀请页按钮 | App Store / Google Play，分别打开 EarnNovel 对应商店。注册和阅读任务均在 App 内完成，网页不设填码或领奖步骤。 |

## 四、多语言按钮与反馈

福利社按钮为本期建议配置。H5 英文列沿用当前网页；印尼语、葡语、泰语和越南语为待接入的网页译稿。两版福利社使用同一套按钮文案，各自打开第二节或第三节的网址。

| 语言 | 福利社按钮（打开活动） | H5 主按钮（尚未建树） | H5 主按钮（已建树） |
| --- | --- | --- | --- |
| 英语 en | Open Christmas Tree | Create My Tree (Free) | Write My Christmas Wish |
| 印尼语 id | Buka Pohon Natal | Buat pohon Natal saya gratis | Tulis ucapan Natal saya |
| 葡语 pt | Abrir árvore de Natal | Criar minha árvore grátis | Escrever minha mensagem de Natal |
| 泰语 th | เปิดต้นคริสต์มาส | สร้างต้นคริสต์มาสของฉันฟรี | เขียนคำอวยพรคริสต์มาสของฉัน |
| 越南语 vi | Mở cây thông Noel | Tạo cây thông miễn phí | Viết lời chúc Giáng sinh |

下面是用户在 H5 寄信成功或网络出错时看到的反馈。寄信成功后留在树页；网络出错可重试。返回福利社时无需再弹窗。

| 语言 | 寄信成功 | 网络失败 | 重试按钮 |
| --- | --- | --- | --- |
| 英语 en | Wish Hung on the Tree! | Network error, please try again | Retry |
| 印尼语 id | Ucapanmu sudah tergantung di pohon! | Koneksi bermasalah. Silakan coba lagi. | Coba lagi |
| 葡语 pt | Sua mensagem já está na árvore! | Erro de conexão. Tente novamente. | Tentar novamente |
| 泰语 th | แขวนคำอวยพรบนต้นคริสต์มาสแล้ว! | เชื่อมต่อเครือข่ายไม่ได้ โปรดลองอีกครั้ง | ลองอีกครั้ง |
| 越南语 vi | Lời chúc đã được treo lên cây! | Lỗi kết nối. Vui lòng thử lại. | Thử lại |

## 五、登录与验收

| 验收场景 | 预期结果 |
| --- | --- |
| 首次从福利社点 Join | 打开当前 App 的活动页。正式账号服务接通前，可直接以游客身份参与。接通后，由产品后端根据 App 登录态确认 UID，绑定本产品的树。 |
| 从站外先玩、后来登录 | 好友可先留言或建树。同一浏览器再进能回到原树。登录时账号还没有树，就保留游客的树、链接和祝福；账号已有树，交给用户选择。更换浏览器或进入新的 App WebView 时，可用原树码和私密恢复密钥找回。 |
| 点 Join 后 2 秒、10 秒分别返回 | 两次都能回到福利社，卡片保留，无领币弹窗、无账务变动。再点能继续参加。 |
| 检查两种邀请 | NovelFlow 核对「复制的好友分享码」与树主保存的 App 原码一致，在 App 两个既有入口分别验填写。EarnNovel 核对商店指向正确产品，注册在 App 内完成。打开网页、留言或点商店按钮均不计为完成注册。 |
| 换语言、换产品 | 五种 App 语言逐项核对福利社按钮。当前 H5 打开英文，两个产品的树码、邀请内容与榜单各自独立。 |

**联调状态（2026 年 12 月 11 日）**　两版 H5 的建树、分享、留言、拆信和跨版隔离已在线上验证。福利社卡片配置、多语言 App 按钮、真实 App 登录、原生填码和注册待真机验收。两端各需提供福利社测试入口、测试账号和官方登录承接；NovelFlow 如需自动展示已有分享码，再由其账号后端提供 friendCode。当前支持树主手动粘贴。
