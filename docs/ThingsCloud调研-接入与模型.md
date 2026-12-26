# ThingsCloud 接入与物模型对照

**首站应先交付一份能在两端校验的点表，打通一台通信管理机、两台独立仪表、一个项目库。** 现场继续使用现有持久队列和签名上行。先验证每个值来自哪台表、经过什么换算、何时采到，再决定是否增加 MQTT 接入。现有 HTTP 转发链路已经能验证补传，换传输协议解决不了同址串表、相电压错绑或重复乘倍率。

本文依据 ThingsCloud 公开使用文档、官方教程和汇能开发目录源代码。控制台实看另见[项目与决策](ThingsCloud调研-项目与决策.md)。本分报告采用临时库和本机回环测试，未读取项目接入凭证、运行现场试验或复验已冻结的部署包。文中 P0、P1、P2 和验收判据均为汇能建议。官方说明的能力是否已在某个具体项目开通，须另据该项目版本和配置判断。

## 1　从型号到现场读数，至少需要四层信息

| 层次 | ThingsCloud 的做法 | 汇能应保留的边界 |
| --- | --- | --- |
| 型号与能力 | [设备类型](https://www.thingscloud.xyz/docs/guide/device-type/overview.html)区分直连、网关、网关子设备。简单收发可不建类型。类型可以从标准设备或产品模板起步。 | 型号定义测量含义、单位、事件和适用固件。现场实测通过后，才能把某个型号版本标为已验证。 |
| 设备身份 | [设备基础](https://www.thingscloud.xyz/docs/guide/device-manage/device-basic.html)允许单独修改显示名称、类型和分组。[设备证书](https://www.thingscloud.xyz/docs/guide/connect-device/device-certificate.html)要求用于动态取证的 `DeviceKey` 在项目内唯一、设备可长期提供。普通证书中的 `AccessToken` 按设备分配，`ProjectKey` 项目共用。 | 分开保存稳定实例 ID、现场铭牌标识和可变名称。改名不换历史，换表新建实例并记录交接时刻。回路连续性通过有生效区间的绑定表达。凭证单独交付，不进点表。 |
| 子设备路由 | [网关 MQTT](https://www.thingscloud.xyz/docs/guide/connect-device/gateway-mqtt.html)要求子地址在同一网关下唯一。网关通过自身会话代传，子设备仍有各自的属性、事件等。未设地址就无法经该网关收发。[配置教程](https://www.thingscloud.xyz/docs/tutorials/devices-manage/how-to-create-gateway-device.html)将创建设备、关联和设址拆成独立步骤。 | 按项目、网关、通道、原始地址查找实例。两个串口都可能存在从站 1，若需对接网关 MQTT，显式映射成两个网关内唯一的逻辑地址。禁止仅凭站号跨通道合并。 |
| 属性与业务测点 | [设备属性](https://www.thingscloud.xyz/docs/guide/device-manage/device-attributes.html)要求键在同一设备内唯一，仅含英文字母、数字、下划线或连字符，至多 64 字节。 | `in1.p` 是汇能业务点号，其中有点号分隔符，不能直接当作 ThingsCloud 属性键。可按设备实例映射到 `active_power_total`，保留反向查询。显示名不参与路由。 |

### 类型、实例和凭证的批量交付

ThingsCloud 允许预建实例，也支持在动态取证时带 `TypeKey` 自动创建，类型需启用自动创建并留有设备配额。网关通过 `gateway/connect` 上报子地址，可带允许自动创建的子设备类型标识，响应区分找到已有实例和新建实例。[设备证书](https://www.thingscloud.xyz/docs/guide/connect-device/device-certificate.html)与[网关注册](https://www.thingscloud.xyz/docs/guide/connect-device/gateway-mqtt.html)对应两种设备角色。

[产品识别码](https://www.thingscloud.xyz/docs/guide/device-type/product-key.html)用于注册时识别产品，发布后可跨项目自动创建类型。[产品库发布](https://www.thingscloud.xyz/docs/guide/device-type/type-publish.html)另有可分享的产品 ID，功能定义必选，规则、任务、自定义数据流等可选。文档说明了复制类型，未说明源模板升级会同步更新已交付实例。[项目 HTTP API](https://www.thingscloud.xyz/docs/guide/api/http-api-reference.html)列出单设备创建接口，未见该接口提供整批事务或重试幂等保证。[任务范围](https://www.thingscloud.xyz/docs/guide/tasks/overview.html)中按组只覆盖直属成员，不能按一棵站点树推算实际执行台数。

**汇能建议**　按已核准设备清单预建，发现陌生设备时列为待核对。导入先给出新增、无变化、冲突、停用及受影响站点清单。对相同实例和相同配置重复导入应产生零变更。发布时锁定型号版本、映射版本和目标实例清单，先试一台，保留上一版本。模板只带采集定义和测试样本，默认不带现场地址、凭证、控制权限或下发任务。

## 2　把产品目录变成可验收的采集点表

[功能定义](https://www.thingscloud.xyz/docs/guide/device-type/function-define.html)按属性、事件、命令描述能力。命令回应是可选项，不能据此推定物理动作已完成。[属性类型](https://www.thingscloud.xyz/docs/guide/device-type/attributes-types.html)限定设备上报、云端下发、双向共享或云端私有，未定义类型的限制较宽。[数据类型](https://www.thingscloud.xyz/docs/guide/device-type/data-types.html)能指定数值范围、精度和单位。物理上不成立的值可拒收，真实但越过运行限值的值应留存并进入告警判定。首站只启用采集，保护动作记录作为事件单列。

汇能已有三块基础，尚未由同一份现场配置贯通。

* [产品目录](../provider/site/yq-catalog.json)与[资料来源](产品物模型来源.md)覆盖 16 个型号，带测量语义和手册位置。目录中的代表性事件尚不能证明设备会远传对应事件码。
* [主平台档案](../provider/site/inventory-state.js)的 `pointCsv` 导出编号、名称、单位、类别和来源。[客户侧档案](../src/siteInventory.ts)在演示中用 `telemetryDeviceCode` 关联本机数据。[档案同步说明](多站点与产品模型.md)限定了使用范围。建档本身未把寄存器或信息体地址下发给采集程序。
* [网关点号](../gateway/model.py)固定在 `POINT_IDS`。[数值校验](../gateway/protocol.py)依点号及后缀判断，例如开关仅接受数字 0 或 1，有功允许负值。[采集入口](../gateway/server.py)只接收客户编号、毫秒时间和数值字典，未携带通道、设备质量位或映射版本。新增型号不会自动扩大可上报点集。

### 对照一条电表数据

官方[正泰电表教程](https://www.thingscloud.xyz/docs/tutorials/modbus-config/chnt-elec-meter-modbus.html)将 A 相电压按地址 `0x2000`、功能码 `03`、两个寄存器组成的浮点数读取，不连续的寄存器分两次查询。该地址只适用于教程所示电表，不能移植到 YQ 型号。[Modbus 云网关](https://www.thingscloud.xyz/docs/guide/device-type/modbus-cloud-gateway.html)把从机地址放在子设备实例，寄存器配置放在子设备类型。[寄存器设置](https://www.thingscloud.xyz/docs/guide/device-type/modbus-config.html)要求 IO 绑定开关、数据寄存器绑定数值，32 位值还要确定字节序。

建议把以下字段作为汇能试点的交付件。按[现有试点计划](开发进度与架构-20261221.md)先核对 IEC 60870-5-104 通信管理机点表。下列 104 字段是汇能适配建议，所引 ThingsCloud 教程仅验证了 Modbus 示例。

| 配置归属 | 必填或按协议条件填写 | 发布前检查 |
| --- | --- | --- |
| 型号版本 | 型号、适配固件、属性键、量纲、相别、一次值或二次值、方向、合法范围、手册定位 | 单位未知或一次二次口径不清的点保持待核对 |
| 协议模板 | 104 的公共地址、信息体地址、类型标识、质量和时标处理，或 Modbus 的寄存器起算方式、功能码、偏移、长度、有符号性和字节序 | 用现场确认的原始报文验证正常、异常及边界值，记录原值到工程值的计算过程 |
| 实例与通道 | 项目、站点、实例、网关、通道、从站或源端标识、实际倍率、采集周期 | 同一路由禁止冲突。确认仪表或通信管理机是否已应用互感器倍率 |
| 业务映射 | 源属性、目标点号、单位换算、版本、生效区间、超时、验收凭据 | 每个目标点同一时刻只允许一个有效来源。项目接收范围、适配器配置和历史解释共用该版本 |

**可复核的样例**　[YQK-9200 目录](../provider/site/yq-catalog.json)的 `voltage_phase_a` 是 kV，[汇能网关](../gateway/model.py)的 `in1.ua` 是 A 相电压 V，`in1.u` 是线电压 V。假设已确认源值为一次侧 A 相电压 0.230 kV，则目标应为 `in1.ua = 230`。在[电能质量扩展模式](../src/powerQuality.ts)中该值再显示为 0.230 kV。错绑至 `in1.u` 即使数值合法也要阻止发布。此例验证换算和相别，未假设 YQ 实机地址或铭牌倍率。

## 3　消息送达、仪表可用、测点有效要分别确认

| 问题 | 官方机制 | 汇能判断 |
| --- | --- | --- |
| 能否并行登录同一台设备 | [设备 MQTT](https://www.thingscloud.xyz/docs/guide/connect-device/mqtt.html)中普通认证用设备令牌和项目密钥，同一身份的后连接会替换前连接，即使客户端 ID 不同。设备发布要求 QoS 0，属性处理结果可订阅 `attributes/response`。 | 联调工具需独立测试身份。业务确认要核对处理结果，不能把发出消息当成入库。 |
| 哪台设备仍在采样 | [设备基础](https://www.thingscloud.xyz/docs/guide/device-manage/device-basic.html)区分活跃和在线，类型默认窗口分别为 5 分钟和 10 分钟，心跳可刷新活跃。[网关 MQTT](https://www.thingscloud.xyz/docs/guide/connect-device/gateway-mqtt.html)以 `gateway/connect` 和 `gateway/disconnect` 报子设备状态，`gateway/attributes` 可按子地址合并多台上报。 | [接收端](../gateway_receiver.py)已区分网关帧龄小于 8 秒和读数龄小于 30 秒。应另列每台表最后成功轮询、最后有效样本和失败原因。网关心跳不能消除单表停报。 |
| 哪个属性进入历史 | [设备 MQTT](https://www.thingscloud.xyz/docs/guide/connect-device/mqtt.html)指出普通属性中的嵌套对象不会自动为内部字段分别建时序。网关主题的子地址外层由协议专门路由。 | [项目范围](../server.py)按设备与排除点配置。[入库逻辑](../received_samples.py)的 `_scoped` 在校验后过滤站外测点，[实时回执](../gateway_receiver.py)给出帧时间和成功状态。仿真全量上报可沿用，实站发布前要逐点核对范围。 |

[自定义数据流](https://www.thingscloud.xyz/docs/guide/device-type/custom-data.html)支持二进制、文本等非标准报文，变更后须重建 MQTT 或 TCP 连接才生效。[设备消息调试](https://www.thingscloud.xyz/docs/guide/connect-device/test-msg.html)按设备开启，能看原始报文和校验错误。直连属性错误码中 402 表示格式、403 表示频率、406 表示定义检查、413 表示日配额，均为其业务码，不能套用 HTTP 状态含义。文档未给出混合有效与无效属性在所有协议下的统一原子性保证。[错误码依据](https://www.thingscloud.xyz/docs/guide/connect-device/mqtt.html)

汇能[现场窗口](../gateway/field.html)已有有效点数、队列和连接测试。[本机入口](../gateway/server.py)对无效请求返回 400，对重复或倒序返回 409。建议只在授权诊断期保留限量脱敏样本，按一次采集关联原始地址、原值、换算值、设备时刻、质量、点表版本、入队、签收及站内保留结果。将“未知点”“超时”“越界”“站外过滤”分开计数。原始报文默认留在现场，项目端查看摘要。探测成功仅说明链路可用。

## 4　断网补传有两条容易混淆的边界

**第一条是时间精度与批次语义。** [直连 MQTT 离线属性](https://www.thingscloud.xyz/docs/guide/connect-device/mqtt.html)使用 `attributes/series`，数据项 `ts` 为 10 位 Unix 秒。该页标明企业版及以上，单次至多 100 条，时间须在过去 180 天至当前，批内跨度至多 30 天，多条之间至少相隔 60 秒。已存在数据的区间可能返回 442，间隔太短返回 443。遇到不符合功能定义的记录会停止后续处理，文档未承诺回滚此前记录。历史写入不更新当前值，也不触发消息和告警规则。

[网关离线属性](https://www.thingscloud.xyz/docs/guide/connect-device/gateway-mqtt.html)使用 `gateway/attributes/series`，外层指定一个子地址，内部序列引用直连规范，响应 `ts` 表示服务器收件时刻，单位为毫秒。该页还明确历史不推给应用端 MQTT 订阅，建议成功响应后再删本机缓存。未见独立列明的网关版本权益、每条入库回执或整批幂等保证。若未来做桥接，须验证项目权益和单条失败行为，不能将 2 秒原始点直接打成多条直连离线批次，也不能改写采样时刻绕过冲突。

**第二条是在哪一段断网。** 汇能[独立现场端](现场网关配对与联调.md)要求适配器交付时样本年龄小于 30 秒。现场已入队后，上行中断可由[本机队列](../gateway/outbox.py)保留最多 7 天。[发送端](../gateway/publisher.py)先恢复实时，再按每批至多 12 帧、256 KiB 补传，仅清除已确认帧。[接收端](../gateway_receiver.py)检查外层发送时间、历史帧时间和每点原始时间。[历史提交](../received_samples.py)预检冲突并按设备原时去重，历史不覆盖最新帧。直接将部署清单改成普通本机 `ingest` 不具备这条持久化链路。

如果仪表自身缓存了两小时的数据，恢复后才第一次交给现场程序，现有实时入口会拒绝这些旧读数。若试点确实需要，应另设受控的设备历史导入，按当时有效的绑定校验来源、时间、质量和冲突。旧帧中没有版本字段，首站切换映射前应确认旧队列清空、记录切换时刻。后续版本需让旧帧可按原版本重放。[存储分辨率](项目采集与存储规划.md)还区分近期逐帧与常规 10 秒分桶，不能用长期曲线点数推断网关丢包。

## 5　实施与验收顺序

下表为待执行的建议用例。已有回归可从[现场重启](../tests/test_field_gateway.py)、[队列确认](../tests/test_gateway_outbox.py)、[离线接收](../tests/test_offline_receiver.py)和[稀疏设备读数](../tests/test_push_receiver.py)扩展。

| 优先级 | 操作 | 必须能观察到的结果 |
| --- | --- | --- |
| P0　试点前 | 两条通道各接地址 1 的表，分别回放 12 和 34 kW。再把第二条路由改成第一条 | 两台表各自入正确回路。重复路由在发布前被拦截，现网映射不变。站外目标列出明确原因 |
| P0　试点前 | 回放 0.230 kV 的 A 相电压、真实零功率、无效质量位和超过运行告警限值但物理有效的值 | 换算为 230 V，线电压不变。零值可查，无效质量不写成零，越限有效值保留并进入告警判断。当前数值入口需补充质量处理后才能完整通过 |
| P0　首站联调 | 保持网关和第二台表工作，停第一台表超过 30 秒。随后单独断开上行超过 8 秒 | 先出现单表缺测，第二台仍有新值。上行超时后项目判链路中断。恢复探测不刷新采样时间，收到新帧才恢复 |
| P0　首站联调 | 上行中断时按 2 秒间隔提交 15 个不同时间的样本，重启现场端后恢复。再模拟丢回执和同点同刻异值 | 对照原始 15 个时间和值核验近期记录，心跳不增加独立样本，补传不重复通知。重复同值不多记，冲突批次不部分入库，未确认帧仍可查 |
| P1　第二站复制前 | 重复导入相同点表，再改一处倍率，保留一批旧版待传帧 | 重复导入无变化。改倍率列出影响实例。未支持版本化重放时阻止带积压切换，支持后分别按原版本核对并能回退 |
| P2　有明确需求后 | 按合同需要分别验证仪表历史导入、第三方 MQTT 桥接或批量自动注册 | 明确历史精度、失败重试、未知设备隔离和额度边界。未经核准的新实例不自动进入生产告警、报表或控制范围 |

首站验收应留存一份签认点表、一组脱敏原始报文、两端时间与数值对照、断网恢复记录和未验项目清单。功能目录、仿真曲线及连接成功各能证明一部分，实物量纲、倍率、时标和质量仍须逐项核对。

## 6　已验证的本地边界

[独立回归测试](../tests/test_field_sample_age.py)在 Python 3.12.10 下运行，四项均通过。测试使用临时 SQLite 库、随机测试凭证、回环地址动态端口和真实 HTTP 请求。进程内固定时钟，暂停发送后关闭网关，再推进测试时钟并重开队列，手动触发一次实时心跳和一次补传。未修改系统时间。此法验证时间判断、签收和落库，未验证连续运行七天的容量、网络或调度稳定性。

在 `汇能智能` 根目录可重复运行以下命令。

```powershell
python -B -X utf8 -m unittest discover -s tests -p "test_field_sample_age.py" -v
```

| 测试场景 | 实测输入 | 实测结果 |
| --- | --- | --- |
| 首次提交的时间窗口 | 首次提交 `in1.p = 12.5`，样本年龄 29,999 毫秒 | HTTP 200，待传 1 帧。恰满 30,000 毫秒、30,001 毫秒、2 小时或时钟超前 1 毫秒分别返回 400，均未入队或更新最新值 |
| 过期前 1 毫秒 | 采样与成帧同刻，重开时帧龄 604,799,999 毫秒 | 确认补传 1 帧，项目库按原始时刻补入 12.5 kW，接收时间为恢复时刻，实时帧保持空值 |
| 恰好过期 | 帧龄恰满 604,800,000 毫秒 | 重开队列后过期计数 1，补传 0 帧，项目库未补入该点 |
| 帧已签收但读数过期 | 帧龄 604,799,999 毫秒，测量比成帧早 1 毫秒 | 队列过期计数 0，确认补传 1 帧，待传归零，项目库补入 0 条读数 |

最后一例揭示了两个计时起点。[入口与成帧](../gateway/server.py)及[发送程序](../gateway/publisher.py)检查采样新鲜度，[队列清理](../gateway/outbox.py)按成帧时刻计龄。[项目端](../received_samples.py)的 `_recover_devices` 按接收时间减去设备采样时间判断单点过期，跳过满 7 天的点后仍可记录该帧签收。验收应另比对预期的测点、原始时间和值，0.16.0 已在逐点回执列出过期数量，见[补传验收](采集网关与上报验收.md)。即使队列已清空，也不能据此单独认定所有读数均已恢复。
