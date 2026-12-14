# 圣诞活动社媒链接

| 产品 | Facebook | Instagram | Telegram |
| --- | --- | --- | --- |
| NovelFlow | https://christmas.novelflow.top/fb | https://christmas.novelflow.top/ig | https://christmas.novelflow.top/tg |
| EarnNovel | https://christmas.novelflow.top/?join=earnnovel&src=fb | https://christmas.novelflow.top/?join=earnnovel&src=ig | https://christmas.novelflow.top/?join=earnnovel&src=tg |

站外正文开头直接邀请朋友挂祝福，配图和文案不写产品名。链接预览使用通用圣诞祝福卡。平台仍可能显示域名或缓存旧卡。需要指定配图时，移除预览卡并上传对应渠道的无品牌海报。EarnNovel 入口须保留 `join=earnnovel`，若只传 `src`，会进入默认产品 NovelFlow。

以上链接自动匹配语言。指定语言时使用 [NovelFlow 英语](https://christmas.novelflow.top/fb?lang=en)、[NovelFlow 印尼语](https://christmas.novelflow.top/ig?lang=id) 或 [EarnNovel 葡语](https://christmas.novelflow.top/?join=earnnovel&src=ig&lang=pt) 这样的链接。23 个语言选项和国家规则见[福利社配置](welfare-christmas.md)。社媒链接不要填 CID 或个人树码。

NovelFlow 的渠道后缀优先于查询参数。两版都支持 `src` 和 `utm_source`。可用值包括 `fb`、`ig`（兼容 `ins`）、`tg`、`wa`、`x`、`threads`、`tiktok` 和 `youtube`。无渠道或无法识别的值记为 `direct`。标签代表发布时选用的链接。复制该链接到其他平台也会保留原标签。

## 查看数据

在圣诞活动服务目录执行。报表只读，按产品和渠道汇总，不提供公开查询接口。

```sh
node api/channels.js
node api/channels.js 2026-12-14 --languages
```

不传日期看累计。传日期按北京时间的打开日期统计，后续操作计入对应打开日期。`--languages` 按落地时的语言拆分，`--json` 输出 JSON。仅覆盖功能上线后的记录。

| 字段 | 含义 |
| --- | --- |
| opens | 活动网页成功建立会话的次数，含刷新。抓取链接预览而未执行网页脚本不计。 |
| visitors | 统计周期和分组内按活动树身份去重。清 Cookie、换浏览器可能算成两个访客。分渠道或分语言人数不可直接相加。 |
| trees | 当前页面首次成功提交昵称建树。自动创建的空记录、福利社自动开树、改名和换装不计。 |
| writers / wishes | 当前页面给别人的树成功留言的人数和信件数。排除自写、失败和幂等重试。 |

各标签页独立记账。福利社专属树记为 `welfare`。打开好友的有效树链接记为 `friend`，新分享链接不带原投放标签。以上不代表广告曝光、平台点击、App 安装或注册。
