# 《灵玉开山》— 赌石主题增量游戏 (Unity 资材与核心架构包)

一套专为 **Unity** 打造的轻量化“赌石外壳 + 现代增量内核”项目资产与数据驱动架构包，美术风格采用 **新国风暗金微发光**，交互采用 **鼠标划线切割 → 后期解锁灵能激光自动切石阵**。

## 目录结构

- `docs/GDD.md` — 完整游戏设计文档（核心循环、原石/玉石/五行元素、技能树、转生系统、数值难度曲线与美术规范）
- `preview/index.html` — **独立免安装浏览器预览器**（直接双击打开即可体验：划线切石手感、全套 37 份美术资材巡检、可拖拽技能树星盘、转生星盘与难度曲线表）
- `UnityProject/Assets/` — 可直接拖入任意 Unity 2D (URP / Built-in) 项目的完整资源与脚本目录：
  - `Editor/ArtSpriteImportPostprocessor.cs` — 导入时自动将 `Resources/Art/` 下全部 PNG 配置为高清 `Sprite (2D and UI)`
  - `Resources/Art/` — 34 张 512×512 无白边透明 PNG 精灵 + 3 张 1920×1080 主面板/背景图 + `asset_manifest.json`
  - `Resources/Configs/` — 6 份纯 JSON 数据驱动配置表（`balance`, `stones`, `jades`, `elements`, `skill_tree`, `prestige`）
  - `Scripts/` — 完整模块化 C# 脚本：
    - `Core/`：`BigNumberFormatter`, `ConfigModels`, `GameState`（含 Base64 存档导出/导入）, `GameManager`
    - `Systems/`：`ProgressionCalculator`, `LootResolver`, `SkillTreeManager`, `PrestigeManager`
    - `Gameplay/`：`StoneSlotView`, `SwipeCutController`, `LaserAutoCutter`
    - `UI/`：`SkillTreeView`（读取 JSON 坐标自动生成技能树与转生星盘节点与连线）
    - `Debug/`：`DevCheatPanel`（运行期按 `F1` 呼出甲方验收/调参面板）

## 快速上手（Unity 导入指南）

1. 在 Unity 中新建 2D 项目，将 `UnityProject/Assets/` 全部文件复制到你的 Unity `Assets/` 目录中。
2. 等待 Unity 编译完成后，`ArtSpriteImportPostprocessor` 会自动把 `Resources/Art/` 中的 37 张图片设为 Sprite。
3. 场景搭建：
   - 放一个空物体挂载 `GameManager`、`SwipeCutController`、`LaserAutoCutter`、`DevCheatPanel`。
   - 制作 1 个原石槽位 Prefab（含 `CircleCollider2D`、`StoneSlotView`、底座与原石 `SpriteRenderer`），在场景摆 9 个并拖入 `GameManager.workbenchSlots`。
   - 技能树栏与转生栏分别挂载 `SkillTreeView`（转生栏勾选 `isPrestigeMode`），绑定节点按钮 Prefab 与连线容器，运行即可自动生成整张星图！
4. **后续按对方要求修改内容时**：
   - 改数值、价格、硬度、掉率 → 直接改 `Resources/Configs/*.json`，无需动 C# 代码。
   - 增删技能树或转生节点、调整树形布局 → 直接改 `skill_tree.json` / `prestige.json` 的坐标与 `prerequisites`。
