# Phase 1 空间底座独立审计与增量方案

审计日期：2026-12-03。范围：空间类型、首页绑定、22全景及本地采集证据。仅审计与设计，不实施功能、不构建、不操作预览服务；后台权限/数据库的完整审计由主线程合并。本文件中的接口、表与规则均为建议，不能作为已实现说明。

## 1. 结论

现有代码是**来源全景目录 + 原创概念插画**，不是统一真实地点库。应保留此能力，在其旁边增加 Campus / Place / Panorama 持久化服务与兼容适配层，不把22场景转换为22建筑。首批可以安全迁移22条 Panorama，全部 `place_id=null`；真实 Place 必须等待人工确认身份及证据，坐标未知保持 null。不能为了完成闭环捏造一个真实地点。

现有结构已经隔离插画与现实：`core/spatial.ts:9-10,15-17` 明确 illustration-pixels、isNavigable=false、buildingId=null，真实实体集合为空；应保留这项设计。使用现有 PostgreSQL/服务端架构即可，不需要为 Phase 1 添加 GIS 引擎或新框架。普通归一化坐标和外键适合 PostgreSQL；PostGIS 待真实空间查询需求再评估。

## 2. 代码与来源证据

以下路径以 libao 为根；采集路径记为 `A=../acquisitions/libao-720yun-5dejtgefzu6-20261203/`。行号依据本次读取，源码长行没有人为拆行。

- `core/spatial.ts:1-7`：已有 Park、Region、Building、Facility、Path、Panorama TypeScript 接口；Park 只有 id/name/verification；Building 使用含义不充分的 coordinates 元组；Panorama 没有独立 external_id、place_id、source、status。
- `core/spatial.ts:12-16`：园区ID `source-park-5dejtgefzu6`；13学习、5生活、3运动、1总览节点通过原场景ID关联；坐标为手工插画像素，画布1200×820。
- `core/spatial.ts:17`：建筑、区域、设施、道路全部为空；没有真实地点档案。
- `app/page.tsx:3-4`：直接导入静态 JSON 和插画配置。
- `app/page.tsx:7`：selected 初值27335716；地图点击只 setSelected(scene ID)，详情来自 data.scenes；搜索是场景名称 includes，筛选是编辑主题，不是 Place category。页面有概念地图/非导航声明，外链使用项目URL且明确不保证直达场景。没有地点查询API、地点编辑或URL参数定位。
- `data/panoramas.json:4-17`：22加载、44截图、0视觉核验、0核实物理对象；114配置跳转中仅1条UI核验。
- `data/panoramas.json:49-53,91-95`：两条“公共实验楼”场景27335705、27335708独立保留。
- `tests/spatial.test.ts:6-8`：3项测试覆盖集合映射、空实体与像素范围、项目链接/null深链；尚不覆盖原始采集逐条一致性与数据库接口。
- `A/panorama_inventory.json:3-8,26-37`：来源项目5734306、tid、采集日期、来源JSON指针、访问与核验级别；当前前端摘要没有携带完整证据字段。
- `A/spatial_objects.json:8-10,13-32`：候选标签不是去重物理实体，object_type/geographic_coordinates/geometry均可为空。
- `A/panorama_connections.json:9,27-47`：连接是场景跳转而非道路；ath/atv是全景局部角度，地理方位为空。
- `A/uncertainties.md:3-12`：截图视觉识别未完成，同名身份未确定；无可靠地理坐标与真北；scene_specific_url=null，不猜测深链。
- `A/acquisition_report.md:9-20`：历史菜单加载记录、来源配置、截图与跳转核验方法；不能当作本次在线重测。

## 3. 本次独立数据核对（已执行，只读）

通过 Node assert 直接解析本地数据：

