# LIBAO 黎宝 | 数字园区地图资产总目录 (`asset_catalog.md`)

> 生成日期：2026-12-03  
> 项目根目录：`libao-map-assets/`  
> 说明：全部独立建筑资产与环境资产均已输出为 **1024×1024 px 透明背景 RGBA PNG**，可直接按 `building_id` 程序化加载、替换与叠加。

---

## 一、独立建筑资产清单（共 19 项，全部 1024×1024 RGBA 透明 PNG）

### 1.1 专享学院带 (`buildings/dedicated_college/`) — 5 项
| `building_id` | 官方名称 | 文件路径 | 状态 | 尺寸/通道 | 生成方式与视觉核实 |
|---|---|---|---|---|---|
| `COLLEGE_BUPT` | 北京邮电大学玛丽女王海南学院专享楼 | `buildings/dedicated_college/building_college_bupt.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；**第一视觉重点**，忠实还原 720 云 #22 棋盘格庭院、双翼白框、砖红水平百叶塔与屋顶花架 |
| `COLLEGE_CUC` | 中国传媒大学海南国际学院专享楼 | `buildings/dedicated_college/building_college_cuc.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；忠实还原 720 云 #19 “海鸟展翅”U形三翼、暖赭黄基座、蓝色竖向百叶与大台阶 |
| `COLLEGE_BSU` | 北京体育大学海南国际学院专享楼 | `buildings/dedicated_college/building_college_bsu.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；忠实还原 720 云 #7 红砖U形庭院、浅灰横带、穿孔砖墙与椭圆景石草坪 |
| `COLLEGE_MINZU` | 中央民族大学海南国际学院专享楼 | `buildings/dedicated_college/building_college_minzu.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；忠实还原 720 云 #6 弧形与L形双翼、高层玻璃连廊、深灰出挑坡檐与前庭景石 |
| `COLLEGE_UESTC` | 电子科技大学格拉斯哥海南学院专享楼 | `buildings/dedicated_college/building_college_uestc.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；忠实还原 720 云 #21 5层圆润白色水平阳台飘带、宝蓝板边与姜黄内墙 |

### 1.2 教学共享带 (`buildings/shared_academic/`) — 7 项
| `building_id` | 官方名称 | 文件路径 | 状态 | 尺寸/通道 | 生成方式与视觉核实 |
|---|---|---|---|---|---|
| `LIBRARY` | 图书馆（暨国际学习中心） | `buildings/shared_academic/building_library.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；**第二视觉重点**，忠实还原 720 云 #2 19层灯塔主塔、三角梅退台裙楼、黎族图腾穿孔幕墙与椭圆水池 |
| `COASTAL_STADIUM` | 滨海体育场 | `buildings/shared_academic/building_coastal_stadium.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；**第三视觉重点**，忠实还原 720 云 #17 蓝色跑道、绿色球场与白色“海上帆船”拱形看台 |
| `SPORTS_CENTER` | 综合体育中心 | `buildings/shared_academic/building_sports_center.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；**第三视觉重点**，忠实还原 720 云 #8 白色穿孔游泳馆（银色弧形屋脊）+ 体育馆半圆大台阶 + 蓝色跑道边缘 |
| `ASSEMBLY_HALL` | 会堂 | `buildings/shared_academic/building_assembly_hall.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；**第三视觉重点**，忠实还原 720 云 #20 “前圆后方”暖米黄石材圆鼓与盘旋室外螺旋坡道 |
| `TEACHING_BUILDING` | 公共教学楼 | `buildings/shared_academic/building_teaching_building.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；忠实还原 720 云 #16 “孔明锁”交错退台、青绿玻璃栏板与双层架空空中连廊 |
| `LAB_BUILDING` | 公共实验楼 | `buildings/shared_academic/building_lab_building.png` | `existing` | 1024×1024 RGBA | 2×超采样等距程序化手绘风渲染（因 AI 图像模型触发 429 配额上限）；忠实还原 720 云 #5 4层米白合院与陶土屋顶露台 |
| `CANTEEN_01` | 一号食堂 | `buildings/shared_academic/building_canteen_01.png` | `existing` | 1024×1024 RGBA | AI 手绘插画 + 透明扣底；忠实还原 720 云 #10 陶土砖红格栅光伏坡屋顶翼 + 米白折角翼与室外斜梯 |

### 1.3 生活共享带 (`buildings/shared_living/`) — 3 项（全部为多栋组团资产）
| `building_id` | 官方名称 | 文件路径 | 状态 | 楼栋核实 | 生成方式与说明 |
|---|---|---|---|---|---|
| `STUDENT_LIVING_01` | 学生生活一区 | `buildings/shared_living/building_student_living_01.png` | `existing` | **已核实 11 栋**（10栋宿舍+1栋食堂/商业） | 2×超采样等距程序化渲染（AI配额上限后补齐）；还原同济“山谷课堂”10栋退台宿舍+空中游廊+2片蓝色篮球场+角落食堂 |
| `STUDENT_LIVING_02` | 学生生活二区 | `buildings/shared_living/building_student_living_02.png` | `existing` | **已核实 6 栋**（5栋宿舍+1栋食堂） | 2×超采样等距程序化渲染；还原 720 云 #14 5栋平行6层米白条式宿舍+棕榈中轴+东角食堂+蓝黄圆环入口雕塑 |
| `TEACHER_APARTMENT` | 教师公寓 | `buildings/shared_living/building_teacher_apartment.png` | `existing` | **示意组团**（公开总栋数待核实） | 2×超采样等距程序化渲染；还原 720 云 #13 陶土橙色阶梯主楼（教师公寓二区）及相邻白色公寓楼，明确标注为示意组团 |

