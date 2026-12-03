# Living Campus 实施记录（2026-12-04）

## 安全边界与恢复
- 原ZIP只读；117 ZIP条目安全校验后解压至工作区 `asset-import-20261204/libao-map-assets`。
- 修改前备份 `backups/libao-before-living-1796316678432`，34源码文件、SHA256清单，不含秘密/依赖/构建。
- 本仓库原本无提交，不能虚称有Git回滚点。
- 导入清单 `ASSET_MANIFEST.json`：96文件、80 PNG元数据及哈希。静态目录只导入地图、建筑、环境、数据/说明和22来源截图，不公开原始XML、PDF或其他参考目录。
- 原始PNG保留，新增quality84 WebP；页面不叠加含建筑整图。公共源材料的再分发授权仍需运营方上线前确认。

## 已实现
1. `app/page.tsx` 与 `app/living.css`：真实资产底图，19建筑目录、16可定位建筑（15现有+1在建）、3无坐标未来项目仅目录；按归一化position/footprint、rotation和Y深度动态放置。地图/建筑/未来/标签/环境开关。响应式指针拖动、滚轮缩放、双指缩放、0.5–3x边界、全园区复位；搜索、功能带与状态过滤、区域与建筑聚焦、详情侧栏；来源、可信度、相邻道路、资料近似距离（不是步行距离）。
2. 原首页整体保留为 `app/components/LegacyWorld.tsx`，可切换访问全部旧功能；原22场景JSON、管理端、入驻、公告与auth保持字节相同。新地图22场景均保留编号、资源ID、截图和入口；无独立深链，明确进入后选同名场景。
3. `core/environment.ts`、`app/api/environment/route.ts`、`EnvironmentPanel.tsx`：真实Open-Meteo、10分钟缓存、8秒超时、并发合并、异常/空值/过期处理、上海日出日落、设备时间估算降级。独立轻量云雨/昼夜层，不拦截点击；过期天气不触发当前雨效；prefers-reduced-motion关闭动画。详见ENVIRONMENT.md。
4. `core/campus-map.ts`：地图查询、上下文、WorldEvent（natural/official/community）、PlaceAttachment（photo/story/favorite/footprint/memory）类型与活动事件过滤映射；`/api/campus` 提供可复用查询，`/api/world-events` 显式返回空事件源。并未捏造实时事件；AI模型与社区数据写入尚未接通。

## 验证证据
- 原23测试+天气6测试+资产4测试，33/33通过。
- typecheck通过；独立 `.next-living-validation` production build通过。旧 `.next` 未覆盖、旧服务未停止。
- HTTP检查临时3158端口：首页、admin、join、notices、campus列表/详情、environment与WebP全200，不存在地点404。临时服务已退出。详见 LIVING_HTTP_CHECK.json。
- 真实天气调用由环境子任务成功验证；HTTP记录再次读取实际服务响应，数据不是演示数值。
- 原业务源码与原全景目录通过备份字节一致校验；导入原PNG与SHA256清单一致。

## 明确未完成的验收与风险（不能宣称全部完成）
- 本运行模型不支持图片；已生成80图联系表 `asset-import-20261204/contact-sheet.png`，调用可用视觉工具分析联系表/map_final超时。图片解码/尺寸/哈希已检查，但视觉一致性、旋转是否符合原合成图、缩放后的标签遮挡仍需视觉工具或人工复核。特别是现有独立建筑已绘制3/4等距，直接使用地理rotation可能倾斜建筑，须比对原合成图后确认。
- 未安装Playwright/Puppeteer；尚无实际浏览器桌面/移动触控、截图及控制台验收。HTTP200不能代替。
- 资料完整目录与6 JSON已解析；指定文档已读取，但此前部分大输出截断，不能宣称每个原始参考PDF/XML与截图内容均完成语义审阅。
- Phase 4目前为接口/类型与空状态，不是完整社区功能、事件采集器、事件持久化或DeepSeek对话服务。无虚构彩虹/晚霞预测。
- 当前地图数据来自只读JSON，非Place/Panorama PostgreSQL管理端；旧审核体系保留但未给新增地图素材接入写入审批。
- 生产PG/OIDC及域名HTTPS仍未验收；资料自身2026-12-03核验声明不等于本轮独立重新核实。
- 地图手势使用轻量原生Pointer Events；资产规范已评估Leaflet/panzoom/Konva建议，此处无地理投影/瓦片需求，选择不新增依赖。仍需真实触控验证与惯性体验优化。

## 预览/构建交接
`next.config.ts` 新增可选 `LIBAO_BUILD_DIR`，默认仍.next。现有旧预览服务未动。
可设置环境变量 `LIBAO_BUILD_DIR=.next-living-validation` 后运行 `npm run build`；同变量下 `npm run start -- --port 3158` 使用独立新版产物（本轮临时检查已关闭，未留下服务）。父线程如需常驻预览，应自行启动并安排可达入口，不要宣称旧3147已经更新。
最后源文件若修改，需重新独立build后预览。Next自动在tsconfig include加入该独立目录类型路径。

## 父线程复核与预览更新
- 33/33测试与类型检查独立复跑通过；浏览器验收详见LIVING_BROWSER_ACCEPTANCE.md。
- 发现地理rotation达45–138度，且素材已烘焙统一等距立面/光照。保留全部原rotation数据，但取消未有合成依据的CSS整图旋转，避免旋转建筑立面与阴影；最终与map_final视觉一致性仍未验收。该项是保守显示策略，不宣称已正确实现地理旋转映射。
- 修正后独立生产构建通过；旧3147和验收3158已确认停止，新版使用LIBAO_BUILD_DIR=.next-living-validation在3147运行。首页/admin/join/notices及campus/world-events/environment接口均200，首页确认为living-viewport；天气返回真实模型数据。
- 原Portal p3147仍有效，仅Gateway本机；用户浏览器可达/渲染未确认。
- 资产无category字段；目前提供功能带及状态筛选，独立建筑分类筛选尚未实现，不能从名称擅自制造官方分类。
- 仍待素材视觉对照、全部参考文件语义审阅、真实触控与完整手势回归，故当前为可运行候选，不是全部验收通过。
- 启动：设置LIBAO_BUILD_DIR=.next-living-validation后运行 npm run build，再 npm run start -- --port 3147。不设置变量时使用原.next，不能混淆版本。