1. 前端22条记录且22唯一ID；与 `A/raw/project.json:1` 的 `/scenes` 按顺序逐一比较 ID/名称，完全一致。
2. 与 panorama_inventory.scenes 逐条比较 ID/名称/project_url/scene_specific_url/verification_level，完全一致；全部仍是原项目URL、场景深链为null。
3. validation.json 中44个截图文件重新计算SHA-256，全部与记录相同；**哈希相同不等于图片内容已经核实**。
4. panorama_connections 有114条边，所有 from/to 均落在上述22场景内；没有把边转换成现实路线。

本次没有在线访问720云、没有视觉验图，也没有重跑构建或测试套件。可断言本地来源一致性，不能断言当前公网链接和所有场景仍可加载。历史访问证据见 `A/acquisition_report.md:10-12`，最终链接可用性验收须重新进行真实浏览器菜单加载。

审计时SHA-256基线：

| 文件 | SHA-256 |
|---|---|
| data/panoramas.json | 720a1b45972168d5f4e88fe8869110c51928b58cd9be7e03c248ddc8b94d12c4 |
| A/raw/project.json | 22de0c5a262a238160cf873ee6e58870d2f6f9b8f5dca713b16c8dc1694b1680 |
| A/panorama_inventory.json | de1020bffda955d9c2ed9834a07c7f34456ccbd6682f575a942a6fe394aa35eb |
| A/panorama_connections.json | 89efa64c364c768d0f583c0d0392e8c3fb8cb797f05467a5e0e6e0d1de2259d6 |
| A/spatial_objects.json | a1b255706dfbb51d0ad728ce72671de4c85591abcb1393b52b70cafc80d5c7fb |

## 4. 分级发现

### P1：Phase 1 发布/真实闭环阻断

- **S1 缺少统一地点实体与服务入口。** `core/spatial.ts:2-7,17` 和 `app/page.tsx:3-7` 目前只支持场景目录，不满足管理端维护真实地点、用户端查统一地点及活动地点引用。方案：增加持久化 Place 与按园区鉴权服务，不覆盖旧模块。
- **S2 像素误迁移会伪造真实性。** `core/spatial.ts:15-16` 的点按主题排布，不可除以1200/820后填入“核实的”Place.x/y。插画归一化仍只是概念坐标。来源无真北与地理控制点（`A/uncertainties.md:8`）。方案：明确坐标参考系/底图版本，默认 Place.x/y=null、coordinates_verified=false。
- **S3 无已核实真实地点或全景-地点对应证据。** `data/panoramas.json:17`、`A/spatial_objects.json:8-10`。按名称去重、学校标签映射建筑、鸟瞰映射某栋楼均不可靠。须由授权人员确认至少一个地点身份与关联证据；坐标核实是另一独立步骤，不要求用坐标补齐身份。

### P2：兼容性与可靠性缺口

- **S4 标识命名空间不足。** `core/spatial.ts:7,14,16` 以来源场景ID作为全景ID；将来多项目/供应商可能冲突。新建内部稳定ID，保留外部字符串ID并建立 `(provider, project_id, external_id)` 唯一键；不要重写旧链接或旧选择ID。
- **S5 来源证据在应用层不完整。** `data/panoramas.json:20-25` 只有摘要核验字符串；`core/spatial.ts:1` 的3种 Verification 与场景的实际字符串不是同一语义。区分身份核实、坐标核实、来源访问、关联核实，不把 source_observed 升级成 official_verified。
- **S6 测试可漏重复数据。** `tests/spatial.test.ts:6` 使用Set比较、仅检查艺术节点ID唯一；没有直接断言源场景ID唯一或每个场景恰好一个节点，也没有不可变原始fixture/哈希保护。第8行只是字符串检查，不是链接在线可用性测试。
- **S7 静态导入与非空断言不适合动态库。** `app/page.tsx:7` 多处 find(...)!；新增/停用/跨园区缺失关联会产生运行时错误。增加显式缺失态、加载态、错误态、已选项回退；不要悄悄展示另一地点作为原地点。
- **S8 尚无从活动到地点的URL定位契约。** 同一 `app/page.tsx:7` 没有读取 placeId。Phase 1应定好该契约，但活动完整实现属于后续 Event Studio；当前不能宣称满足PRD第11节全闭环。

