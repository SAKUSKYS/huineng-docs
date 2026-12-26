window.HNChapters.push(
  {
    id: 'delivery-now', title: '汇能现在能交付什么', subtitle: '三条现有路径分别止于浏览器、离线校验和中心状态记录。', status: 'partial',
    nodes: [
      {
        id: 'dn-editor', title: '主平台配置中心', sub: '本机分租户管理品牌和菜单', col: 0, row: 0, kind: 'user', status: 'live',
        detail: '服务人员在本机配置中心选定客户项目，修改显示名称和菜单组合。保存草稿后客户页面维持原样，确认差异并发布后才产生新版本。',
        facts: [['综合站', '18731 · LOCAL-PARK'], ['配电房', '18741 · HN-ROOM'], ['光伏、储能', '18751 · HN-PV，18761 · HN-ESS'], ['保存位置', '当前浏览器'], ['版本规则', '发布、回滚、恢复默认均产生新的发布号']]
      },
      {
        id: 'dn-bridge', title: '浏览器演示桥', sub: '同一浏览器中的本机试用', col: 1, row: 0, kind: 'service', status: 'partial',
        detail: '四座本机示例站按来源端口和租户区分演示配置。菜单、授权和服务工单通过浏览器演示桥交互，专业站设备目录由本站维护。独立安装关闭演示桥，客户正式接入需另行配置。',
        facts: [['配置来源', '服务方页面所在的本机浏览器存储'], ['接收范围', '本机四站各自的演示会话'], ['独立部署', '关闭演示桥和工单演示']]
      },
      {
        id: 'dn-menu', title: '客户站展示', sub: '显示名称、菜单和个人偏好', col: 2, row: 0, kind: 'service', status: 'live',
        detail: '各站在已启用的模块中选择菜单。个人可在外观设置中预览并保存工业风。隐藏菜单不撤销账号权限，回滚展示配置不恢复业务记录。',
        facts: [['示例', '把园区导航调整为配电监测菜单'], ['不随之改变', '账号、设备、业务库、程序版本']]
      },
      {
        id: 'dn-table', title: '网关点表页面', sub: '配电房 · 选择要改的测点', col: 0, row: 1, kind: 'user', status: 'live',
        detail: '页面读取本机部署中的客户目录。选择配电房实例后，工程人员可以为进线功率提出显示名、倍率和限值建议。客户未开放采集明细时，草稿与导出均停用。',
        facts: [['租户与实例', 'HN-ROOM / room'], ['绑定网关', 'room-gateway'], ['站点和测点', 'ROOM-01 / in1 / in1.p']]
      },
      {
        id: 'dn-draft', title: '工程草稿文件', sub: '仅导出已保存的变更', col: 1, row: 1, kind: 'file', status: 'live',
        detail: '草稿按租户、实例和网关保存在浏览器里。导出前重新检查目录，目录改变时隔离旧稿。JSON 文件只带变更建议和定位信息，不含实时读数。',
        facts: [['类型', 'gateway-point-draft · 第 1 版'], ['示例', 'in1.p 改名为进线功率，倍率 1，上限 1000'], ['未改周期', 'intervalMs 为空']]
      },
      {
        id: 'dn-check', title: '离线点表校验', sub: '校验通过 · 尚未下发', col: 2, row: 1, kind: 'control', status: 'partial',
        detail: '校验工具只接受仿真网关，依据部署清单和已选发布版检查草稿。配电房按发布清单中的设备与排除项收窄范围。例如 in1.p 可核对，out1.rpm 已被排除。',
        facts: [['工具', 'scripts/validate_gateway_draft.py'], ['示例范围', '仿真目录 196 点，配电房可见 148 点'], ['不执行', '不接触外部现场、不写网关、不改变运行值']]
      },
      {
        id: 'dn-field', title: '独立客户站', sub: '现场示例 · 自主采集和运行', col: 0, row: 2, kind: 'service', status: 'live',
        detail: '另一份独立部署示例同样选择 power-room 项目，但租户、实例和网关都变了。两套示例都出现 ROOM-01，也不能据此认定是同一客户。',
        facts: [['租户与实例', 'FIELD-ROOM / field-room'], ['绑定网关', 'field-gateway'], ['可独立运行', '客户站和网关两个进程']]
      },
      {
        id: 'dn-link', title: '可选联络进程', sub: '只发送本站运行摘要', col: 1, row: 2, kind: 'service', status: 'live',
        detail: '现场可以单独启用 site_link.py，从本机客户站和网关读取健康、版本及可用的汇总信息。中心维护或联络中断时，现场照常运行。',
        facts: [['默认周期', '60 秒'], ['不上报', '原始读数、业务明细、账号资料'], ['收取配置任务', '当前不支持']]
      },
      {
        id: 'dn-center', title: '中心联络记录', sub: '确认摘要已收，尚无下行任务', col: 2, row: 2, kind: 'db', status: 'live',
        detail: '中心按站点绑定验证身份和时间，保存最新一次联络摘要。收到心跳只能说明联络成功，不能证明新配置已安装。失联也不能单独证明现场停机。',
        facts: [['现有入口', 'POST /internal/site-heartbeat/v1'], ['记录位置', '联络清单同目录的 .runtime 子目录'], ['下一步', '核实现场进程、网络与联络状态']]
      }
    ],
    edges: [
      { from: 'dn-editor', to: 'dn-bridge', label: '本机发布', status: 'partial', detail: '发布后由同一浏览器环境内的演示桥同步指定客户的展示配置，其他电脑不会自动获得这份配置。' },
      { from: 'dn-bridge', to: 'dn-menu', label: '同步菜单', status: 'partial', detail: '客户站检查消息来源、客户和版本后应用显示方案。菜单可见性与访问权限仍分别判断。' },
      { from: 'dn-table', to: 'dn-draft', label: '保存导出', status: 'live', detail: '保存后再导出 UTF-8 JSON。仅修改建议周期时，测点数组可以为空。修改点名只影响草稿。' },
      { from: 'dn-draft', to: 'dn-check', label: '离线比对', status: 'live', detail: '对照目标清单校验归属、设备、点号、重复项和数值。建议周期为 100 至 7500 整数毫秒，状态点只允许改名，倍率和上下限均须为空。' },
      { from: 'dn-field', to: 'dn-link', label: '读取摘要', status: 'live', detail: '联络进程主动读取本站公开给本机的状态信息。汇总字段缺失时保留为空，不补读客户业务数据。' },
      { from: 'dn-link', to: 'dn-center', label: '上送心跳', status: 'live', detail: '现场主动发起联络，中心确认接收。失败后等下一个周期再试，心跳响应不携带配置或软件包。' }
    ],
    notes: ['另有一条演示联动路径。综合站可向已绑定的三个仿真子站查询或保存通知设置，按修订号核对冲突。该接口不下发网关点表。', '目前可以人工交付冻结的软件版本。接下来三章提出配置任务方案，尚无对应的生产下发服务。']
  },
  {
    id: 'delivery-review', title: '规划 · 谁能批准一份配置', subtitle: '先明确客户归属和允许修改的范围，再让审核人看见具体差异。', status: 'plan',
    nodes: [
      {
        id: 'dr-person', title: '服务方经办人', sub: '选客户、说明目的和影响', col: 0, row: 0, kind: 'user', status: 'plan',
        detail: '经办人提交有明确客户、目标和理由的变更申请。以配电房试点为例，需求是统一功率显示名。若同时修改告警限值，需要单独说明影响。',
        facts: [['示例需求', '将 in1.p 显示为进线功率'], ['须记录', '申请人、依据、期望时间、预期影响']]
      },
      {
        id: 'dr-rights', title: '租户授权检查', sub: '谁能为哪家客户提交什么', col: 1, row: 0, kind: 'control', status: 'plan',
        detail: '建议中心依据已登录人员的授权范围查找租户，再核对项目、实例、站点和网关。不得直接信任表单或导入文件写入的客户编号。',
        facts: [['服务方人员', '限定负责客户和配置种类'], ['客户管理员', '只能确认自己有权管理的站点'], ['拒绝示例', '把 HN-ROOM 的草稿交给 FIELD-ROOM']]
      },
      {
        id: 'dr-target', title: '目标绑定记录', sub: '一个变更对应一个明确目标', col: 2, row: 0, kind: 'db', status: 'plan',
        detail: '登记客户名下各实例、现场和绑定网关。即便项目代码相同也分别登记。批量变更应拆成逐实例任务，保留各自的审核与实施结果。',
        facts: [['目标示例', 'HN-ROOM → power-room → room'], ['进一步定位', 'room-gateway → ROOM-01 → in1.p'], ['禁止匹配', '只按站名、模板名或 IP 地址投递']]
      },
      {
        id: 'dr-restrict', title: '禁止混入的内容', sub: '拒绝设备控制和任意执行', col: 0, row: 1, kind: 'control', status: 'plan',
        detail: '建议配置通道只接受声明过的结构化字段。发现现场控制指令、可执行脚本、任意文件地址或账号凭据时，整份拒收并记录原因。',
        facts: [['处置', '拒绝受理，退回经办人'], ['边界', '本方案不提供现场控制能力']]
      },
      {
        id: 'dr-grade', title: '按影响分级', sub: '展示、业务规则、采集参数', col: 1, row: 1, kind: 'control', status: 'plan',
        detail: '建议按实际生效位置分级。菜单与标题由客户应用处理。告警限值由业务规则模块处理。采集周期必须由具备该能力并获得许可的网关适配程序处理。',
        facts: [['展示配置', '点名、栏目、显示顺序'], ['业务规则', '限值、统计口径，需业务复核'], ['采集参数', '周期、倍率等需确认处理位置，防止重复换算']]
      },
      {
        id: 'dr-diff', title: '版本差异预览', sub: '原值、建议值、受影响范围', col: 2, row: 1, kind: 'file', status: 'plan',
        detail: '以客户当前生效的配置和软件能力为基线生成差异。若同一份草稿包含多类修改，按接收方拆开，并标明是否需要一起生效。',
        facts: [['基线示例', '沿用配电站已发布软件，假设配置修订为 17'], ['差异示例', '只改点名，不改倍率、限值或周期'], ['冲突', '基线已变时重新比对']]
      },
      {
        id: 'dr-record', title: '审核留档', sub: '保留责任人和批准内容', col: 0, row: 2, kind: 'db', status: 'plan',
        detail: '保存申请、审批、投递目标、批准内容摘要和有效期。后续通过同一个任务编号追溯审批决定、客户反馈与恢复记录。',
        facts: [['可追溯', '谁在何时批准了哪一版差异'], ['变更原则', '修改已批准内容必须重新审核']]
      },
      {
        id: 'dr-approved', title: '已批准配置任务', sub: '冻结目标、内容和有效时间', col: 1, row: 2, kind: 'file', status: 'plan',
        detail: '只有审核通过才产生可领取任务。建议任务写明唯一编号、目标绑定、基础修订、期望修订、内容摘要、生效窗口与过期时间。',
        facts: [['假设编号', '任务 R-018，配置 17 → 18'], ['当前含义', '待客户领取，尚未生效'], ['撤销', '未领取可撤回，已实施须另建恢复任务']]
      },
      {
        id: 'dr-reviewer', title: '复核与客户确认', sub: '按影响安排审批和维护时间', col: 2, row: 2, kind: 'user', status: 'plan',
        detail: '建议按合同授权确定审批人。展示修改可按客户预先授权的范围办理，影响采集或告警的修改需要独立复核，并取得指定客户人员确认。',
        facts: [['审核关注', '目标归属、差异、维护窗口、恢复办法'], ['未确认', '保持待审，禁止投递']]
      }
    ],
    edges: [
      { from: 'dr-person', to: 'dr-rights', label: '发起申请', status: 'plan', detail: '中心验证经办人身份和客户授权，导入草稿不能跳过权限核对。' },
      { from: 'dr-rights', to: 'dr-target', label: '查明归属', status: 'plan', detail: '只允许从授权范围内选定目标。实例迁移、换绑或停用后，旧绑定须重新确认。' },
      { from: 'dr-target', to: 'dr-diff', label: '取回基线', status: 'plan', detail: '向已确认的客户登记记录取最近一次有效版本和能力说明。缺少基线时暂停申请。' },
      { from: 'dr-diff', to: 'dr-grade', label: '评估影响', status: 'plan', detail: '逐字段判断生效模块和审批等级。混合改动按最高影响评估，必要时拆分。' },
      { from: 'dr-grade', to: 'dr-restrict', label: '越界退回', status: 'plan', detail: '出现未声明字段、控制语义或不受支持的能力，停止整份任务，说明原因。' },
      { from: 'dr-diff', to: 'dr-reviewer', label: '提交差异', status: 'plan', detail: '只把通过分级检查的差异交给相应审核人。退回后由申请人修改并重新提交。' },
      { from: 'dr-reviewer', to: 'dr-approved', label: '确认冻结', status: 'plan', detail: '批准决定与具体内容绑定。若内容、客户或维护时段变化，原批准不再适用。' },
      { from: 'dr-approved', to: 'dr-record', label: '留存依据', status: 'plan', detail: '保留审核链和任务身份，后续执行回执追加到同一记录下。' }
    ],
    notes: ['整章为规划。现有工程草稿缺少完整的审批、投递和回执记录，不能把导出文件直接当成已批准任务。', '示例中的任务号与配置修订号均为假设值。软件发布号与配置修订号分别管理。']
  },
  {
    id: 'delivery-pull', title: '规划 · 客户如何主动领取', subtitle: '客户侧主动建立连接，中心只在验证身份后返回属于该站的任务。', status: 'plan',
    nodes: [
      {
        id: 'dp-client', title: '客户侧领取程序', sub: '现场自行决定何时检查更新', col: 0, row: 0, kind: 'service', status: 'plan',
        detail: '建议由客户管理员单独启用领取程序。它按约定周期向中心询问待办，或由管理员手动检查。现场可暂停领取，业务站和网关继续使用原配置。',
        facts: [['连接方向', '客户侧主动访问汇能中心'], ['部署约束', '客户无需为此开放公网入站端口']]
      },
      {
        id: 'dp-auth', title: '中心身份核验', sub: '识别哪家客户的哪个实例', col: 1, row: 0, kind: 'control', status: 'plan',
        detail: '中心验证站点身份和领取权限，按登记关系确定可见任务。心跳上报权限、领取配置权限和软件升级权限分别授予。',
        facts: [['核对范围', '租户、项目、实例、允许领取的任务类型'], ['异常', '授权过期、站点停用或身份冲突时拒绝']]
      },
      {
        id: 'dp-queue', title: '按客户分开的待办', sub: '只选本实例可领取的任务', col: 2, row: 0, kind: 'db', status: 'plan',
        detail: '中心按已验证的身份查询通过审核的待办，排除过期、撤销和已完成的任务。同一目标存在依赖时，先处理较早的基础版本。',
        facts: [['示例命中', 'HN-ROOM 的 room 可领取 R-018'], ['示例隔离', 'field-room 不能看见这条待办']]
      },
      {
        id: 'dp-hold', title: '维持当前配置', sub: '无任务、断网或策略不允许', col: 0, row: 1, kind: 'service', status: 'plan',
        detail: '没有待办时按正常周期检查。网络故障时延长重试间隔并加入随机延迟。权限不符时等待人工核对，避免不停重试。',
        facts: [['现场行为', '继续运行最近确认的配置'], ['中心视角', '未获回执时不能推定已执行']]
      },
      {
        id: 'dp-offer', title: '客户检查任务摘要', sub: '先看目标、版本和有效期', col: 1, row: 1, kind: 'service', status: 'plan',
        detail: '客户侧先核对任务编号、目标身份、类型、预计大小和维护窗口。若本站策略要求人工确认，先等待客户确认，再接受内容。',
        facts: [['领取条件', '允许此类改动且处于有效期'], ['无任务', '结束本次检查，不重置任何配置']]
      },
      {
        id: 'dp-store', title: '中心批准内容库', sub: '保存与审批结果一致的副本', col: 2, row: 1, kind: 'file', status: 'plan',
        detail: '建议按内容摘要保存不可覆盖的配置副本。客户提出领取请求时再次检查授权与撤销状态。中心仅允许读取已批准的那一份内容。',
        facts: [['关联依据', '任务编号、目标身份、批准摘要'], ['内容限制', '固定格式的配置数据，不包含程序或脚本']]
      },
      {
        id: 'dp-pending', title: '现场暂存区', sub: '收齐之前不改变运行配置', col: 2, row: 2, kind: 'db', status: 'plan',
        detail: '客户侧将收到的文件放入独立暂存区，记录任务编号和实际摘要。下载中断、文件超限或摘要不符时隔离该副本。',
        facts: [['状态', '仅已下载，未验证、未应用'], ['断电恢复', '从本地任务记录确定下一步']]
      },
      {
        id: 'dp-verify', title: '现场再次验收', sub: '现场真实版本优先于中心记录', col: 1, row: 2, kind: 'control', status: 'plan',
        detail: '现场核验材料来源、内容完整性、本站归属、能力范围和当前修订。即使中心登记了配置 17，现场已经改为 19 时也必须停止覆盖。',
        facts: [['核实对象', '本地运行版本、站点目录、当前修订、有效期'], ['通过后', '进入试运行，仍未对用户生效']]
      }
    ],
    edges: [
      { from: 'dp-client', to: 'dp-auth', label: '主动询问', status: 'plan', detail: '现场通过验证中心身份的加密连接提交本站标识、当前修订、支持的格式和最近处理记录。无需上传完整业务库。' },
      { from: 'dp-auth', to: 'dp-queue', label: '限域查询', status: 'plan', detail: '服务端根据已验证身份限定查询范围，忽略请求自行声称但未获授权的其他客户标识。' },
      { from: 'dp-queue', to: 'dp-store', label: '定位副本', status: 'plan', detail: '只有审核后冻结的任务才可关联配置副本。已撤销的任务停止提供内容。' },
      { from: 'dp-auth', to: 'dp-offer', label: '返回待办', status: 'plan', detail: '响应携带可见任务摘要或明确的空结果。中心无法借此次连接要求客户执行任意动作。' },
      { from: 'dp-client', to: 'dp-hold', label: '联络失败', status: 'plan', detail: '断网不阻塞客户服务启动，也不触发无限补发。恢复后按本站实际修订重新查询。' },
      { from: 'dp-offer', to: 'dp-hold', label: '暂不领取', status: 'plan', detail: '若时机不符、没有任务或客户暂缓，保留当前修订并记录原因。' },
      { from: 'dp-offer', to: 'dp-store', label: '按号领取', status: 'plan', detail: '由现场再次发起指定任务的领取请求。未通过本地策略检查时不下载。' },
      { from: 'dp-store', to: 'dp-pending', label: '响应内容', status: 'plan', detail: '沿现场发起的请求返回配置文件。接收端限制文件大小、格式和保存位置，避免直接写入运行目录。' },
      { from: 'dp-pending', to: 'dp-verify', label: '复核副本', status: 'plan', detail: '读取已收齐的副本，与批准摘要及本站记录逐项核对。不一致时保留原配置并反馈冲突原因。' }
    ],
    notes: ['整章为规划。箭头同时表示请求和响应的数据方向，网络连接始终由现场发起。', '现有 site_link.py 仅发送运行摘要。未来配置领取需要独立授权、任务记录和验收流程。']
  },
  {
    id: 'delivery-apply', title: '规划 · 怎样知道改动生效', subtitle: '用一个点名变更追踪试运行、实施、验证、回执丢失和恢复原配置。', status: 'plan',
    nodes: [
      {
        id: 'da-check', title: '核对任务记录', sub: '任务 R-018 · 修订 17 到 18', col: 0, row: 0, kind: 'db', status: 'plan',
        detail: '先查本站持久化的任务记录。若相同任务和内容已经完成，返回原结果。编号一样但内容不同则拒绝并提示复核。处理中断时先核实真实状态。',
        facts: [['重复判断', '目标实例、任务编号和内容摘要'], ['幂等含义', '收到多次只产生一次生效结果']]
      },
      {
        id: 'da-preview', title: '只读试运行', sub: '用候选配置生成影响预览', col: 1, row: 0, kind: 'service', status: 'plan',
        detail: '把变更叠加在当前版本的副本上，验证字段、单位、点号与显示结果。示例只改 in1.p 的显示名，预览中其他点、读数和告警规则均应保持原样。',
        facts: [['允许', '在副本上检查差异与兼容性'], ['禁止', '写运行配置、改历史数据、触发设备操作']]
      },
      {
        id: 'da-save', title: '现场确认与备份', sub: '保存修订 17 的可恢复副本', col: 2, row: 0, kind: 'user', status: 'plan',
        detail: '通过试运行后按审批条件完成现场确认。切换前重新检查授权、过期时间和当前修订，并保存旧配置与恢复依据。',
        facts: [['并发保护', '同一目标同一时间仅处理一个变更'], ['中止条件', '现场基线已变、任务已撤销或无法备份']]
      },
      {
        id: 'da-recover', title: '恢复或人工处理', sub: '恢复后也要检查实际状态', col: 0, row: 1, kind: 'control', status: 'plan',
        detail: '若切换后验证失败，在确认没有后续修改的前提下恢复切换前副本。恢复失败或实际版本无法确定时，暂停后续任务并通知负责人。',
        facts: [['可报告结果', '已恢复旧配置，或需人工核对'], ['保留记录', '尝试过的修订、失败原因、实际生效修订']]
      },
      {
        id: 'da-read', title: '读取实际效果', sub: '核对使用方读回的版本与结果', col: 1, row: 1, kind: 'service', status: 'plan',
        detail: '从真正消费配置的模块读回结果。点名示例要检查页面数据来源已报告修订 18、目标名称正确、其他点未变。仅文件写入成功仍不足以确认。',
        facts: [['成功条件', '版本、摘要、展示结果与计划一致'], ['异常条件', '模块未加载、结果不符或健康异常']]
      },
      {
        id: 'da-switch', title: '按模块切换', sub: '只更新获批准的配置对象', col: 2, row: 1, kind: 'service', status: 'plan',
        detail: '由对应模块校验基线后切换到候选配置，持久化任务进度。点名在显示配置中更新，不应传给采集驱动。跨模块变更若缺少一致的恢复办法应暂停。',
        facts: [['本例作用范围', 'room 的 ROOM-01 / in1.p'], ['不影响', '其他客户、网关采样、历史读数']]
      },
      {
        id: 'da-outbox', title: '现场回执队列', sub: '结果先保存在客户侧', col: 0, row: 2, kind: 'db', status: 'plan',
        detail: '成功、拒绝、失败和恢复结果都先落入本地记录。网络暂时不可用时保留待发送回执，重试只重发处理结果。',
        facts: [['回执内容', '任务号、状态、实际修订、摘要、时间与原因码'], ['数据边界', '不附业务明细、完整配置或敏感日志']]
      },
      {
        id: 'da-ack', title: '中心接收回执', sub: 'ACK 需明确确认的是哪一步', col: 1, row: 2, kind: 'service', status: 'plan',
        detail: '中心验证回执来源与任务目标，按任务和步骤去重，持久化后确认接收。收到任务、通过校验、已生效、已恢复分别显示，旧消息不能覆盖新结果。',
        facts: [['成功依据', '现场验证通过且回执匹配预期修订'], ['重复回执', '返回原确认，避免重复执行']]
      },
      {
        id: 'da-desk', title: '汇能人员跟踪', sub: '超时标为待核实，保留处理记录', col: 2, row: 2, kind: 'user', status: 'plan',
        detail: '服务人员查看每个实例的预期版本、实际版本和最后反馈时间。回执超时先核对现场任务记录，避免把成功但断网的任务再次执行。',
        facts: [['回执丢失', '由客户重发同一结果'], ['后续主动撤回', '另建经审核的新修订，保留完整历史']]
      }
    ],
    edges: [
      { from: 'da-check', to: 'da-preview', label: '首次处理', status: 'plan', detail: '仅首次出现且基线匹配的任务进入试运行。重复任务复用记录中的结果。' },
      { from: 'da-preview', to: 'da-save', label: '预览通过', status: 'plan', detail: '现场确认预览中的影响范围。试运行失败时保持修订 17，记录拒绝原因并准备回执。' },
      { from: 'da-save', to: 'da-switch', label: '确认实施', status: 'plan', detail: '满足维护窗口和审批要求后保存恢复副本，使用预期旧修订作为切换前提。' },
      { from: 'da-switch', to: 'da-read', label: '回读结果', status: 'plan', detail: '切换后读取生效配置并观察模块健康，检查真实结果。进程在中途退出时先读回实际修订再作判断。' },
      { from: 'da-read', to: 'da-recover', label: '验证失败', status: 'plan', detail: '发现新修订无法正常使用时启动恢复流程。无法安全确认旧状态时暂停自动处理。' },
      { from: 'da-recover', to: 'da-outbox', label: '记录恢复', status: 'plan', detail: '写明修订 18 未通过验证，以及当前已恢复至 17 或仍需人工处理。' },
      { from: 'da-read', to: 'da-outbox', label: '验证通过', status: 'plan', detail: '在现场持久保存成功记录，注明实际修订 18 和核对结果。网络中断不应撤销已确认的本地变更。' },
      { from: 'da-outbox', to: 'da-ack', label: '发送回执', status: 'plan', detail: '客户主动发送处理结果。未收到中心确认时延迟重发，达到重试上限后保留记录并提示人工核对。' },
      { from: 'da-ack', to: 'da-desk', label: '更新进度', status: 'plan', detail: '中心按任务展示最新有效反馈。未收到最终结果时保留待确认，不能用在线心跳代替。' }
    ],
    notes: ['整章为规划。配置任务的回执与现有网关采样回执、站点联络确认是三种不同的记录。', '收到文件、写入配置、模块实际生效、中心获知结果是四个时刻。客户断网时，后两个时刻可能相隔很久。']
  },
  {
    id: 'delivery-release', title: '软件升级与客户独立运行', subtitle: '现阶段由管理员按项目交付版本。升级整站软件与变更一条配置要分开处理。', status: 'partial',
    nodes: [
      {
        id: 'dv-project', title: '客户项目边界', sub: '先确定以后要单独升级的范围', col: 0, row: 0, kind: 'user', status: 'live',
        detail: '新客户按需选综合、配电、光伏、储能、光储或配电加光伏模板。各模板通过 sourceProject 和 sourceRelease 指定来源。客户独立建项目、发布版本并配置设备、数据与授权。',
        facts: [['示例', '综合站 enterprise-demo 与专站 power-room'], ['新客户', '从模板复制后先完成待配置项和验收']]
      },
      {
        id: 'dv-package', title: '冻结项目版本', sub: '前端、后端与发布清单', col: 1, row: 0, kind: 'file', status: 'live',
        detail: '配电、光伏和储能项目通过 inheritRelease 引用指定的综合站版本。构建时锁定 sourceProject 和 sourceRelease，核对摘要、模块和数据格式，再生成独立的 web、runtime 和 release.json。',
        facts: [['版本对照', '见档案内进度报告'], ['分项核对', 'release、frontendVersion、backendVersion'], ['兼容信息', '管理接口 v1，数据结构版本 1']]
      },
      {
        id: 'dv-install', title: '首次安装包', sub: '独立客户只带本站和运行依赖', col: 2, row: 0, kind: 'file', status: 'live',
        detail: '首次安装使用独立清单导出干净的服务器压缩包。客户站和绑定网关可单独启动，不要求服务方主平台或节点监测在线。已有业务库需另行迁移。',
        facts: [['导出工具', 'scripts/export_server.py'], ['示例清单', 'deploy/standalone.example.json'], ['排除', '旧账号、业务库、运行记录、私密联络配置']]
      },
      {
        id: 'dv-auto', title: '远程升级计划', sub: '规划 · 分批试点与停止条件', col: 0, row: 1, kind: 'control', status: 'plan',
        detail: '未来可另设软件交付审批，先在试点实例验证，再经客户维护窗口逐站升级。要核验发布来源和兼容性，失败应暂停后续批次。当前演示页面登记计划不会安装软件。',
        facts: [['与配置任务分开', '单独授权、批准版本、恢复方案和验收'], ['禁止混用', '不得用点表配置任务传递可执行程序']]
      },
      {
        id: 'dv-stage', title: '已有站点升级准备', sub: '保留旧包，先备份再核对兼容性', col: 1, row: 1, kind: 'user', status: 'live',
        detail: '管理员把经验证的新版本放入目标项目的发布目录。先核对站点、版本和数据格式，做好业务备份与恢复验证。数据结构变化需要单独迁移方案，当前激活工具会阻止直接跨格式切换。',
        facts: [['升级示例', '配电站选择新的同源发布包'], ['保留', '原项目版本、业务库备份、本机部署设置']]
      },
      {
        id: 'dv-select', title: '选择启动版本', sub: 'active.json 记录下次启动选择', col: 2, row: 1, kind: 'file', status: 'live',
        detail: '管理员通过 project_release.py activate 选择项目版本。工具验证包后更新该项目的启动指针。客户进程尚未重启时，正在运行的仍是旧版。',
        facts: [['文件示例', 'projects/power-room/active.json'], ['可核对', '项目编号、版本、数据格式和摘要']]
      },
      {
        id: 'dv-rollback', title: '旧版恢复', sub: '兼容前提下只恢复故障实例', col: 0, row: 2, kind: 'control', status: 'live',
        detail: '保留旧发布包以便回退。选择兼容旧包并重启目标实例后，功能与入口随旧包恢复。程序回退不会撤销新版本期间写入的业务数据。涉及数据恢复时需要另行评估。',
        facts: [['前提', '可用的旧包与兼容数据格式'], ['不可替代', '业务数据迁移和备份恢复流程']]
      },
      {
        id: 'dv-observe', title: '运行版本验收', sub: '读实际版本并核对本站业务', col: 1, row: 2, kind: 'service', status: 'live',
        detail: '通过客户站本机管理清单接口查看正在运行的版本与摘要，再验收登录、菜单、采样、告警和历史查询。核对其他客户仍运行原版本。',
        facts: [['本机接口', 'GET /api/management/v1/manifest'], ['判断依据', '实际运行版本、摘要和业务验收结果']]
      },
      {
        id: 'dv-restart', title: '只重启目标实例', sub: '原有清单不变时可单站切换', col: 2, row: 2, kind: 'service', status: 'live',
        detail: '清单和共用程序未改变时，本机启动器可以只重启目标客户进程。Linux 由 systemd 管理时也要选择对应服务。其他客户、中心和网关继续运行。',
        facts: [['同机配电房', 'restart --only room'], ['独立客户示例', 'restart --only field-room'], ['注意', '新增实例或修改部署拓扑需另行安排']]
      }
    ],
    edges: [
      { from: 'dv-project', to: 'dv-package', label: '按站构建', status: 'live', detail: '从对应项目的前端和后端来源构建新版本，保持已有发布包不被覆盖。' },
      { from: 'dv-package', to: 'dv-install', label: '首次交付', status: 'live', detail: '初装时导出清单选定项目的已激活版本。交付后由客户侧准备运行目录、身份与数据。' },
      { from: 'dv-package', to: 'dv-stage', label: '更新已有站', status: 'live', detail: '已有站仅安排目标项目版本更新，避免解压初装包覆盖现有配置和数据。' },
      { from: 'dv-auto', to: 'dv-stage', label: '规划衔接', status: 'plan', detail: '未来获批的软件任务可协助准备候选包。现场仍须确认维护窗口和失败恢复方案。' },
      { from: 'dv-stage', to: 'dv-select', label: '确认激活', status: 'live', detail: '按项目编号和预期版本选择经过校验的包。记录原启动版本以便恢复。' },
      { from: 'dv-select', to: 'dv-restart', label: '单站重启', status: 'live', detail: '启动器重新读取项目指针并校验包。只更新指针时旧进程不会自动更换版本。' },
      { from: 'dv-restart', to: 'dv-observe', label: '读取实况', status: 'live', detail: '确认目标进程已启动，版本和摘要符合预期，业务入口及网关上报恢复正常。' },
      { from: 'dv-observe', to: 'dv-rollback', label: '异常恢复', status: 'live', detail: '若版本验收不通过，管理员先判断数据兼容性，再决定切回旧版或按单独恢复方案处理。' }
    ],
    notes: ['软件版本解决本站能运行哪些程序，配置修订记录本站采用哪些参数。两者都不能充当现场控制指令。', '客户前后端可以分别冻结到项目包。网关、启动器、主平台等共用组件仍须单独评估兼容性。当前升级和恢复由管理员执行。']
  }
)
