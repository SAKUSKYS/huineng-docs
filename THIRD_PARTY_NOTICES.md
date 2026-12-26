# 汇能智能项目文档 · 第三方声明

以下路径相对于 `huineng-docs` 根目录。六仓还原后，`docs/` 位于 `汇能智能/` 下，`内部资料/` 与 `汇能智能/` 同级。HSL-NC 和 HSL-Commercial 不改变外部资料或嵌入字体的原有许可。

## PDF 字体

两份 PDF 包含嵌入的字体子集。下表按 PDF 内的字体名称列示，省略子集前缀。

| 文件 | 字体 |
| --- | --- |
| `内部资料/汇能智能-平台关系图.pdf` | SegoeUI、MicrosoftYaHeiUI、MicrosoftYaHeiUI-Bold、Consolas |
| `内部资料/汇能智能-开发进度与架构-20261221.pdf` | SegoeUI、MicrosoftYaHeiUI、MicrosoftYaHeiUI-Bold、Consolas、NSimSun |

文档中的嵌入字体不随项目许可单独授权。重新导出 PDF 时，请按所用字体的嵌入权限核对用途。提取字体用于网页、应用或独立分发需另行核对授权，参见[微软字体再分发与文档嵌入说明](https://learn.microsoft.com/en-us/typography/fonts/font-faq#document-embedding)。

## 一次接线图来源

`docs/符号来源.md` 列有 PowSyBl 图元（MPL 2.0）、QElectroTech 及 Synergy Codes 转换的互感器图形（见元素库条款和 CC BY 3.0），以及 Rob Kam 的熔断器图形（CC0 1.0）。原始文件及随附声明位于 `huineng-platform` 的 `src/symbols/`。单独阅读本仓库时可使用该文档中的上游链接，组装后可访问其中的本地源码链接。

## 调研记录

`docs/快控功能对照-20261217.md` 和 `docs/快控二次核对.md` 记录了[快控演示站](https://demo.kuaikongiot.cn/)的可见菜单与字段。`docs/ThingsCloud调研-*.md` 引用了 [ThingsCloud 使用文档](https://www.thingscloud.xyz/docs/guide/overview/what-is-thingscloud.html)和控制台观察结果。保留各篇所列来源与观察范围，项目许可不授予对外部平台的访问权或其原始资料的再分发权。