### P3：可维护性

- `app/page.tsx:7` 几乎全部交互集中一行，引用准确但审阅与冲突处理困难。只在后续实际接入涉及的小区域提取数据适配/选择逻辑，不以审计名义整体重写页面。

本次未发现空间数据已经冒充真实建筑的事实；主要是新增业务前必须弥补的缺口和迁移风险，不应描述为已发生数据损坏。

## 5. 兼容数据设计（建议）

### Campus

新增 id/name/description/boundary/timezone/status/source/verification/version/updated_at。优先沿用 `source-park-5dejtgefzu6` 或通过显式 legacy ID映射，须先与现有授权系统园区ID核对，不能直接创建另一个同名租户导致授权分裂。名称按采集范围“海南陵水黎安国际教育创新试验区”；不是自动等同某学院边界。boundary=null，timezone=Asia/Shanghai，介绍只在有来源且标明核验级别时录入。

### Place

PRD字段全部保留：id、campus_id、name、category、description、x/y、coordinates_verified、building_status、source、updated_at。补充：identity_verification、coordinate_space_id、verified_by/verified_at、version、record_status、created_by。building_status严格限定PRD五值；unknown不默认existing；人工尚未确认时用unverified。

- x/y成对为null或0..1的有限值；coordinates_verified=true必须有坐标、参考底图及核验人/时间/来源。
- 本阶段保守要求未经核实坐标不写公开Place坐标；待核实候选可存在审核工作区，不能从概念插画回填。
- 坐标参考底图必须说明范围、原点/轴向与版本；归一化坐标不是经纬度。boundary不能采用SVG海岛轮廓。
- 真实性核验与公开可见状态分离；公开未核实记录必须显著标记，不进入“已核实地点”默认筛选。
- 通过 `(campus_id,id)` 复合引用约束，防止活动/全景关联其他园区地点；软停用不删除历史证据。

### Panorama

新增内部id；external_id保留原字符串；provider=720yun、project_id=5734306、project_tid=5dejtgefzu6；title保留原名；url保留原项目链接；scene_url继续null。place_id可空，source包含原配置URL/文件/JSON pointer/采集日期/证据哈希；status与verification分离，访问正常不等于官方核验。

迁移时22条一律place_id=null。允许一个Place关联多个Panorama；一个全景的主地点字段只在证据充分时设置；鸟瞰不要强行单地点归属，若未来多地点标注有真实需求再增加关联表及关系类型/核验记录。保留原始热点和采集JSON作为只读证据，不用“整理”删掉它们。

### MapArtwork兼容

保留既有id、panoramaId、像素位置和isNavigable=false。增加可选 placeId（只有核实关联才能绑定），不要改旧buildingId:null语义或强行改为真实Building。旧场景ID经adapter转换为新Panorama内部ID；新内部ID不反向覆盖前端原始ID。真实地点没有图上核实位置时，点击/定位只打开地点面板并提示“位置待核实”，不把随意点位称为定位成功。

## 6. 接口与权限建议

- `GET /api/campuses/:campusId`：公开摘要及来源/核实状态。
- `GET /api/places?campus_id=&q=&category=&cursor=`：分页、明确默认公开范围。
- `GET /api/places/:id`：统一Place、关联Panorama、来源与核验信息，返回version；不存在404，停用记录明确状态。
- `GET /api/panoramas?campus_id=&place_id=`：支持未关联全景目录，不隐藏原22条。
- 管理端 `POST /api/places`、`PATCH /api/places/:id`、`PATCH /api/panoramas/:id/place`：服务端读取真实会话及园区/组织权限，忽略客户端自报角色；带expectedVersion并事务写前后快照与审计；冲突409。
- “核实身份/坐标/关联”需独立服务动作或受限字段白名单，普通编辑不得自报verified_by。编辑关键内容后失效相应核验，不抹去历史。
- 归档/撤销关联保留审计，不提供无证据的批量名称自动匹配。URL做协议/来源校验，证据HTML按文本显示；不任意抓取用户URL以避免SSRF。
- 地图契约 `/?placeId=<stable-id>`；旧全景目录继续工作。页面按ID查服务、校验园区，再打开详情；无坐标不假装平移到真实地点。活动后续通过同一place_id与URL契约接入。
- 只读页面通过请求刷新/短轮询获取新版本；不要依赖编译期JSON更新实现管理端同步。数据库不可用应显式报不可用；允许旧全景目录作为明确标注的静态来源展示，但不得伪装最新地点库或写入成功。

