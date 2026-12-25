# v3.1 HTML Prototype Module Interface Contract

All files live in `d:\AGY\Bai-game\tools\v3_proto\` and bundle into `d:\AGY\Bai-game\灵玉开山_v3流水线试玩版.html`.

## Key v3.1 Changes (All 12 Playtest Findings)
1. **Softer Red-Eye Vignette** + clear trigger tooltip (bank default OR 3 consecutive cut losses `< 0.72 * buyPrice`, 90s cooldown).
2. **Sticky Tech Branch Tabs** (`position: sticky; top: 0`) so branch selection stays visible while scrolling.
3. **Rich Upward-Compatible Orders**: Match `item.tier >= order.minStoneTier` (NOT strict `===`!). Multiple order archetypes (`bulk_fast`, `master_rare`, `heavy_kg`, `general_restock`) so 3 order slots stay diverse and never lock onto T3 when player unlocked T4.
4. **Early Auto-Sell Tech (`tech_auto_sell`)**: Unlocked early in Act 1 (T2 tier, low cost e.g. ¥450 + 15 `mat_chips`). Adds toggleable auto-sell for unlocked showcase products (with option `keepForOrders: true` so items matching active orders are auto-protected!) and optional raw-tray auto-sell for low ranks.
5. **Per-Slot Polish Mode + Realistic Multi-Product Mass Conservation**:
   - Each of the 3 processing slots (`polishSlotModes: ["master", "master", "master"]`) independently switches `"fast"` vs `"master"`.
   - `autoRules` supports separate rank thresholds: `minRankFastPolish` (e.g. R2) and `minRankMasterPolish` (e.g. R3+).
   - **Lowered Polish Multipliers**: Tier 1 `×1.18` (粗磨), Tier 2 `×1.32` (精抛), Tier 3 `×1.52` (精雕), Tier 4 `×1.80` for alien / `×1.68` for normal (真空精炼).
   - **Wider Raw Jade Weight Range (EV-preserving)**: Raw drops span wider kg (e.g. `0.55 ~ 2.25 kg`) with `unitValue` rescaled so stone Raw EV stays identical to `v3_stones_balance_table.md`!
   - **Multi-Product Mass & Value Conservation**: When raw item `(W_raw, V_raw)` finishes processing at multiplier `M_total`:
     - Product count `k` scales with `W_raw` & mode: in `"master"` mode: `<0.90kg -> 1`, `0.90~1.45 -> 2`, `1.45~1.95 -> 3`, `>=1.95 -> 4`; in `"fast"` mode: `<1.35kg -> 1`, `>=1.35 -> 2`.
     - Total product mass `W_total = W_raw * rand(0.58, 0.74)` (strictly `< 0.75 * W_raw`!).
     - Split weights proportionally via normalized random ratios `r_0..r_{k-1}` (`sum = 1`).
     - **EXACT Value Conservation**: `val_i = round2(V_raw * M_total * r_i)`, with final piece residual `val_{k-1} = round2(V_raw * M_total - sum(val_0..k-2))` so `sum(val_i) === round2(V_raw * M_total)` with ZERO drift!
     - `state.showcase` keeps every individual piece `{ uid, stoneId, tier, dropId, name, productName, rarityRank, kg, value, polishTier, isCrit, sprite, color, locked }` accurately! UI groups showcase visually by `(tier, dropId, polishTier, isCrit)` showing exact summed weight & exact summed value (expandable to see individual piece weights/prices) so there is NEVER any price bug across weights.
6. **Playtest Analytics Export (`exportAnalyticsReport()`)**:
   - Tracks `activePlayTimeSec` (pauses incrementing after 20s without user interaction AND without active manual/stone progression, or tracks `idleSkippedSec`), records `devJumpEvents: [{ tMin, activeMin, stage }]`, `milestoneEvents: [{ tMin, activeMin, label }]`, and `history: [{ tMin, activeMin, worth }]`.
   - `V3_ENGINE.exportAnalyticsReport()` returns a concise JSON/text summary ready to copy from the Red-Line Chart modal.
7. **Raw Tray Capacity = Showcase Capacity**: `12 -> 18 -> 24 -> 36` (and +10 from `ms_2` -> up to 46).
8. **Clear Tooltips on All Smart-Filter Controls**.
9. **Material Down-Conversion (`convertMaterialDown(fromMatId, count)`)**:
   - Convert `1` higher-tier material into `5` of the immediately lower tier (`T2->T1`, `T3->T2`, ..., `T13->T12`). Available directly in the material bar / shop panel!
   - Also reduce T4 material crowding across techs so cash & materials bottleneck together.
10. **Bug Fixes & X-Ray Per-Rarity Routing**:
    - Fix milestone/tech material cost display field: ALWAYS standardize on **`cost`** (and engine `getMilestoneCosts` returns `{ cash, mats: [{ matId, cost, count }] }` with BOTH `cost` and `count` set identically!).
    - Fix X-Ray `semiOffer`: NEVER use flat `price * semiGreenRatio`! Instead compute dynamically from revealed true `baseValue`:
      - If `rarityRank <= 1` (`"junk"`): `price * (semiGrayRatio + haggle)`
      - If `rarityRank >= 2` (`"jade"`): `truth.baseValue * (0.86 + haggle)` (capped/realistic so R2 < R3 < R4 < R5 clearly!)
      - If `gem_alert`: `Math.max(truth.baseValue * 1.15, price * 1.5)` (discourages accidentally selling a gem, plus warning!).
    - X-Ray Per-Rarity Rules in `state.autoRules.xrayActions`: `{ 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" }` where each value is `"sell"` | `"cut"` | `"manual"`! (Suspected Six Gems ALWAYS halt & alert player!)
11. **REMOVE Market Fluctuation System Completely**:
    - Remove market rotation timer, top bar market ticker, and market UI panel. `getShowcaseLiveValue(item)` applies `item.value * sellPremiumMult * ms1Mult` cleanly (no random surge/slump). Rename sidebar tab 3 from `悬赏行情` to `悬赏展柜`.
12. **Complete Era 2 Cosmic Stones T9 ~ T13 & All 6 Primordial Gems**:
    - `stone_t9` 碎星暗物质岩 (¥8亿) -> `gem_time` 刹那·流光玉 (时间/加速)
    - `stone_t10` 折跃空间晶矿 (¥80亿, `lic_t10`) -> `gem_power` 碎星·破界玉 (力量/切割)
    - `stone_t11` 时光琥珀星核 (¥800亿, `lic_t11`) -> `gem_reality` 造化·点金玉 (现实/改写)
    - `stone_t12` 混沌现实母石 (¥8,000亿, `lic_t12`) -> `gem_mind` 通灵·鉴心玉 (心灵/商贸)
    - `stone_t13` 虚空灵魂奇点 (¥8万亿, `lic_t13`) -> `gem_soul` 归元·鸿蒙玉 (灵魂/归一)
    - Corresponding Era 2 materials `mat_voidshard` (T9), `mat_warpcrystal` (T10), `mat_chronoamber` (T11), `mat_chaoscore` (T12), `mat_soulessence` (T13) (reusing existing cosmic sprites with distinct CSS hue filters/colors!).
    - Cosmic techs for every gem (strictly hidden behind spoiler fog until Era 2 / respective gem owned!):
      - `lic_t10`..`lic_t13` (Era 2 stone licenses, progressive cash + previous cosmic material, and `lic_t10` requires `gem_time`, `lic_t11` requires `gem_power`, `lic_t12` requires `gem_reality`, `lic_t13` requires `gem_mind`!)
      - `tech_auto_xray`, `tech_xray_speed`, `tech_earth_hq_boost` (gem_space)
      - `tech_time_accel` (gem_time)
      - `tech_cosmic_cutter` (gem_power: massive DPS & +25%/lv multi-cut)
      - `tech_reality_luck` (gem_reality: +50%/lv gem discovery rate & chance to transmute R1 junk into R3 jade!)
      - `tech_mind_empire` (gem_mind: Earth HQ x3/lv & instant order bonus)
    - Era 2 Milestones: `ms_4` (地球总部跨星系上市), `ms_5` (量子全息透视阵列), `ms_6` (星域采集舰队枢纽, req 3 gems), `ms_7` (太初六合星盘·满槽共鸣, req all 6 gems -> unlocks Era 3 Multiverse teaser celebration!).
    - **Strict Spoiler Fog**: In Era 1, NOTHING from Era 2 (T9..T13, cosmic mats, cosmic techs, Era 2 milestones, Six-Gem Star Disk) is EVER rendered!

---

## Standardized API Additions (`V3_ENGINE`)
All previous `v3` APIs remain backward-compatible (except removed market UI), PLUS:
- `setPolishSlotMode(slotIdx, mode)` (`"fast"` | `"master"`) & `state.polishSlotModes` (array of 3 modes)
- `setAutoRule(key, value)` supports:
  - `enabled` (bool), `windowTargetCount` (1..4), `minSemiRatioToCut` (0.6..1.05)
  - `minRankFastPolish` (1..5, or 0=off), `minRankMasterPolish` (1..6, 6=off)
  - `autoSellRawBelowRank` (1..5)
  - `autoSellShowcase` (bool, requires `tech_auto_sell >= 1`), `autoSellKeepForOrders` (bool)
  - `autoXrayEnabled` (bool), `xrayActions` (`{ 1..5: "sell"|"cut"|"manual" }`)
- `setXrayRarityAction(rank, action)` (`rank`: 1..5, `action`: `"sell"|"cut"|"manual"`)
- `convertMaterialDown(fromMatId, times)` -> returns converted count (1 higher mat -> 5 lower mat)
- `sellShowcaseGroup(groupKey)` & `toggleLockShowcaseGroup(groupKey)` (operates on exact matching items in `state.showcase` by `${tier}|${dropId}|${polishTier}|${isCrit?1:0}`, summing exact item values!)
- `notifyUserInteraction()` (called by UI on pointer/click so active-play tracker distinguishes active play vs AFK idle > 20s)
- `exportAnalyticsReport()` -> returns formatted diagnostic report string (JSON + human summary of active play minutes, bottlenecks, milestones, dev jumps)
- `devJumpToStage(stage)`: supports `"b1"`, `"b2"`, `"b3"`, `"end1"`, AND `"era2"` (jumps straight to Era 2 T9 with `gem_space` & funds to test X-Ray + T10~T13!).