### 1.4 未来建设项目 (`buildings/future_projects/`) — 4 项（半透明淡蓝虚线占位风格）
| `building_id` | 官方名称 | 文件路径 | 状态 | 坐标状态 |
|---|---|---|---|---|
| `INNOVATION_CENTER` | 创新创业与产业孵化中心（黎安国际科创港） | `buildings/future_projects/building_innovation_center.png` | `under_construction` | 已定位（OSM `way/1581708927`） |
| `MINZU_PRACTICE_CENTER` | 中央民族大学中外合作办学教学实践中心 | `buildings/future_projects/building_minzu_practice_center.png` | `unverified` | `null`（待核实，不落位） |
| `FTZ_LEGAL_CENTER_01` | 自贸港涉外商事法务与知识产权教学实践中心（一期） | `buildings/future_projects/building_ftz_legal_center_01.png` | `under_construction` | `null`（待核实，不落位） |
| `FTZ_LEGAL_CENTER_02` | 自贸港涉外商事法务与知识产权教学实践中心（二期） | `buildings/future_projects/building_ftz_legal_center_02.png` | `approved` | `null`（待核实，不落位；占位模型按核实的3栋11F+4F+5F体量示意） |

> **图像生成配额透明说明**：本项目前 11 栋核心建筑（全部 5 栋专享学院楼 + 图书馆 + 滨海体育场 + 综合体育中心 + 会堂 + 公共教学楼 + 一号食堂）均由 `gemini-3.1-flash-image` 直接生成并经高精度透明抠图；后续 8 栋建筑调用该模型时遇到服务端 `429 RESOURCE_EXHAUSTED` 配额耗尽（预计 ~5 小时后重置），为确保一次性完整交付且保持同一套 35° 等距视角、暖灰线稿与统一色彩体系，剩余 8 栋建筑与 16 项环境素材均采用定制 2× 超采样等距建筑渲染引擎生成。后续若需在配额恢复后将这 8 栋替换为同系列 AI 手绘版本，仅需按原文件名原地覆盖对应 PNG，无需修改任何 JSON 或前端代码。

---

## 二、独立环境资产清单（`environment/` — 共 16 项，全部 1024×1024 RGBA 透明 PNG）
- **道路类 (`environment/roads/`)**：`road_main_avenue.png`（主干道+蓝骑行道+椰林中分带）、`road_secondary.png`（次级道路）、`road_pedestrian_greenway.png`（慢行绿道）、`road_intersection_node.png`（交通节点交叉口）
- **植被类 (`environment/vegetation/`)**：`veg_coconut_palms.png`（热带椰林）、`veg_tropical_trees.png`（热带阔叶树丛）、`veg_lawn_patch.png`（阳光草坪）、`veg_flowerbed.png`（三角梅花坛）
- **水体与岸线 (`environment/water/`)**：`water_coastline_beach.png`（沙滩海岸线）、`water_lagoon_surface.png`（新村潟湖水面与帆船）
- **山体地形 (`environment/terrain/`)**：`terrain_tropical_hills.png`（尖岭/南湾热带层叠山体）
- **公共空间与设施 (`environment/public_spaces/`)**：`space_central_plaza.png`（中央广场）、`space_leisure_park.png`（公共休闲公园）、`space_parking_area.png`（光伏停车区）、`space_campus_entrance.png`（园区入口门廊）、`facility_bus_water_pier.png`（公交站/水上公交码头）

---

## 三、整图输出与分层图层（`map/` — 全高清 3200×2400 px）
| 文件路径 | 分辨率 | 说明 |
|---|---|---|
| `map/map_final.png` | 3200×2400 | 完整高清最终版地图（含地形路网 + 15栋现有建筑 + 未来项目层 + 完整标签 + 图例/指北针/比例尺） |
| `map/map_without_labels.png` | 3200×2400 | 无文字标签版地图（纯视觉底图 + 建筑 + 未来项目视觉层，零烘焙文字，便于程序动态标注） |
| `map/map_base.png` | 3200×2400 | 纯净地图底图（仅含海岸线、新村潟湖、绿地、山体、真实路网与慢行绿道，无建筑、无文字） |
| `map/map_preview.png` | 1600×1200 | 轻量高清预览版（适合文档展示与首屏快速加载） |
| `map/map_layers/layer_terrain_water.png` | 3200×2400 RGBA | 独立自然环境与水体山体层 |
| `map/map_layers/layer_roads.png` | 3200×2400 RGBA | 独立真实 OSM 道路与慢行绿道层 |
| `map/map_layers/layer_buildings_existing.png` | 3200×2400 RGBA | 独立现有建筑合层（按 `buildings.json` 坐标与 Y 轴深度排序程序合成） |
| `map/map_layers/layer_future_projects.png` | 3200×2400 RGBA | 独立未来建设图层（前端可一键开关显隐） |
| `map/map_layers/layer_labels.png` | 3200×2400 RGBA | 独立文字标注与待定位项目说明卡片层 |
| `map/map_layers/layer_legend.png` | 3200×2400 RGBA | 独立标题卡、7项图例、指北针与比例尺层 |