## 7. 分批迁移、回滚与门禁

1. **保护基线**：保存上述哈希及原始采集目录；实施前做可恢复数据备份，确认现有租户ID/权限与schema版本。此审计仅记录哈希，没有执行备份或迁移。
2. **加法数据库迁移**：使用项目现有迁移机制增加表/约束/索引，不删改旧内容表；先完成校验schema与权限服务测试。
3. **幂等导入**：以供应商/项目/场景外部ID唯一键导入22条；内部ID一经生成不变；人工编辑字段不得被二次seed覆盖。记录导入批次、证据和映射；事务失败整批回滚。
4. **只读适配先行**：保留静态目录与插画，新增Place查询详情/搜索，不改变原全景项目链接；验证无缺失再接管理界面。
5. **真实样本闭环**：由有权限人员提供一个地点及全景对应证据，录入/审核，用户查看；没有真实证据则使用明确测试fixture完成开发测试，不能把fixture发布为真实地点。真实坐标仍可空。
6. **地图与活动交接**：接placeId深链与无坐标提示，输出稳定接口给Phase 2。PRD第11节的“一地点一活动”还需 Event Studio完成，不混淆Phase 1空间底座完成定义。

回滚采用切回旧只读数据adapter/功能开关，保留新增表、来源和审计用于恢复；发生新业务写入后不能直接drop表或恢复旧库覆盖新资料。导入错误按批次逆操作并审计，已有引用阻止删除。正式发布前在隔离测试库验证备份恢复、版本冲突和降级路径；不在运行预览上试破坏性迁移。

## 8. 必需验收用例

- 22唯一外部ID及原始名称/链接/核验串逐条匹配基线；两条公共实验楼独立；44截图与原热点文件哈希保持。
- 导入重复执行不增行、不更换内部ID；失败事务不留半批数据；供应商/项目命名空间不串号。
- x/y空值、成对性、范围、NaN/Infinity拒绝；verified=true却缺证据拒绝；像素配置无法被接受为真实归一化位置；默认不产生真实Place。
- 一个地点多全景、未关联全景、鸟瞰无主地点、跨园区错误关联、删除有引用地点均有测试。
- 未登录/无权限写入拒绝；园区与组织隔离；直接伪造verified字段拒绝；版本冲突409；核验撤销及关联修改有前后快照。
- 用户地点搜索/分类/来源状态展示；更新后无需重新构建即可读取新版本；空数据/不存在/停用/接口失败不崩溃。
- 地图旧22场景点击与搜索保持；placeId打开统一地点详情；无真实坐标显示待核实，不伪造导航；有证据坐标按对应底图渲染。
- 在线验收另行浏览器访问项目并逐个菜单加载22场景；记录时间和失败，不把静态URL测试当在线证明。
- 回归原后台/通知/加入入口及审核权限；运行现有测试和构建放在实现后主线程统一执行，本审计没有重复运行。

## 9. 主线程决策点

可立即确定技术改造范围：加法数据模型、幂等导入、只读兼容、受权维护、审计与地图ID契约。实际真实数据验收仍需要授权人员、地点证据及正式数据库/身份环境；本审计未核查生产配置，不声称这些依赖已经可用。首先核对当前后台园区标识，再决定复用ID还是显式映射，这是避免租户串联的前置门禁。
