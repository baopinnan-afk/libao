# LIBAO 后端审计及 Phase 1 改造边界

日期：2026-12-03。范围：当前本地代码静态审计及测试复跑；不是渗透测试、生产数据库审计或认证端到端证明。本轮不修改业务代码、不停止临时预览。

## 实际基线
Next.js 16.5 / React 19.2 / TypeScript / pg / Zod / Auth.js 5 beta；PGlite仅用于测试。路由 /、/admin、/join、/notices、/api/contents、/api/auth/[...nextauth]。仅一份SQL迁移001_core.sql。没有Place、Panorama数据库表或空间维护API；没有OfficialEvent模型、表或路由。
本轮 npm test 23/23通过，npm run typecheck通过。未重跑build，以免覆盖正在服务的.next；历史构建成功不是本轮独立构建证据。

## 可复用实现
- auth.ts:2-7：OIDC issuer+sub主身份、JWT会话；实际供应商登录未验证。
- core/service.ts:6-9：数据库membership授权、按park_id读取、行锁、版本检查、事务写入内容/快照/审计。
- core/content.ts:5-7：跨园区和部门范围、修订者禁自审、绑定审批版本、过期发布拒绝、角色动作限制。
- app/api/contents/route.ts:9-11：服务端会话、同源写入、1MB请求上限；当前错误响应不直接返回SQL内部异常。
- app/notices/page.tsx:4：仅published且当前有效信息展示。

## 发现与优先级
P1：空间底座尚无持久化，不能用SVG候选节点代替真实Place；Phase1主缺口。
P1：db/001_core.sql:12-14只有运行角色授权注释，没有可执行GRANT或生产验证；版本/审计不可变目前依赖部署者落实，不可宣称数据库已强制。
P1：db/001_core.sql:6 CHECK使用JSON键文本相等；缺失键产生NULL可通过CHECK。payload.id/status/version没有完整约束；content_versions/audit_logs未用复合外键保证content_id/park_id一致。正常API会填字段，但直接SQL或未来新入口可能破坏一致性。新空间表应先加复合唯一键和同园区外键，不机械复制JSON全量存储。
P1：tests/database.test.ts:2直接调用saveWithClient，无实际Pool并发连接；DELETE+ROLLBACK只验证SQL回滚，不证明save()发生中途错误会原子回滚，也不证明真实PostgreSQL行锁。需故障注入及真实PG双连接竞争测试。
P1：auth.ts:5一小时JWT，无会话主动撤销；写请求重新查membership可撤销业务权限，但无法等同会话撤销。缺真实OIDC E2E、共享限流、运行DB角色及备份恢复测试；生产门槛未满足。
P2：memberships主键(principal,park_id)意味着单园区单部门/角色；不满足未来多组织身份，Phase1保留现状且不扩权。
P2：notices查询所有published后内存过滤，没有分页。api/contents读最多100条也无游标；Phase1新增接口应做有界游标。
P2：core/workflow.ts是较弱的底层状态函数；真正入口为changeRecord。新模块禁止直接复用底层transition作为授权入口。
P2：API将配置错误/匿名/权限合并403，保存多数错误合并400。需分类状态码和无秘密关联日志，但不属于已确认越权。

## Phase1决策
不重建项目、不重命名parks表；Campus作为领域名称，经适配器映射现有park_id。扩展parks可空description/boundary、timezone默认Asia/Shanghai、status；新增places、panoramas及其版本/审核/审计结构。Place使用真实稳定ID，x/y可空、成对出现、范围0..1；坐标参考图版本须明确，不能把概念插画像素归一化后声称核实。building_status与内容verification/publication独立。
Panorama保留原external_id/title/url/source；place_id允许null，不把22场景批量当成22真实建筑。支持同园区复合外键；若一个全景关联多个地点，用显式关联表扩展，不按名字猜测。
后端先新增独立空间服务及 /api/places、/api/panoramas、/api/admin/places（拟定，尚未实现），复用可信身份与成员范围；公开接口只返回批准公开字段，不泄漏原文/内部审计。编辑需expectedVersion，验证/发布需要独立角色，保留修改前后版本。
再新增 /admin/places 和地点详情页，最后首页经适配层按place_id查询。未绑定地点的原全景目录持续可用；不能在数据库未配置时悄悄伪造成功保存。

## 分批实施与验收
1. 保护：源数据备份、SHA256清单、22个external_id及链接对比；提交迁移前执行，当前审计未宣称已新建备份。
2. Schema与幂等导入：追加002迁移，不改已应用001；事务导入22全景，重复执行无重复；不写未经核实Place。
3. 服务端维护：未登录拒绝、跨园区拒绝、同园区跨部门拒绝、平台管理员拒绝业务写入；版本冲突409、审计故障事务回滚。
4. UI联动：从真实地点查看全景；现有22目录零丢失；未知位置不放地图假点；有绑定且合格的artwork anchor才能定位。
5. 实证：获得至少一个可靠地点来源、授权维护者与独立核验者、PG/OIDC测试配置后，记录真实维护—审核—公开查看—全景入口闭环。无上述资料时只报告技术测试，不宣布真实闭环达标。
回滚：保持原JSON和原目录回退路径；功能开关回退读取，不删除已写入业务历史；迁移回滚先备份和验证，不能无条件DROP。

## 新PRD范围解释
Phase1按第10节仅空间底座；第11节“第一阶段完成定义”包含活动闭环，实际上需要Phase1+Phase2。应标记为首个业务里程碑，不将Phase1空间工作误报为活动已完成。活动独立OfficialEvent服务/状态机，不直接把通知status改名；在下一阶段复用成员授权、事务和审计模式，地点关联必须同园区。
社区、天气、DeepSeek均不纳入本次审计后的Phase1实现。旧HTML交付副本不会自动更新为新应用。
