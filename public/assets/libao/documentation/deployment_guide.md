# LIBAO 黎宝 | Web 端与微信小程序前端地图部署规范 (`deployment_guide.md`)

本资产包采用 **“底图—建筑—未来层—标注—数据”完全解耦** 架构，所有建筑均通过稳定唯一 `building_id` 关联图像与元数据，无需从文件名推断建筑身份，可直接接入 Web（React / Vue / Canvas / Leaflet CRS.Simple）与微信小程序（`<movable-area>` + `<canvas>` / 绝对定位分层视图）。

---

## 一、推荐图层叠加顺序（Z-Index 规范）

| 层级 | 资源文件 / 数据源 | 渲染方式 | 是否可交互/开关 |
|---|---|---|---|
| `z=1` | `map/map_base.png`（或 `layer_terrain_water.png` + `layer_roads.png`） | 静态底图（WebP 压缩至 ~400KB，小程序分片/CDN 加速） | 随画布统一缩放拖动 |
| `z=2` | `data/buildings.json`（`zone !== 'future_projects'`）动态加载 `buildings/*/*.png` | 按 `position.y` 从小到大排序渲染独立 PNG 节点 | ✅ 支持点击高亮、Hover 弹跳、筛选聚焦 |
| `z=3` | `map/map_layers/layer_future_projects.png` 或动态加载 `future_projects.json` | 未来建设虚线/半透明叠加层 | ✅ 支持右上角按钮一键显示/隐藏 |
| `z=4` | 前端动态渲染建筑文字标签（取代静态 `layer_labels.png`） | 根据当前缩放倍率 `scale` 自适应显隐次级标签，避免小屏拥挤 | ✅ 点击直达弹窗 |
| `z=5` | 紧凑图例、搜索栏、功能带筛选胶囊、DeepSeek AI 入口 | 固定悬浮于视口（不随地图缩放） | ✅ 常驻交互 UI |

> **快速上线方案**：首版 MVP 若无需单体动画，可直接加载 `map/map_without_labels.png` 作为背景，仅在其上依据 `data/buildings.json` 的归一化 `(x, y)` 渲染透明点击热区 + 动态文字标签，30 分钟即可完成上线；后续再升级为单体建筑独立精灵渲染。

---

## 二、归一化坐标到像素坐标换算

画布基准尺寸 `MAP_W = 3200`，`MAP_H = 2400`（宽高比 `4:3`）。任意容器尺寸 `(viewW, viewH)` 下：

```ts
// Web / 小程序通用坐标换算
export function normToPixel(
  pos: { x: number | null; y: number | null },
  canvasWidth: number,
  canvasHeight: number
) {
  if (pos.x === null || pos.y === null) return null; // 未定位未来项目不落位！
  return {
    left: pos.x * canvasWidth,
    top: pos.y * canvasHeight,
  };
}
```

---

## 三、核心功能对接指引

### 1. 缩放与拖动
- **Web 端**：推荐使用 `Leaflet`（设置 `crs: L.CRS.Simple` 与 `L.imageOverlay('map_base.png', [[0,0],[2400,3200]])`）或 `panzoom` / `Konva.js`，支持双指捏合、滚轮缩放（建议范围 `0.5x ~ 3.0x`）及惯性阻尼。
- **微信小程序端**：使用原生 `<movable-area>` + `<movable-view scale scale-min="0.6" scale-max="3.0" out-of-bounds>` 包裹 `map_base.png` 与相对定位的建筑点击层，流畅度最佳且包体积零负担（图片资产统一托管至 CDN / 对象存储，切勿直接打入小程序主包）。

### 2. 建筑点击、搜索与区域筛选
- **搜索索引**：直接索引 `data/buildings.json` 的 `name`、`name_en`、`building_id`、`zone`、`architecture_summary`。
- **三大功能带筛选**：读取 `data/zones.json` 的 `building_ids`，选中某功能带时将其余建筑透明度降至 `0.35` 并自动平滑居中缩放到该带中心。
- **核心默认聚焦**：首屏打开可默认平滑聚焦至 `COLLEGE_BUPT`（`(0.21165, 0.77302)`）或全园区鸟瞰视角，突出黎宝核心服务对象。

### 3. 720 云全景无缝跳转
- 点击建筑信息弹窗中的 **“360° VR 全景漫游”** 按钮时，通过 `building.panorama_id`（或 `panorama_ids` 数组，如 `LIBRARY` 含外观/大门/室内 3 个场景）查询 `data/panoramas.json`：
  - **Web 端**：使用 `<iframe src="https://www.720yun.com/vr/5dejtgefzu6">` 或新标签打开 `entry_url`，并在 UI 提示对应场景名（如“进入后可在底部场景栏点击：北京邮电大学”）。
  - **微信小程序端**：使用 `<web-view src="https://www.720yun.com/vr/5dejtgefzu6">`（需提前在微信公众平台配置 `www.720yun.com` 业务域名；若暂无法配置业务域名，可提供复制链接或跳转官方 VR 小程序/H5 卡片）。
  - 保留 `resource_id_720static` 字段，若后续试验区管理局开放单场景深链参数，可直接无缝拼接，零数据结构改动。

### 4. 未来建设图层显隐控制
- 读取 `data/future_projects.json`：
  - `position.x !== null` 的项目（当前为 `INNOVATION_CENTER` 黎安国际科创港）在开启“未来规划图层”开关时叠加渲染于地图坐标上。
  - `position.x === null` 的项目（民大教学实践中心、涉外法务中心一期/二期）仅在“未来规划抽屉列表”中展示详细信息与概念预览图，明确标注“精确地块待官方公布”。

### 5. DeepSeek AI 校园助手空间上下文注入
可直接将 `data/buildings.json`、`data/spatial_relations.json` 与 `data/zones.json` 精简序列化为系统知识库（RAG / System Context），使 DeepSeek AI 准确回答：
- “从北邮玛丽女王学院专享楼去图书馆或一号食堂怎么走、大约多远？”（直接读取 `spatial_relations.json` 真实方位、距离与连接大道）
- “学生生活一区有几栋楼、附近有什么设施？”（读取已核实的 10 栋宿舍 + 1 栋食堂与毗邻会堂/教学楼关系）
- “二期和涉外法务中心二期规划多大？”（如实回答已核实规模并说明未公开地块位置，杜绝 AI 幻觉编造坐标）。
