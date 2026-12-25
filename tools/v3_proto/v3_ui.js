/* ==========================================================================
   《灵玉开山》v3 — Hard-Pixel UI, FX Canvas & Web Audio SFX Controller
   Exposes window.V3_UI and boots automatically on DOMContentLoaded.
   ========================================================================== */

(function () {
  "use strict";

  // Reveal order for the 10-cell (5x2) stone crust grid so peeling looks organic
  const CRUST_REVEAL_ORDER = [4, 5, 2, 7, 1, 8, 3, 6, 0, 9];

  const RARITY_COLORS = [
    "#94a3b8", // 0 empty/waste
    "#cbd5e1", // 1 common
    "#34d399", // 2 fine jade
    "#38bdf8", // 3 rare
    "#c084fc", // 4 epic
    "#fbbf24", // 5 imperial/legendary
    "#f43f5e", // 6 primordial/starcore
  ];

  const RARITY_NAMES = ["废渣", "普通", "良玉", "珍品", "极品", "传世", "神品"];

  const TECH_BRANCHES = [
    { id: "windowing", label: "开窗" },
    { id: "cutting", label: "线切" },
    { id: "processing", label: "加工" },
    { id: "market", label: "玉行" },
    { id: "cosmic", label: "太初圣玉", cosmic: true },
  ];

  // Visual Connected Blueprint Tech Tree Topology (Scheme B · 100% Pixel-Icon Nodes)
  const TECH_TREE_LANES_EARTH = [
    { y: 74, label: "开窗与自动化", color: "#38bdf8" },
    { y: 198, label: "机台与精雕", color: "#fb923c" },
    { y: 326, label: "★ 矿证主干", color: "#fbbf24" },
    { y: 454, label: "玉行与金融", color: "#34d399" },
  ];

  // 27 Era-1 Tech Nodes across 7 columns (x: 108..1068, step 160) x 4 lanes
  const EARTH_TREE_NODES = [
    // Row 0 (y=74): Windowing & Automation
    { id: "tech_probe_power",   x: 108, y: 74,  short: "强光探窗", icon: "Art/v3/xray_scanner",      tag: "开窗" },
    { id: "tech_auto_buy",      x: 268, y: 74,  short: "自动进货", icon: "Art/Stones/stone_t1_dmg0", tag: "T1自动", core: true },
    { id: "tech_saw_dps",       x: 428, y: 74,  short: "锯丝提速", icon: "Art/v3/cutter_5",          tag: "切力" },
    { id: "tech_expand_cut",    x: 588, y: 74,  short: "线切扩建", icon: "Art/v3/cutter_2",          tag: "工位" },
    { id: "tech_expand_window", x: 748, y: 74,  short: "开窗扩建", icon: "Art/v3/station_pedestal",  tag: "工位" },
    { id: "tech_semi_haggle",   x: 908, y: 74,  short: "半明议价", icon: "Art/UI/icon_cash",         tag: "博弈" },
    { id: "tech_weight_bias",   x: 1068, y: 74, short: "克重偏向", icon: "Art/Jades/drop_imperial",  tag: "出肉" },

    // Row 1 (y=198): Core Machines & Direct License Branching
    { id: "tech_smart_filter",  x: 108, y: 198, short: "智能分选", icon: "Art/v3/xray_scanner",      tag: "T2自动", core: true },
    { id: "tech_auto_coolant",  x: 268, y: 198, short: "自动水冷", icon: "Art/v3/cutter_4",          tag: "T3自动" },
    { id: "tech_polish_tier",   x: 428, y: 198, short: "加工升阶", icon: "Art/v3/prod_tier3_carve",  tag: "核心", core: true },
    { id: "tech_cutter_tier",   x: 588, y: 198, short: "切石代际", icon: "Art/v3/cutter_3",          tag: "核心", core: true },
    { id: "tech_polish_speed",  x: 748, y: 198, short: "打磨提速", icon: "Art/v3/prod_tier2_bangle", tag: "加工" },
    { id: "tech_master_craft",  x: 908, y: 198, short: "大师雕工", icon: "Art/v3/prod_tier4_relic",  tag: "暴击" },
    { id: "tech_expand_polish", x: 1068, y: 198, short: "加工扩建", icon: "Art/v3/prod_tier1_buckle", tag: "工位" },

    // Row 2 (y=326): ★ Golden Mineral License Backbone (T2 -> T8)
    { id: "lic_t2", x: 108,  y: 326, short: "T2 河床证", icon: "Art/Stones/stone_t2_dmg0", tag: "T2", backbone: true },
    { id: "lic_t3", x: 268,  y: 326, short: "T3 山麓证", icon: "Art/Stones/stone_t3_dmg0", tag: "T3", backbone: true },
    { id: "lic_t4", x: 428,  y: 326, short: "T4 老坑证", icon: "Art/Stones/stone_t4_dmg0", tag: "T4", backbone: true },
    { id: "lic_t5", x: 588,  y: 326, short: "T5 公盘证", icon: "Art/Stones/stone_t5_dmg0", tag: "D级", backbone: true },
    { id: "lic_t6", x: 748,  y: 326, short: "T6 熔岩证", icon: "Art/Stones/stone_t6_dmg0", tag: "T6", backbone: true },
    { id: "lic_t7", x: 908,  y: 326, short: "T7 陨石证", icon: "Art/Stones/stone_t7_dmg0", tag: "A级", backbone: true },
    { id: "lic_t8", x: 1068, y: 326, short: "T8 深空证", icon: "Art/Stones/stone_t8_dmg0", tag: "T8", backbone: true },

    // Row 3 (y=454): Jade House Economy & Market Automation
    { id: "tech_auto_sell",      x: 108, y: 454, short: "自动售卖", icon: "Art/v3/prod_tier1_buckle", tag: "自动" },
    { id: "tech_stone_discount", x: 268, y: 454, short: "进货议价", icon: "Art/Materials/mat_ore_powder", tag: "折扣" },
    { id: "tech_junk_wage",      x: 428, y: 454, short: "分拣熟手", icon: "Art/UI/icon_junkyard",     tag: "兜底" },
    { id: "tech_sell_premium",   x: 588, y: 454, short: "渠道溢价", icon: "Art/UI/icon_cash",         tag: "溢价" },
    { id: "tech_storage_expand", x: 748, y: 454, short: "托盘扩容", icon: "Art/v3/station_pedestal",  tag: "仓储" },
    { id: "tech_auto_order",     x: 908, y: 454, short: "自动交单", icon: "Art/v3/prod_tier4_relic",  tag: "A级", core: true },
  ];

  // Directed edges [fromId, toId, softGuide?]
  const EARTH_TREE_EDGES = [
    // Backbone T2 -> T8
    ["lic_t2", "lic_t3"],
    ["lic_t3", "lic_t4"],
    ["lic_t4", "lic_t5"],
    ["lic_t5", "lic_t6"],
    ["lic_t6", "lic_t7"],
    ["lic_t7", "lic_t8"],
    // Direct tech prerequisites (100% synced with v3_data.js early automation pacing!)
    ["lic_t2", "tech_smart_filter"],
    ["lic_t2", "tech_auto_sell"],
    ["lic_t2", "tech_stone_discount"],
    ["lic_t3", "tech_auto_coolant"],
    ["tech_polish_tier", "lic_t4"],
    ["tech_polish_tier", "tech_polish_speed"],
    ["tech_polish_tier", "tech_master_craft"],
    ["tech_polish_tier", "tech_expand_polish"],
    // Soft synergy guides (visually tie machine upgrades together)
    ["tech_cutter_tier", "tech_saw_dps", true],
    ["tech_cutter_tier", "tech_expand_cut", true],
    ["lic_t7", "tech_auto_order", true],
  ];

  // Era-2 Primordial Gems Cosmic Star-Map (6 Gem Star-Gates + 11 Cosmic Techs)
  const COSMIC_TREE_NODES = [
    // Row 0 (y=78): 6 Primordial Gem Star-Gates
    { id: "gem_space",   isGem: true, x: 108,  y: 78, short: "宙空玉", icon: "Art/v3/gem_space",   tag: "空间" },
    { id: "gem_time",    isGem: true, x: 294,  y: 78, short: "流光玉", icon: "Art/v3/gem_time",    tag: "时间" },
    { id: "gem_power",   isGem: true, x: 480,  y: 78, short: "破界玉", icon: "Art/v3/gem_power",   tag: "力量" },
    { id: "gem_reality", isGem: true, x: 666,  y: 78, short: "点金玉", icon: "Art/v3/gem_reality", tag: "现实" },
    { id: "gem_mind",    isGem: true, x: 852,  y: 78, short: "鉴心玉", icon: "Art/v3/gem_mind",    tag: "心灵" },
    { id: "gem_soul",    isGem: true, x: 1038, y: 78, short: "鸿蒙玉", icon: "Art/v3/gem_soul",    tag: "归元" },

    // Row 1 (y=214): Core Cosmic Licenses (T10 -> T13) & Auto X-Ray
    { id: "tech_auto_xray", x: 108, y: 214, short: "自动 X 光",  icon: "Art/v3/xray_scanner", tag: "法则", core: true },
    { id: "lic_t10",        x: 294, y: 214, short: "T10 折跃证", icon: "Art/v3/stone_t10",    tag: "T10", backbone: true },
    { id: "lic_t11",        x: 480, y: 214, short: "T11 时光证", icon: "Art/v3/stone_t11",    tag: "T11", backbone: true },
    { id: "lic_t12",        x: 666, y: 214, short: "T12 混沌证", icon: "Art/v3/stone_t12",    tag: "T12", backbone: true },
    { id: "lic_t13",        x: 852, y: 214, short: "T13 奇点证", icon: "Art/v3/stone_t13",    tag: "T13", backbone: true },
    { id: "cosmic_capstone", isCapstone: true, x: 1038, y: 214, short: "六合共鸣", icon: "Art/v3/stardisk_awake", tag: "三周目" },

    // Row 2 (y=346): Cosmic Law Amplification Techs
    { id: "tech_xray_speed",    x: 108, y: 346, short: "宙空能谱", icon: "Art/v3/xray_scanner",     tag: "透视" },
    { id: "tech_time_accel",    x: 294, y: 346, short: "刹那加速", icon: "Art/v3/gem_time",         tag: "全速" },
    { id: "tech_cosmic_cutter", x: 480, y: 346, short: "破界星刃", icon: "Art/v3/cutter_5",         tag: "切力" },
    { id: "tech_reality_luck",  x: 666, y: 346, short: "造化点金", icon: "Art/Jades/drop_starcore", tag: "因果" },
    { id: "tech_mind_empire",   x: 852, y: 346, short: "通灵帝国", icon: "Art/UI/icon_cash",        tag: "金融" },

    // Row 3 (y=462): Earth HQ Feedback under Space Gem
    { id: "tech_earth_hq_boost", x: 108, y: 462, short: "地球反哺", icon: "Art/UI/icon_cash", tag: "秒产" },
  ];

  const COSMIC_TREE_EDGES = [
    // Gem progression ring
    ["gem_space", "gem_time", true],
    ["gem_time", "gem_power", true],
    ["gem_power", "gem_reality", true],
    ["gem_reality", "gem_mind", true],
    ["gem_mind", "gem_soul", true],
    // Cosmic license chain
    ["lic_t10", "lic_t11"],
    ["lic_t11", "lic_t12"],
    ["lic_t12", "lic_t13"],
    ["lic_t13", "cosmic_capstone", true],
    // Gem -> Tech causality
    ["gem_space", "tech_auto_xray"],
    ["tech_auto_xray", "tech_xray_speed", true],
    ["tech_xray_speed", "tech_earth_hq_boost", true],
    ["gem_time", "lic_t10"],
    ["lic_t10", "tech_time_accel", true],
    ["gem_power", "lic_t11"],
    ["lic_t11", "tech_cosmic_cutter", true],
    ["gem_reality", "lic_t12"],
    ["lic_t12", "tech_reality_luck", true],
    ["gem_mind", "lic_t13"],
    ["lic_t13", "tech_mind_empire", true],
    ["gem_soul", "cosmic_capstone"],
  ];

  const RED_EYE_TOOLTIP =
    "红眼狂怒触发条件：银行逾期违约 或 连续切垮 3 块原石（冷却 90s）。期间 60s 内手操切石/开窗×2、垃圾场打工×2、下 2 块原石保底去废渣！";

  const COSMIC_MAT_TIERS = {
    mat_voidshard: 9,
    mat_warpcrystal: 10,
    mat_chronoamber: 11,
    mat_chaoscore: 12,
    mat_soulessence: 13,
    mat_mv_crimson: 14,
    mat_mv_chrono: 15,
    mat_mv_invert: 16,
    mat_mv_finance: 17,
    mat_mv_mirror: 18,
    mat_mv_omega: 19,
  };

  const GAME_FAVICON_URI =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0f172a"/><polygon points="16,4 27,13 22,28 10,28 5,13" fill="#10b981" stroke="#fbbf24" stroke-width="2"/><polygon points="16,8 22,14 16,24 10,14" fill="#6ee7b7"/></svg>'
    );

  const BOSS_FAVICON_URI =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#1f883d"/><rect x="6" y="7" width="20" height="18" rx="2" fill="none" stroke="#ffffff" stroke-width="2.2"/><line x1="6" y1="13" x2="26" y2="13" stroke="#ffffff" stroke-width="2"/><line x1="6" y1="19" x2="26" y2="19" stroke="#ffffff" stroke-width="1.6"/><line x1="14" y1="7" x2="14" y2="25" stroke="#ffffff" stroke-width="2"/></svg>'
    );

  const BOSS_STATIC_ROWS = [
    { code: "OPS-412", name: "核心订单清算链路异步化重构", owner: "周明远", cat: "core", prog: 92, status: "联调中", statusCls: "blue", next: "12/28 灰度放量", updated: "10 分钟前" },
    { code: "OPS-418", name: "供应链库存台账分库读写分离", owner: "陈嘉琪", cat: "core", prog: 100, status: "已上线", statusCls: "green", next: "稳定性观察 7d", updated: "38 分钟前" },
    { code: "OPS-425", name: "风控授信模型 Q4 季度回归压测", owner: "林思远", cat: "perf", prog: 78, status: "进行中", statusCls: "blue", next: "12/29 压测评审", updated: "1 小时前" },
    { code: "OPS-429", name: "财务对账明细导出冷热数据归档", owner: "许文博", cat: "perf", prog: 64, status: "待复核", statusCls: "amber", next: "12/30 财务验收", updated: "2 小时前" },
    { code: "OPS-433", name: "大宗质检凭证电子签章合规接入", owner: "赵婧雯", cat: "core", prog: 86, status: "联调中", statusCls: "blue", next: "01/04 生产发布", updated: "今天 14:20" },
    { code: "OPS-437", name: "离线数仓报表查询 P99 延迟治理", owner: "陆景川", cat: "perf", prog: 95, status: "验证中", statusCls: "green", next: "12/27 指标收口", updated: "今天 11:05" },
    { code: "OPS-442", name: "华东区供应商结算周期协议同步", owner: "沈清欢", cat: "archived", prog: 100, status: "已归档", statusCls: "gray", next: "季度闭环完成", updated: "昨天 17:40" },
  ];

  const PRODUCT_SPRITE_KEYS = {
    1: "Art/v3/prod_tier1_buckle",
    2: "Art/v3/prod_tier2_bangle",
    3: "Art/v3/prod_tier3_carve",
    4: "Art/v3/prod_tier4_relic",
  };

  // ========================================================================
  // SAFE DATA & FORMAT HELPERS
  // ========================================================================

  function getData() {
    return window.V3_DATA || {};
  }

  function getEngine() {
    return window.V3_ENGINE || {};
  }

  function fmtCash(n) {
    const D = getData();
    if (typeof D.fmtCash === "function") return D.fmtCash(n);
    const val = Number(n) || 0;
    const neg = val < 0;
    const abs = Math.abs(val);
    let str;
    if (abs >= 1e12) str = (abs / 1e12).toFixed(2) + "万亿";
    else if (abs >= 1e8) str = (abs / 1e8).toFixed(2) + "亿";
    else if (abs >= 1e4) str = (abs / 1e4).toFixed(2) + "万";
    else if (abs >= 100) str = Math.round(abs).toLocaleString("en-US");
    else if (abs === Math.floor(abs)) str = String(abs);
    else str = abs.toFixed(1);
    return (neg ? "-¥" : "¥") + str;
  }

  function fmtNum(n) {
    const D = getData();
    if (typeof D.fmtNum === "function") return D.fmtNum(n);
    const val = Number(n) || 0;
    if (Math.abs(val) >= 1e8) return (val / 1e8).toFixed(2) + "亿";
    if (Math.abs(val) >= 1e4) return (val / 1e4).toFixed(1) + "万";
    if (val === Math.floor(val)) return String(val);
    return val.toFixed(1);
  }

  function fmtTime(sec) {
    const D = getData();
    if (typeof D.fmtTime === "function") return D.fmtTime(sec);
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}h${String(m).padStart(2, "0")}m`;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function asset(key) {
    if (typeof ASSETS !== "undefined" && ASSETS && ASSETS[key]) {
      return ASSETS[key];
    }
    return "";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stoneById(id) {
    const list = getData().STONES || [];
    return list.find((s) => s.id === id) || list[0] || null;
  }

  function stoneByTier(tier) {
    const list = getData().STONES || [];
    return list.find((s) => s.tier === tier) || null;
  }

  function matById(id) {
    const list = getData().MATERIALS || [];
    return list.find((m) => m.id === id) || null;
  }

  function techById(id) {
    const list = getData().TECHS || [];
    return list.find((t) => t.id === id) || null;
  }

  function gemById(id) {
    const list = getData().SIX_GEMS || [];
    return list.find((g) => g.id === id) || null;
  }

  function universeById(id) {
    const list = getData().MULTIVERSE_UNIVERSES || [];
    return list.find((u) => u.id === id) || null;
  }

  function cosmicClassForTier(tier) {
    const t = Number(tier) || 0;
    if (t < 9) return "";
    return "cosmic-t" + Math.min(13, Math.max(9, Math.floor(t)));
  }

  function isCosmicStone(s) {
    if (!s) return false;
    if (typeof s === "string") {
      const obj = stoneById(s);
      return obj ? (obj.era || 1) >= 2 || (obj.tier || 1) >= 9 : /^stone_t(9|1[0-3])$/.test(s);
    }
    return (s.era || 1) >= 2 || (s.tier || 1) >= 9;
  }

  function hasCustomStoneSprite(stoneCfg) {
    return !!(stoneCfg && stoneCfg.customSprite && asset(stoneCfg.customSprite));
  }

  function stoneSprite(stoneCfg, dmgStage) {
    if (stoneCfg && stoneCfg.customSprite) {
      const custom = asset(stoneCfg.customSprite);
      if (custom) return custom;
    }
    const prefix = (stoneCfg && stoneCfg.spritePrefix) || "Art/Stones/stone_t1";
    const stage = Math.min(4, Math.max(0, Math.floor(Number(dmgStage) || 0)));
    return asset(prefix + "_dmg" + stage);
  }

  function getProductSprite(polishTier, fallbackSprite) {
    const tier = Math.max(1, Math.min(4, Math.floor(Number(polishTier) || 1)));
    const tiers = getData().POLISH_TIERS || [];
    const cfg = tiers[tier - 1];
    const key = (cfg && cfg.productSprite) || PRODUCT_SPRITE_KEYS[tier];
    const url = key ? asset(key) : "";
    if (url) return url;
    if (fallbackSprite) {
      if (String(fallbackSprite).startsWith("data:")) return fallbackSprite;
      const fb = asset(fallbackSprite);
      if (fb) return fb;
    }
    return asset("Art/Jades/drop_imperial");
  }

  function stoneImgClass(stoneCfg) {
    if (!stoneCfg) return "stone-img";
    if (hasCustomStoneSprite(stoneCfg)) return "stone-img stone-cosmic-glow";
    return "stone-img";
  }

  function cosmicClassForStone(s) {
    if (!s) return "";
    const obj = typeof s === "string" ? stoneById(s) : s;
    if (!obj) return "";
    if (hasCustomStoneSprite(obj)) return "stone-cosmic-glow";
    if (!isCosmicStone(obj)) return "";
    return cosmicClassForTier(obj.tier || 9);
  }

  function isCosmicMat(m) {
    if (!m) return false;
    if (typeof m === "string") {
      if (COSMIC_MAT_TIERS[m]) return true;
      const obj = matById(m);
      return obj ? (obj.era || 1) >= 2 || (obj.tier || 1) >= 9 : false;
    }
    return (m.era || 1) >= 2 || (m.tier || 1) >= 9 || !!COSMIC_MAT_TIERS[m.id];
  }

  function cosmicClassForMat(m) {
    if (!m) return "";
    const obj = typeof m === "string" ? matById(m) : m;
    const id = typeof m === "string" ? m : m.id;
    const tier = (obj && obj.tier) || COSMIC_MAT_TIERS[id] || 0;
    if (tier >= 9) return cosmicClassForTier(tier);
    return isCosmicMat(obj || id) ? "cosmic-t9" : "";
  }

  function makeShowcaseGroupKey(it) {
    if (!it) return "";
    return `${it.tier || 1}|${it.dropId || it.name || ""}|${it.craftTier || it.polishTier || 1}|${it.polishTier || 1}|${it.isCrit ? 1 : 0}`;
  }

  function groupShowcaseItems(showcase, E) {
    const map = new Map();
    const list = Array.isArray(showcase) ? showcase : [];
    const getVal = (it) =>
      typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (Number(it.value) || 0);

    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (!it) continue;
      const key = makeShowcaseGroupKey(it);
      let grp = map.get(key);
      const val = getVal(it);
      const kg = Number(it.kg) || 0;
      if (!grp) {
        grp = {
          groupKey: key,
          sample: it,
          items: [],
          count: 0,
          totalKg: 0,
          minKg: kg,
          maxKg: kg,
          totalLiveVal: 0,
          unlockedCount: 0,
          unlockedLiveVal: 0,
        };
        map.set(key, grp);
      }
      grp.items.push({ item: it, liveVal: val });
      grp.count += 1;
      grp.totalKg += kg;
      if (kg < grp.minKg) grp.minKg = kg;
      if (kg > grp.maxKg) grp.maxKg = kg;
      grp.totalLiveVal += val;
      if (!it.locked) {
        grp.unlockedCount += 1;
        grp.unlockedLiveVal += val;
      }
    }

    const groups = Array.from(map.values());
    groups.forEach((g) => {
      g.allLocked = g.unlockedCount === 0;
      g.someLocked = g.unlockedCount > 0 && g.unlockedCount < g.count;
      g.items.sort((a, b) => (b.item.kg || 0) - (a.item.kg || 0));
    });
    groups.sort((a, b) => {
      if ((b.sample.tier || 0) !== (a.sample.tier || 0)) return (b.sample.tier || 0) - (a.sample.tier || 0);
      if ((b.sample.rarityRank || 0) !== (a.sample.rarityRank || 0)) return (b.sample.rarityRank || 0) - (a.sample.rarityRank || 0);
      if ((b.sample.isCrit ? 1 : 0) !== (a.sample.isCrit ? 1 : 0)) return (b.sample.isCrit ? 1 : 0) - (a.sample.isCrit ? 1 : 0);
      if ((b.sample.polishTier || 0) !== (a.sample.polishTier || 0)) return (b.sample.polishTier || 0) - (a.sample.polishTier || 0);
      return String(a.groupKey).localeCompare(String(b.groupKey));
    });
    return groups;
  }

  function getOrderArchetypeBadge(ord) {
    const a = (ord && (ord.archetype || ord.type || ord.kind)) || "";
    if (a === "bulk_fast") return { label: "走量批单", cls: "ord-bulk" };
    if (a === "master_rare") return { label: "大师精雕", cls: "ord-master" };
    if (a === "heavy_kg") return { label: "克重收购", cls: "ord-heavy" };
    if (a === "general_restock") return { label: "玉行补货", cls: "ord-restock" };
    if ((ord && ord.requiredKg) > 0) return { label: "克重收购", cls: "ord-heavy" };
    return { label: "收藏悬赏", cls: "ord-restock" };
  }

  function countOwnedGems(state) {
    const gems = getData().SIX_GEMS || [];
    let c = 0;
    for (let i = 0; i < gems.length; i++) {
      if (state && state.gems && state.gems[gems[i].id]) c++;
    }
    return c;
  }

  function isTechVisibleForUI(t, state) {
    if (!t) return false;
    const era = (state && state.era) || 1;
    const canSpace = hasSpaceGem(state);
    const isLic = String(t.id || "").startsWith("lic_");
    // Strict spoiler fog: in Era 1 hide all Era 2 techs EXCEPT gem_space cosmic techs once gem_space is owned (licenses strictly require Era 2!)
    if ((t.era || 1) > era) {
      if (isLic || !(t.branch === "cosmic" && canSpace)) return false;
    }
    if (t.branch === "cosmic") {
      if (!canSpace) return false;
      // Era 2 licenses (lic_t10..lic_t13) are shown in Era 2 so players know what gem unlocks the next stone
      if (!isLic) {
        const gemReqs = (t.requires || []).filter((r) => r && r.type === "gem");
        for (let i = 0; i < gemReqs.length; i++) {
          if (!(state.gems && state.gems[gemReqs[i].id])) return false;
        }
      }
    }
    return true;
  }

  function rarityColor(rank) {
    const meta = getData().RARITY_META;
    if (Array.isArray(meta) && meta[rank] && meta[rank].color) return meta[rank].color;
    return RARITY_COLORS[Math.max(0, Math.min(RARITY_COLORS.length - 1, rank || 0))];
  }

  function rarityName(rank) {
    const meta = getData().RARITY_META;
    if (Array.isArray(meta) && meta[rank] && meta[rank].name) return meta[rank].name;
    return RARITY_NAMES[Math.max(0, Math.min(RARITY_NAMES.length - 1, rank || 0))];
  }

  function hasSpaceGem(state) {
    return !!(state && state.gems && state.gems.gem_space);
  }

  function getStats() {
    const E = getEngine();
    const st = E.state || {};
    const raw = typeof E.getStatsSummary === "function" ? E.getStatsSummary() || {} : {};
    const tl = st.techLevels || {};
    const polishTier = tl.tech_polish_tier || 0;
    const ms2Bonus = st.milestones && st.milestones.ms_2 ? 10 : 0;
    const storageCap = ([12, 18, 24, 36][tl.tech_storage_expand || 0] || 12) + ms2Bonus;
    const bankOwned = raw.bankOwned != null ? !!raw.bankOwned : !!(st.milestones && st.milestones.ms_bank);
    const bankYieldPerSec = raw.bankYieldPerSec != null ? (Number(raw.bankYieldPerSec) || 0) : (Number(st.bankYieldPerSec) || 0);
    return {
      netWorth: raw.netWorth != null ? raw.netWorth : Math.max(0, st.cash || 0),
      cutDps: raw.cutDps != null ? raw.cutDps : 2,
      windowInfoStep: raw.windowInfoStep != null ? raw.windowInfoStep : [10, 15, 20, 30][tl.tech_probe_power || 0] || 10,
      maxPolishTier: raw.maxPolishTier != null ? raw.maxPolishTier : polishTier,
      activeWindowSlots: raw.activeWindowSlots != null ? raw.activeWindowSlots : 1 + (tl.tech_expand_window || 0),
      activeCutSlots: raw.activeCutSlots != null ? raw.activeCutSlots : 1 + (tl.tech_expand_cut || 0),
      activePolishSlots: raw.activePolishSlots != null ? raw.activePolishSlots : (polishTier >= 1 ? 1 + (tl.tech_expand_polish || 0) : 0),
      maxTray: raw.maxTray != null ? raw.maxTray : storageCap,
      maxShowcase: raw.maxShowcase != null ? raw.maxShowcase : storageCap,
      bankUnlocked: raw.bankUnlocked != null ? raw.bankUnlocked : (bankOwned || !!(st.bank && (st.bank.unlocked || (st.bank.creditScore || 0) >= 50))),
      bankOwned,
      bankYieldPerSec,
      spaceStationPerSec: raw.spaceStationPerSec != null ? (Number(raw.spaceStationPerSec) || 0) : (Number(st.spaceStationPerSec) || 0),
      activeUniverseId: raw.activeUniverseId || (st.multiverse && st.multiverse.activeUniverseId) || null,
      conqueredUniverseCount: raw.conqueredUniverseCount != null ? raw.conqueredUniverseCount : 0,
      finaleComplete: !!(raw.finaleComplete || (st.multiverse && st.multiverse.finaleComplete)),
      negativeBankActive: !!raw.negativeBankActive,
      effectiveBankLimit: Number(raw.effectiveBankLimit) || 0,
      ordersUnlocked: raw.ordersUnlocked != null ? raw.ordersUnlocked : polishTier >= 1,
      activePlayTimeSec: raw.activePlayTimeSec != null ? raw.activePlayTimeSec : (st.activePlayTimeSec != null ? st.activePlayTimeSec : (st.playTimeSec || 0)),
    };
  }

  function getJunkWage(state) {
    const E = getEngine();
    if (typeof E.getJunkyardWage === "function") return E.getJunkyardWage();
    const lv = (state.techLevels && state.techLevels.tech_junk_wage) || 0;
    const base = [0.5, 2, 6, 18][lv] || 0.5;
    return base * (state.redEye && state.redEye.active ? 2 : 1);
  }

  function getEraActLabel(state, stats) {
    const E = getEngine();
    if ((state.era || 1) >= 3) {
      if (state.multiverse && state.multiverse.finaleComplete) {
        return "👑 三周目圆满 · 多元宇宙赌石之王";
      }
      const u = universeById((state.multiverse && state.multiverse.activeUniverseId) || "univ_1");
      return u ? `三周目 · ${u.badge} ${u.name}` : "三周目 · 征服多元宇宙";
    }
    if ((state.era || 1) >= 2) {
      const all6 = countOwnedGems(state) >= 6;
      if (all6 && state.milestones && state.milestones.ms_7) {
        return "二周目圆满 · 多元宇宙前夜";
      }
      return "二周目 · 宇宙空间站";
    }
    const unlocked = (id) => typeof E.isStoneUnlocked === "function" && E.isStoneUnlocked(id);
    if (unlocked("stone_t7")) return "第四幕 · 深空帝国";
    if (unlocked("stone_t5") || ((state.techLevels && state.techLevels.tech_cutter_tier) || 0) >= 3) return "第三幕 · 边境公盘";
    if (stats.ordersUnlocked || ((state.techLevels && state.techLevels.tech_polish_tier) || 0) >= 1) {
      return "第二幕 · 玉雕作坊";
    }
    return "第一幕 · 街边解石摊";
  }

  function describeReq(req, state) {
    if (!req) return "";
    if (typeof req === "string") {
      if (!(state.milestones && state.milestones[req])) {
        const ms = (getData().MILESTONES || []).find((m) => m.id === req);
        return `缺少前置里程碑【${ms ? ms.name : req}】`;
      }
      return "";
    }
    if (req.type === "tech") {
      const t = techById(req.id);
      const cur = (state.techLevels && state.techLevels[req.id]) || 0;
      if (cur < (req.level || 1)) {
        return `需【${t ? t.name : req.id} Lv.${req.level || 1}】`;
      }
    } else if (req.type === "milestone") {
      if (!(state.milestones && state.milestones[req.id])) {
        const ms = (getData().MILESTONES || []).find((m) => m.id === req.id);
        return `缺少前置里程碑【${ms ? ms.name : req.id}】`;
      }
    } else if (req.type === "gem") {
      if (!(state.gems && state.gems[req.id])) {
        const g = gemById(req.id);
        return `需持有【${g ? g.name : "太初圣玉"}】`;
      }
    } else if (req.type === "gems" || req.type === "gemCount" || req.type === "gem_count") {
      const need = Number(req.count != null ? req.count : (req.value || 6));
      const have = countOwnedGems(state);
      if (have < need) {
        return `需集齐 ${need} 颗太初圣玉（当前 ${have}/${need}）`;
      }
    } else if (req.type === "credit") {
      const needScore = req.score != null ? req.score : (req.value || 0);
      const score = (state.bank && state.bank.creditScore) || 0;
      if (score < needScore) {
        return `需信用分 ≥ ${needScore}（当前 ${Math.floor(score)}）`;
      }
    } else if (req.type === "era") {
      const needEra = req.era != null ? req.era : (req.level || 2);
      if ((state.era || 1) < needEra) {
        return `需进入第 ${needEra} 周目`;
      }
    } else if (req.type === "orders") {
      const needOrd = req.count != null ? req.count : (req.value || 1);
      if ((state.ordersCompletedCount || 0) < needOrd) {
        return `需完成 ${needOrd} 单悬赏`;
      }
    } else if (req.type === "universe") {
      if (!(state.multiverse && state.multiverse.conquered && state.multiverse.conquered[req.id])) {
        const u = universeById(req.id);
        return `需先征服【${u ? u.name : req.id}】`;
      }
    }
    return "";
  }

  function checkReqSatisfied(req, state) {
    const reason = describeReq(req, state);
    return { ok: !reason, reason };
  }

  function evalCanBuyTech(tech, state) {
    const E = getEngine();
    const lv = (state.techLevels && state.techLevels[tech.id]) || 0;
    const maxLv = tech.maxLevel || (tech.levels ? tech.levels.length : 1);
    if (lv >= maxLv) return { ok: false, maxed: true, reason: "已满级" };

    const missingReqs = (tech.requires || [])
      .map((r) => describeReq(r, state))
      .filter(Boolean);

    const nextCfg = tech.levels && tech.levels[lv];
    const cashNeed = nextCfg ? nextCfg.cash || 0 : 0;
    const matId = nextCfg ? nextCfg.matId : null;
    const matCost = nextCfg ? (nextCfg.matCost != null ? nextCfg.matCost : (nextCfg.cost || nextCfg.count || 0)) : 0;
    const matHave = matId ? ((state.materials && state.materials[matId]) || 0) : 0;

    let engineRes = null;
    if (typeof E.canBuyTech === "function") {
      engineRes = E.canBuyTech(tech.id);
    }

    if (engineRes && typeof engineRes === "object") {
      const ok = !!(engineRes.ok != null ? engineRes.ok : engineRes.canBuy);
      return {
        ok,
        maxed: false,
        reason: engineRes.reason || missingReqs.join(" · "),
        missingReqs,
      };
    }

    const ok = typeof engineRes === "boolean"
      ? engineRes
      : missingReqs.length === 0 && (state.cash || 0) >= cashNeed && (!matId || matHave >= matCost);

    let reason = "";
    if (!ok) {
      if (missingReqs.length) {
        reason = "前置未满足：" + missingReqs.join("，");
      } else if ((state.cash || 0) < cashNeed) {
        reason = `现金不足（差 ${fmtCash(cashNeed - (state.cash || 0))}）`;
      } else if (matId && matHave < matCost) {
        const m = matById(matId);
        reason = `${m ? m.name : matId}不足 (${fmtNum(matHave)}/${fmtNum(matCost)})`;
      } else {
        reason = "暂不可升级";
      }
    }
    return { ok, maxed: false, reason, missingReqs };
  }

  function getMsCostInfo(ms) {
    const E = getEngine();
    if (typeof E.getMilestoneCosts === "function") {
      const c = E.getMilestoneCosts(ms);
      if (c) {
        const rawMats = Array.isArray(c.mats) ? c.mats : [];
        const mats = rawMats
          .filter(Boolean)
          .map((mc) => {
            const need = mc.cost != null ? Number(mc.cost) : (mc.count != null ? Number(mc.count) : (Number(mc.matCost) || 0));
            return { matId: mc.matId || mc.id, cost: need, count: need };
          })
          .filter((x) => x.matId && x.cost > 0);
        return { cash: Number(c.cash) || 0, mats };
      }
    }
    const cash = ms.cash != null ? ms.cash : (ms.costCash != null ? ms.costCash : (ms.cost || 0));
    const mats = [];
    if (Array.isArray(ms.materials)) {
      ms.materials.forEach((x) => {
        if (!x) return;
        const need = x.cost != null ? Number(x.cost) : (x.count != null ? Number(x.count) : (Number(x.matCost) || 0));
        if ((x.matId || x.id) && need > 0) {
          mats.push({ matId: x.matId || x.id, cost: need, count: need });
        }
      });
    } else if (ms.matId && (ms.matCost || ms.cost || ms.count)) {
      const need = Number(ms.matCost != null ? ms.matCost : (ms.cost != null ? ms.cost : ms.count)) || 0;
      if (need > 0) mats.push({ matId: ms.matId, cost: need, count: need });
    }
    return { cash: Number(cash) || 0, mats };
  }

  function evalCanBuyMilestone(ms, state) {
    const E = getEngine();
    if (state.milestones && state.milestones[ms.id]) {
      return { ok: false, done: true, reason: "已建成" };
    }
    const missingReqs = (ms.requires || [])
      .map((r) => describeReq(r, state))
      .filter(Boolean);

    const costs = getMsCostInfo(ms);
    const missingMats = costs.mats.filter((mc) => {
      const need = mc.cost != null ? mc.cost : (mc.count || 0);
      return ((state.materials && state.materials[mc.matId]) || 0) < need;
    });

    let engineRes = null;
    if (typeof E.canBuyMilestone === "function") {
      engineRes = E.canBuyMilestone(ms.id);
    }
    if (engineRes && typeof engineRes === "object") {
      const ok = !!(engineRes.ok != null ? engineRes.ok : engineRes.canBuy);
      return {
        ok,
        done: false,
        reason: engineRes.reason || missingReqs.join(" · "),
      };
    }

    const localOk = missingReqs.length === 0 && (state.cash || 0) >= costs.cash && missingMats.length === 0;
    const ok = typeof engineRes === "boolean" ? engineRes && localOk : localOk;

    let reason = "";
    if (!ok) {
      if (missingReqs.length) {
        reason = missingReqs.join(" · ");
      } else if ((state.cash || 0) < costs.cash) {
        reason = `现金不足（差 ${fmtCash(costs.cash - (state.cash || 0))}）`;
      } else if (missingMats.length) {
        const first = missingMats[0];
        const need = first.cost != null ? first.cost : (first.count || 0);
        const m = matById(first.matId);
        const have = (state.materials && state.materials[first.matId]) || 0;
        reason = `${m ? m.name : first.matId}不足 (${fmtNum(have)}/${fmtNum(need)})`;
      } else {
        reason = "缺少前置里程碑或条件未达成";
      }
    }
    return { ok, done: false, reason };
  }

  // ========================================================================
  // WEB AUDIO PIXEL SFX SYNTHESIZER
  // ========================================================================

  const SoundFX = {
    ctx: null,
    muted: false,
    suppressed: false,
    lastPlay: {},

    setSuppressed(flag) {
      this.suppressed = !!flag;
    },

    init() {
      try {
        this.muted = localStorage.getItem("lyks_v3_mute") === "1";
      } catch (_) {
        this.muted = false;
      }
      const unlock = () => {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener("pointerdown", unlock, { passive: true });
      window.addEventListener("keydown", unlock, { passive: true });
    },

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem("lyks_v3_mute", this.muted ? "1" : "0");
      } catch (_) {}
      if (!this.muted) this.play("click");
      return this.muted;
    },

    _tone(type, f0, f1, dur, vol, delay) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, t);
      if (f1 != null && f1 !== f0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.015);
    },

    _noise(dur, vol, filterFreq, delay) {
      if (!this.ctx) return;
      const sr = this.ctx.sampleRate;
      const len = Math.max(1, Math.floor(sr * dur));
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = filterFreq || 1400;
      const gain = this.ctx.createGain();
      const t = this.ctx.currentTime + (delay || 0);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
    },

    play(rawName) {
      if (this.muted || this.suppressed || !this.ctx || this.ctx.state !== "running") return;
      const aliasMap = {
        red_eye: "redEye",
        gem_found: "rare",
        gem_alarm: "alarm",
        xray_alarm: "alarm",
        xray_done: "jade",
        window_green: "jade",
        window_gray: "window",
        polish_crit: "rare",
        polish_done: "polish",
        order_done: "rare",
        milestone: "rare",
        repair_start: "repair",
        repair_done: "repair",
        transfer: "click",
        junk: "cash",
        buy: "click",
      };
      const name = aliasMap[rawName] || rawName;
      const now = performance.now();
      const cooldown = name === "cut" || name === "window" ? 70 : (name === "click" ? 30 : 50);
      if (now - (this.lastPlay[name] || 0) < cooldown) return;
      this.lastPlay[name] = now;

      switch (name) {
        case "click":
          this._tone("square", 660, 480, 0.032, 0.045, 0);
          break;
        case "window":
          this._noise(0.065, 0.08, 2200, 0);
          this._tone("triangle", 520, 680, 0.05, 0.055, 0.015);
          break;
        case "cut":
          this._noise(0.045, 0.06, 3600, 0);
          this._tone("sawtooth", 840, 1320, 0.045, 0.04, 0);
          break;
        case "cash":
          this._tone("square", 1318, 1318, 0.05, 0.048, 0);
          this._tone("triangle", 1975, 2093, 0.11, 0.07, 0.045);
          break;
        case "jade":
          this._tone("triangle", 587, 587, 0.08, 0.075, 0);
          this._tone("triangle", 880, 880, 0.09, 0.075, 0.055);
          this._tone("triangle", 1174, 1244, 0.16, 0.08, 0.11);
          break;
        case "polish":
          this._tone("sine", 784, 1046, 0.08, 0.065, 0);
          this._tone("triangle", 1174, 1568, 0.15, 0.075, 0.065);
          break;
        case "repair":
          this._tone("square", 380, 520, 0.05, 0.06, 0);
          this._tone("square", 560, 740, 0.07, 0.06, 0.06);
          break;
        case "rare": {
          const notes = [523, 659, 784, 1046, 1318, 1568];
          notes.forEach((f, idx) => {
            this._tone("triangle", f, f * 1.01, 0.18, 0.08, idx * 0.055);
            this._tone("sine", f * 0.5, f * 0.5, 0.2, 0.04, idx * 0.055);
          });
          break;
        }
        case "alarm":
          this._tone("square", 880, 1320, 0.11, 0.085, 0);
          this._tone("square", 1320, 1760, 0.12, 0.085, 0.13);
          this._tone("square", 880, 1320, 0.11, 0.085, 0.27);
          this._tone("triangle", 1760, 2093, 0.22, 0.09, 0.4);
          break;
        case "redEye":
          // Heavy table slam thud + crimson rage chord
          this._noise(0.18, 0.22, 260, 0);
          this._tone("sawtooth", 145, 36, 0.24, 0.18, 0);
          this._tone("square", 146.8, 140, 0.38, 0.08, 0.12);
          this._tone("sawtooth", 220, 208, 0.4, 0.075, 0.14);
          this._tone("sawtooth", 311, 293, 0.44, 0.07, 0.16);
          break;
        default:
          this._tone("triangle", 600, 720, 0.05, 0.04, 0);
          break;
      }
    },
  };

  // ========================================================================
  // CANVAS FX SYSTEM (SPARKS, BURSTS, FLOATING NUMBERS, RED-EYE EMBERS)
  // ========================================================================

  const FX = {
    canvas: null,
    ctx: null,
    stageEl: null,
    w: 800,
    h: 600,
    particles: [],
    floats: [],
    orbs: [],
    starDust: [],
    lastFloatByZone: {},
    sparkAccum: 0,
    winSparkAccum: 0,
    emberAccum: 0,

    attach(canvas, stageEl) {
      this.canvas = canvas;
      this.stageEl = stageEl;
      this.ctx = canvas.getContext("2d");
      this.resize();
      this.initStarDust();
      window.addEventListener("resize", () => {
        this.resize();
        this.initStarDust();
      });
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => this.resize());
        ro.observe(stageEl);
      }
    },

    initStarDust() {
      const palette = ["#fef08a", "#c084fc", "#7dd3fc", "#e9d5ff", "#ffffff"];
      this.starDust = [];
      for (let i = 0; i < 42; i++) {
        this.starDust.push({
          x: Math.random() * Math.max(400, this.w),
          y: Math.random() * Math.max(300, this.h),
          vx: (Math.random() - 0.5) * 9,
          vy: -5 - Math.random() * 14,
          size: Math.random() < 0.25 ? 3 : (Math.random() < 0.65 ? 2 : 1),
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 1.4 + Math.random() * 2.6,
          color: palette[i % palette.length],
        });
      }
    },

    resize() {
      if (!this.canvas || !this.stageEl) return;
      const rect = this.stageEl.getBoundingClientRect();
      this.w = Math.max(100, Math.floor(rect.width));
      this.h = Math.max(100, Math.floor(rect.height));
      this.canvas.width = this.w;
      this.canvas.height = this.h;
    },

    centerOf(el) {
      if (!el || !this.stageEl) return { x: this.w * 0.5, y: this.h * 0.45 };
      const r = el.getBoundingClientRect();
      const s = this.stageEl.getBoundingClientRect();
      return {
        x: r.left - s.left + r.width * 0.5,
        y: r.top - s.top + r.height * 0.5,
      };
    },

    spawnSparks(x, y, count, intense, customColors) {
      const n = Math.min(24, count || 4);
      const colors = customColors
        ? customColors
        : (intense
          ? ["#fef08a", "#ffffff", "#ef4444", "#fb923c"]
          : ["#fde047", "#fb923c", "#f59e0b", "#fffbeb"]);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (intense ? 90 : 55) + Math.random() * (intense ? 170 : 115);
        this.particles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 12,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          g: 320,
          size: Math.random() < 0.35 ? 4 : 3,
          color: colors[(Math.random() * colors.length) | 0],
          life: 0.25 + Math.random() * 0.3,
          maxLife: 0.55,
        });
      }
    },

    spawnJadeOrb(startX, startY, endX, endY, color, count) {
      if (this.orbs.length >= 12) return;
      const n = Math.max(1, Math.min(3, count || 1, 12 - this.orbs.length));
      const baseCol = color || "#34d399";
      for (let k = 0; k < n; k++) {
        const spreadX = (k - (n - 1) * 0.5) * 34 + (Math.random() - 0.5) * 26;
        const ctrlX = (startX + endX) * 0.5 + spreadX + (k % 2 === 0 ? -24 : 24);
        const ctrlY = Math.min(startY, endY) - 38 - Math.random() * 34;
        this.orbs.push({
          sx: startX + (Math.random() - 0.5) * 10,
          sy: startY + (Math.random() - 0.5) * 8,
          cx: ctrlX,
          cy: ctrlY,
          ex: endX + (Math.random() - 0.5) * 32,
          ey: endY + (Math.random() - 0.5) * 12,
          color: baseCol,
          delay: k * 0.07,
          t: 0,
          dur: 0.48 + Math.random() * 0.14,
          size: n > 1 ? 6 : 7,
          trailAccum: 0,
        });
      }
    },

    spawnBurst(x, y, color, count) {
      const n = Math.min(48, count || 16);
      const palette = [color || "#34d399", "#fef08a", "#ffffff", color || "#fbbf24"];
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
        const spd = 65 + Math.random() * 175;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 50,
          g: 220,
          size: Math.random() < 0.45 ? 5 : 3,
          color: palette[(Math.random() * palette.length) | 0],
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
        });
      }
    },

    spawnRainbowNova(x, y) {
      const colors = ["#f43f5e", "#fbbf24", "#34d399", "#38bdf8", "#c084fc", "#ffffff"];
      for (let i = 0; i < 64; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 280;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          g: 120,
          size: Math.random() < 0.5 ? 6 : 4,
          color: colors[i % colors.length],
          life: 0.7 + Math.random() * 0.7,
          maxLife: 1.4,
        });
      }
    },

    spawnFloat(x, y, text, color, big) {
      const now = performance.now();
      const zone = Math.floor((x || 0) / 180);
      const minGap = big ? 130 : 220;
      if (now - (this.lastFloatByZone[zone] || 0) < minGap && this.floats.length >= 4) {
        return;
      }
      this.lastFloatByZone[zone] = now;
      if (this.floats.length >= 8) {
        this.floats.shift();
      }
      let spawnY = y;
      for (let i = 0; i < this.floats.length; i++) {
        if (Math.abs(this.floats[i].x - x) < 110 && Math.abs(this.floats[i].y - spawnY) < 20) {
          spawnY -= 20;
        }
      }
      this.floats.push({
        x: x + (Math.random() - 0.5) * 14,
        y: spawnY,
        vy: big ? -54 : -42,
        text: String(text),
        color: color || "#34d399",
        big: !!big,
        life: big ? 1.35 : 0.95,
        maxLife: big ? 1.35 : 0.95,
      });
    },

    updateAndDraw(dt, state, cutViewportEls, winViewportEls) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      const redEyeOn = !!(state && state.redEye && state.redEye.active);
      const isEra2 = !!(state && (state.era || 1) >= 2);

      // Era 2 subtle drifting pixel starlight dust
      if (isEra2) {
        if (!this.starDust.length) this.initStarDust();
        for (let i = 0; i < this.starDust.length; i++) {
          const s = this.starDust[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.phase += s.twinkleSpeed * dt;
          if (s.y < -6) {
            s.y = this.h + 4;
            s.x = Math.random() * this.w;
          }
          if (s.x < -6) s.x = this.w + 4;
          else if (s.x > this.w + 6) s.x = -4;
          const tw = 0.22 + 0.48 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.globalAlpha = tw;
          ctx.fillStyle = s.color;
          ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        }
        ctx.globalAlpha = 1;
      }

      // Continuous tier-specific cutting sparks for active cutters (Tier 1 autoCut enabled!)
      const cutterTier = Math.min(5, 1 + ((state && state.techLevels && state.techLevels.tech_cutter_tier) || 0));
      const cutterAutoCut = true;
      const tierSparkColors =
        cutterTier === 5
          ? ["#c084fc", "#38bdf8", "#ffffff", "#e879f9"]
          : (cutterTier === 4
            ? ["#fef08a", "#fbbf24", "#ffffff", "#f59e0b"]
            : (cutterTier === 3
              ? ["#38bdf8", "#bae6fd", "#ffffff", "#22d3ee"]
              : null));

      this.sparkAccum += dt;
      if (this.sparkAccum >= (redEyeOn ? 0.055 : 0.095)) {
        this.sparkAccum = 0;
        const cutSlots = (state && state.cutSlots) || [];
        for (let i = 0; i < cutSlots.length; i++) {
          const sl = cutSlots[i];
          if (sl && sl.stoneId && (sl.transitRemaining || 0) <= 0 && sl.hpCur > 0 && sl.durability > 0 && !sl.repairing) {
            const holding = !!sl.holdingBoost || UI.heldCutterSlots.has(i);
            if (!cutterAutoCut && !holding) continue;
            const pos = (typeof Stage25D !== "undefined" && Stage25D.getStationStagePos)
              ? Stage25D.getStationStagePos(2, i)
              : (cutViewportEls[i] ? this.centerOf(cutViewportEls[i]) : null);
            if (pos) {
              this.spawnSparks(
                pos.x,
                pos.y - 4,
                holding ? 5 : 2,
                holding || redEyeOn,
                redEyeOn && holding ? null : tierSparkColors
              );
            }
          }
        }
      }

      // Subtle warm grinding-wheel sparks during Era 1 window rubbing
      this.winSparkAccum += dt;
      if (this.winSparkAccum >= 0.11) {
        this.winSparkAccum = 0;
        const wSlots = (state && state.windowSlots) || [];
        const canXray = hasSpaceGem(state);
        for (let i = 0; i < wSlots.length; i++) {
          const sl = wSlots[i];
          if (sl && sl.working) {
            const slotXray = canXray && (sl.mode === "xray" || UI.windowMode === "xray");
            const pos = (typeof Stage25D !== "undefined" && Stage25D.getStationStagePos)
              ? Stage25D.getStationStagePos(1, i)
              : (winViewportEls && winViewportEls[i] ? this.centerOf(winViewportEls[i]) : null);
            if (pos) {
              if (slotXray) {
                this.spawnSparks(pos.x, pos.y - 4, 2, false, ["#38bdf8", "#bae6fd", "#c084fc"]);
              } else {
                this.spawnSparks(pos.x, pos.y - 4, 2, false, ["#fde047", "#fbbf24", "#ffffff", "#fb923c"]);
              }
            }
          }
        }
      }

      // Red-Eye ambient edge embers
      if (redEyeOn) {
        this.emberAccum += dt;
        if (this.emberAccum >= 0.07) {
          this.emberAccum = 0;
          const leftSide = Math.random() < 0.5;
          const ex = leftSide ? Math.random() * 48 : this.w - Math.random() * 48;
          this.particles.push({
            x: ex,
            y: this.h - 10,
            vx: (Math.random() - 0.5) * 28,
            vy: -70 - Math.random() * 90,
            g: -20,
            size: Math.random() < 0.5 ? 4 : 3,
            color: Math.random() < 0.4 ? "#fde047" : "#ef4444",
            life: 0.9 + Math.random() * 0.7,
            maxLife: 1.6,
          });
        }
      }

      // Cap particles & orbs to keep 60fps silky even in U2/U5/U6
      if (this.particles.length > 140) {
        this.particles.splice(0, this.particles.length - 140);
      }
      if (this.orbs.length > 14) {
        this.orbs.splice(0, this.orbs.length - 14);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.45)));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      // Flying Pixel Jade-Core Orbs (Cutter -> Raw Tray Arcs)
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        if (o.delay > 0) {
          o.delay -= dt;
          continue;
        }
        o.t += dt / o.dur;
        if (o.t >= 1) {
          this.spawnBurst(o.ex, o.ey, o.color, 8);
          UI.flashRawTray();
          this.orbs.splice(i, 1);
          continue;
        }
        const u = o.t;
        const inv = 1 - u;
        const ox = inv * inv * o.sx + 2 * inv * u * o.cx + u * u * o.ex;
        const oy = inv * inv * o.sy + 2 * inv * u * o.cy + u * u * o.ey;

        // Leave pixel shimmer trail along arc
        o.trailAccum += dt;
        if (o.trailAccum >= 0.018) {
          o.trailAccum = 0;
          this.particles.push({
            x: ox + (Math.random() - 0.5) * 4,
            y: oy + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.5) * 18,
            g: 25,
            size: Math.random() < 0.4 ? 3 : 2,
            color: Math.random() < 0.35 ? "#ffffff" : o.color,
            life: 0.24 + Math.random() * 0.14,
            maxLife: 0.38,
          });
        }

        const sz = o.size;
        const rx = Math.round(ox - sz * 0.5);
        const ry = Math.round(oy - sz * 0.5);
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = o.color;
        ctx.fillRect(rx - 3, ry - 3, sz + 6, sz + 6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = o.color;
        ctx.fillRect(rx, ry, sz, sz);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rx + 2, ry + 2, Math.max(2, sz - 4), Math.max(2, sz - 4));
      }

      // Floating profit & event texts
      ctx.globalAlpha = 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.life -= dt;
        if (f.life <= 0) {
          this.floats.splice(i, 1);
          continue;
        }
        f.y += f.vy * dt;
        f.vy *= 0.97;
        const alpha = Math.max(0, Math.min(1, f.life / 0.35));
        ctx.globalAlpha = alpha;
        ctx.font = f.big
          ? '900 16px "Consolas", "Microsoft YaHei", sans-serif'
          : '800 13px "Consolas", "Microsoft YaHei", sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#080b11";
        ctx.strokeText(f.text, Math.round(f.x), Math.round(f.y));
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
      }
      ctx.globalAlpha = 1;
    },
  };

  // ========================================================================
  // 2.5D LIVING PHYSICAL WORKBENCH ENGINE (SpriteCache + Stage25D)
  // High-Craft 128px Machine Sprites + 96px Stones/Jades + 1.0s Conveyors
  // + Overhead Mechanical Gantry Claw (Raw Tray -> Lathe) + Chute Drops!
  // ========================================================================

  const SpriteCache = {
    map: new Map(),
    get(keyOrUri) {
      if (!keyOrUri || typeof Image === "undefined") return null;
      const uri = String(keyOrUri).startsWith("data:") ? keyOrUri : asset(keyOrUri);
      if (!uri) return null;
      let rec = this.map.get(uri);
      if (!rec) {
        const img = new Image();
        rec = { img, ready: false };
        img.onload = () => { rec.ready = true; };
        img.src = uri;
        if (img.complete && img.naturalWidth > 0) rec.ready = true;
        this.map.set(uri, rec);
      }
      return rec.ready && rec.img.naturalWidth > 0 ? rec.img : null;
    },
  };

  function hashUidFloat(str, salt) {
    let h = (2166136261 ^ (salt || 0)) >>> 0;
    const s = String(str || "item");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return (h % 10000) / 10000;
  }

  // Clipped Organic Voronoi Polygon Partitioner for Multi-Window Stone Crust (N = 2..10 irregular regions!)
  const STONE_PATCH_CACHE = new Map();
  function clipPolyHalfPlane(poly, px, py, nx, ny) {
    const out = [];
    const n = poly.length;
    if (!n) return out;
    for (let i = 0; i < n; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % n];
      const da = (a.x - px) * nx + (a.y - py) * ny;
      const db = (b.x - px) * nx + (b.y - py) * ny;
      if (da >= 0) out.push(a);
      if ((da >= 0 && db < 0) || (da < 0 && db >= 0)) {
        const t = da / (da - db);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return out;
  }

  function getStonePatchCells(seedKey, count, radius) {
    const cnt = Math.max(2, Math.min(12, Math.round(count || 10)));
    const rKey = Math.round(radius || 18);
    const cacheKey = `${seedKey}|${cnt}|${rKey}`;
    const hit = STONE_PATCH_CACHE.get(cacheKey);
    if (hit) return hit;

    // 1. Irregular natural rock silhouette contour (slightly flatter base, jagged perimeter)
    const contour = [];
    const verts = 12;
    for (let k = 0; k < verts; k++) {
      const ang = (k / verts) * Math.PI * 2 + (hashUidFloat(seedKey, 100 + k) - 0.5) * 0.16;
      const radScale = 0.74 + hashUidFloat(seedKey, 200 + k) * 0.22;
      const rx = Math.cos(ang) * rKey * radScale;
      let ry = Math.sin(ang) * rKey * radScale * 0.88;
      if (ry > rKey * 0.62) ry = rKey * 0.62;
      contour.push({ x: rx, y: ry });
    }

    // 2. Well-distributed organic jittered seed points inside contour
    const seeds = [];
    const golden = 2.39996323;
    const baseAngle = hashUidFloat(seedKey, 31) * Math.PI * 2;
    for (let i = 0; i < cnt; i++) {
      const dist = rKey * 0.58 * Math.sqrt((i + 0.45) / cnt);
      const ang = baseAngle + i * golden + (hashUidFloat(seedKey, 300 + i) - 0.5) * 0.55;
      seeds.push({
        x: Math.cos(ang) * dist + (hashUidFloat(seedKey, 400 + i) - 0.5) * (rKey * 0.14),
        y: Math.sin(ang) * dist * 0.84 + (hashUidFloat(seedKey, 500 + i) - 0.5) * (rKey * 0.12),
      });
    }

    // 3. Exact clipped Voronoi cell per seed + 10% inward crust-seam bevel
    const cells = [];
    for (let i = 0; i < cnt; i++) {
      let poly = contour.slice();
      const si = seeds[i];
      for (let j = 0; j < cnt; j++) {
        if (i === j || poly.length < 3) continue;
        const sj = seeds[j];
        const mx = (si.x + sj.x) * 0.5;
        const my = (si.y + sj.y) * 0.5;
        poly = clipPolyHalfPlane(poly, mx, my, si.x - sj.x, si.y - sj.y);
      }
      if (poly.length >= 3) {
        let cx = 0, cy = 0;
        for (let k = 0; k < poly.length; k++) { cx += poly[k].x; cy += poly[k].y; }
        cx /= poly.length;
        cy /= poly.length;
        const inset = poly.map((p) => ({
          x: cx + (p.x - cx) * 0.88,
          y: cy + (p.y - cy) * 0.88,
        }));
        cells.push({ poly: inset, cx, cy });
      } else {
        cells.push({ poly: [], cx: si.x, cy: si.y });
      }
    }

    if (STONE_PATCH_CACHE.size > 96) {
      STONE_PATCH_CACHE.clear();
    }
    STONE_PATCH_CACHE.set(cacheKey, cells);
    return cells;
  }

  const Stage25D = {
    canvas: null,
    ctx: null,
    wrapEl: null,
    stageEl: null,
    w: 960,
    h: 420,
    dpr: 1,
    t: 0,
    transits: [], // { kind: "belt1"|"belt2"|"clawLift"|"finDrop", p, dur, ... }
    steams: [],
    hitBoxes: [], // { type: "st1"|"st2"|"st3"|"st3Mode"|"st3Locked", idx, x, y, w, h }
    stationCoords: { 1: [], 2: [], 3: [] }, // cached canvas-space centers
    hoverKey: "",

    attach(canvas, wrapEl, stageEl) {
      this.canvas = canvas;
      this.wrapEl = wrapEl;
      this.stageEl = stageEl;
      if (!canvas) return;
      this.ctx = canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },

    resize() {
      if (!this.canvas || !this.wrapEl) return;
      const r = this.wrapEl.getBoundingClientRect();
      this.w = Math.max(360, Math.floor(r.width || 960));
      this.h = Math.max(220, Math.floor(r.height || 400));
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
      }
    },

    pushTransit(ev) {
      if (!ev) return;
      if (this.transits.length > 18) this.transits.shift();
      this.transits.push(Object.assign({ p: 0, dur: ev.duration || 1.0 }, ev));
    },

    getStationStagePos(stationNum, slotIdx) {
      const c = this.stationCoords[stationNum] && this.stationCoords[stationNum][slotIdx || 0];
      if (!c || !this.canvas || !this.stageEl) return null;
      const cr = this.canvas.getBoundingClientRect();
      const sr = this.stageEl.getBoundingClientRect();
      return {
        x: (cr.left - sr.left) + c.x,
        y: (cr.top - sr.top) + c.y,
      };
    },

    hitTest(clientX, clientY) {
      if (!this.canvas) return null;
      const r = this.canvas.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      for (let i = this.hitBoxes.length - 1; i >= 0; i--) {
        const hb = this.hitBoxes[i];
        if (x >= hb.x && x <= hb.x + hb.w && y >= hb.y && y <= hb.y + hb.h) {
          return Object.assign({ cx: x, cy: y, normX: x / Math.max(1, r.width), normY: y / Math.max(1, r.height) }, hb);
        }
      }
      return null;
    },

    drawGear(ctx, cx, cy, r, rot, fill, hi) {
      const x = Math.round(cx), y = Math.round(cy);
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const a = rot + (i * Math.PI) / 4;
        const tx = Math.round(x + Math.cos(a) * (r + 2));
        const ty = Math.round(y + Math.sin(a) * (r + 2));
        ctx.fillStyle = "#100c09";
        ctx.fillRect(tx - 2, ty - 2, 5, 5);
        ctx.fillStyle = fill;
        ctx.fillRect(tx - 1, ty - 1, 3, 3);
      }
      ctx.fillStyle = "#100c09";
      ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fill;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hi || "#fef08a";
      ctx.fillRect(x - Math.max(1, Math.round(r * 0.45)), y - Math.max(1, Math.round(r * 0.45)), Math.max(2, Math.round(r * 0.8)), 2);
      ctx.fillStyle = "#100c09";
      ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.restore();
    },

    drawBelt(ctx, x1, x2, cy, t, isEra2, active) {
      const lx = Math.round(x1), rx = Math.round(x2), y = Math.round(cy);
      const bw = Math.max(24, rx - lx);
      const bh = 24;
      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.42)";
      ctx.fillRect(lx, y + 11, bw, 7);
      // 2.5D Outer steel frame + extruded front wall
      ctx.fillStyle = "#0b0908";
      ctx.fillRect(lx - 1, y - 13, bw + 2, bh + 9);
      ctx.fillStyle = isEra2 ? "#152340" : "#261c14";
      ctx.fillRect(lx, y + 10, bw, 5);
      ctx.fillStyle = isEra2 ? "#253a66" : "#443628";
      ctx.fillRect(lx, y - 12, bw, bh);
      // Top bevel rail
      ctx.fillStyle = isEra2 ? "#5987cc" : "#7d6448";
      ctx.fillRect(lx, y - 12, bw, 2);
      // Recessed dark rubber tread track
      ctx.fillStyle = "#11131a";
      ctx.fillRect(lx + 3, y - 8, bw - 6, 16);
      // Scrolling ribbed belt slats (strictly left -> right)
      const spd = active ? 56 : 20;
      const shift = Math.floor((t * spd) % 14);
      ctx.fillStyle = isEra2 ? (active ? "#38bdf8" : "#2b4a7a") : (active ? "#b89660" : "#6b5a47");
      for (let sx = lx + 5 + shift; sx < rx - 5; sx += 14) {
        ctx.fillRect(sx, y - 6, 4, 12);
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.fillRect(sx, y - 6, 1, 12);
        ctx.fillStyle = isEra2 ? (active ? "#38bdf8" : "#2b4a7a") : (active ? "#b89660" : "#6b5a47");
      }
      // Left & right turning 8-tooth drive rollers
      const rot = t * (active ? 6.5 : 2.0);
      this.drawGear(ctx, lx + 4, y, 5, rot, isEra2 ? "#38bdf8" : "#d4a246", "#ffffff");
      this.drawGear(ctx, rx - 4, y, 5, rot, isEra2 ? "#38bdf8" : "#d4a246", "#ffffff");
    },

    drawMicroBar(ctx, x, y, w, h, frac, fillCol, text) {
      const rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
      ctx.fillStyle = "rgba(8,10,14,0.88)";
      ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
      ctx.fillStyle = "#1d2430";
      ctx.fillRect(rx, ry, rw, rh);
      const fw = Math.max(0, Math.min(rw, Math.round(rw * Math.max(0, Math.min(1, frac)))));
      if (fw > 0) {
        ctx.fillStyle = fillCol;
        ctx.fillRect(rx, ry, fw, rh);
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(rx, ry, fw, Math.max(1, Math.floor(rh * 0.35)));
      }
      if (text) {
        ctx.font = '700 10px "Consolas", "Microsoft YaHei", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#080a0f";
        ctx.fillText(text, rx + rw * 0.5 + 1, ry + rh * 0.5 + 1);
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(text, rx + rw * 0.5, ry + rh * 0.5);
      }
    },

    drawPillTag(ctx, cx, cy, text, bg, border, txtCol) {
      ctx.font = '700 11px "Microsoft YaHei", "Consolas", sans-serif';
      const tw = Math.ceil(ctx.measureText(text).width);
      const pw = tw + 14;
      const ph = 19;
      const rx = Math.round(cx - pw * 0.5);
      const ry = Math.round(cy - ph * 0.5);
      ctx.fillStyle = bg || "rgba(15,12,9,0.9)";
      ctx.fillRect(rx, ry, pw, ph);
      ctx.strokeStyle = border || "#5e4b35";
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, pw - 1, ph - 1);
      ctx.fillStyle = txtCol || "#f3ede2";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, Math.round(cx), Math.round(cy) + 0.5);
      return { x: rx, y: ry, w: pw, h: ph };
    },

    drawSpriteCentered(ctx, img, cx, cy, size, alpha) {
      if (!img) return;
      ctx.save();
      if (alpha != null) ctx.globalAlpha = alpha;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, Math.round(cx - size * 0.5), Math.round(cy - size * 0.5), Math.round(size), Math.round(size));
      ctx.restore();
    },

    drawStonePatches(ctx, cx, cy, stoneSz, seedKey, patchCount, openedPatches, showOutlineHint, activePatchIdx) {
      const radius = Math.max(10, stoneSz * 0.41);
      const cells = getStonePatchCells(seedKey || "stone", patchCount || 10, radius);
      const openedMap = new Map();
      if (Array.isArray(openedPatches)) {
        for (let i = 0; i < openedPatches.length; i++) {
          const p = openedPatches[i];
          if (p && p.patchIdx != null) openedMap.set(p.patchIdx, p);
        }
      }

      ctx.save();
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell || cell.poly.length < 3) continue;
        const rev = openedMap.get(i);
        if (!rev && !showOutlineHint) continue;

        ctx.beginPath();
        ctx.moveTo(cx + cell.poly[0].x, cy + cell.poly[0].y);
        for (let k = 1; k < cell.poly.length; k++) {
          ctx.lineTo(cx + cell.poly[k].x, cy + cell.poly[k].y);
        }
        ctx.closePath();

        if (rev) {
          ctx.fillStyle = rev.color || "#34d399";
          ctx.globalAlpha = 0.88;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "rgba(8, 12, 10, 0.82)";
          ctx.lineWidth = 1.25;
          ctx.stroke();
          // Crystalline jade specular highlight inside the irregular peeled patch
          ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
          ctx.beginPath();
          ctx.arc(cx + cell.cx - 1.5, cy + cell.cy - 1.5, Math.max(1.2, radius * 0.085), 0, Math.PI * 2);
          ctx.fill();
        } else if (showOutlineHint) {
          ctx.strokeStyle = i === activePatchIdx ? "rgba(253, 224, 71, 0.52)" : "rgba(255, 255, 255, 0.13)";
          ctx.lineWidth = i === activePatchIdx ? 1.2 : 0.75;
          ctx.stroke();
        }
      }
      ctx.restore();

      const targetCell = cells[Math.max(0, Math.min(cells.length - 1, activePatchIdx || 0))];
      return targetCell ? { x: cx + targetCell.cx, y: cy + targetCell.cy } : { x: cx, y: cy };
    },

    updateAndDraw(dt, state, stats) {
      if (!this.ctx || !this.wrapEl || !state) return;
      if (UI.bossActive || UI.activeSysModal) return;

      // Auto-sync canvas size if container height changed (e.g. trays toggled or sidebar collapsed)
      const wr = this.wrapEl.getBoundingClientRect();
      if (Math.abs(wr.width - this.w) > 2 || Math.abs(wr.height - this.h) > 2) {
        this.resize();
      }

      const ctx = this.ctx;
      const W = this.w;
      const H = this.h;
      this.t += dt;
      const t = this.t;
      const isEra2 = (state.era || 1) >= 2;
      const isEra3 = (state.era || 1) >= 3;
      const redEyeOn = !!(state.redEye && state.redEye.active);
      const canXray = hasSpaceGem(state);
      const isXrayMode = canXray && UI.windowMode === "xray";

      this.hitBoxes = [];
      this.stationCoords = { 1: [], 2: [], 3: [] };

      // 1. 2.5D WORKSHOP TABLETOP / TITANIUM SPACE DECK BACKGROUND
      ctx.clearRect(0, 0, W, H);
      if (isEra2) {
        const bgImg = SpriteCache.get("Art/v3/bg_space_station");
        ctx.fillStyle = "#090f1f";
        ctx.fillRect(0, 0, W, H);
        if (bgImg) {
          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.drawImage(bgImg, 0, 0, W, H);
          ctx.restore();
        }
        // Subtle 2.5D titanium deck panel lines + blueprint grid
        ctx.strokeStyle = "rgba(56,189,248,0.08)";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 36) {
          ctx.beginPath(); ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, H); ctx.stroke();
        }
        for (let gy = 0; gy < H; gy += 36) {
          ctx.beginPath(); ctx.moveTo(0, gy + 0.5); ctx.lineTo(W, gy + 0.5); ctx.stroke();
        }
      } else {
        // Warm dark ebony timber workbench planks + subtle bg_workbench texture
        ctx.fillStyle = "#1d140d";
        ctx.fillRect(0, 0, W, H);
        for (let py = 0; py < H; py += 28) {
          ctx.fillStyle = (py / 28) % 2 === 0 ? "#231810" : "#1c130c";
          ctx.fillRect(0, py, W, 27);
          ctx.fillStyle = "#120c07";
          ctx.fillRect(0, py + 27, W, 1);
        }
        const bgImg = SpriteCache.get("Art/Backgrounds/bg_workbench");
        if (bgImg) {
          ctx.save();
          ctx.globalAlpha = 0.16;
          ctx.drawImage(bgImg, 0, 0, W, H);
          ctx.restore();
        }
        // Warm overhead workshop lantern spotlight pool
        const lg = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.44, Math.max(W, H) * 0.62);
        lg.addColorStop(0, "rgba(252,211,77,0.12)");
        lg.addColorStop(0.6, "rgba(0,0,0,0.06)");
        lg.addColorStop(1, "rgba(0,0,0,0.44)");
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, W, H);
      }

      // Overhead brass/titanium rail beam for the Mechanical Gantry Claw (spanning Raw Tray -> Station 3)
      const railY = 14;
      ctx.fillStyle = isEra2 ? "#14203b" : "#2c2015";
      ctx.fillRect(16, railY - 4, W - 32, 8);
      ctx.fillStyle = isEra2 ? "#476ea8" : "#80623c";
      ctx.fillRect(16, railY - 4, W - 32, 2);
      ctx.fillStyle = "#0a0806";
      ctx.fillRect(16, railY + 4, W - 32, 2);

      // Compute 1..3 parallel 2.5D lanes
      const activeWin = stats.activeWindowSlots || 1;
      const activeCut = stats.activeCutSlots || 1;
      const polishTierLv = (state.techLevels && state.techLevels.tech_polish_tier) || 0;
      const activePol = polishTierLv > 0 ? (stats.activePolishSlots || 1) : 0;
      const laneCount = Math.max(1, Math.min(3, Math.max(activeWin, activeCut, activePol)));

      const X1 = Math.round(W * 0.17);
      const X2 = Math.round(W * 0.50);
      const X3 = Math.round(W * 0.83);
      const padTop = 34;
      const padBot = 26;
      const availH = Math.max(140, H - padTop - padBot);
      const laneStep = availH / laneCount;
      const machSize = Math.max(82, Math.min(138, Math.floor(Math.min(laneStep * 0.84, W * 0.155))));
      const halfM = machSize * 0.5;

      const cutterTier = Math.min(5, 1 + ((state.techLevels && state.techLevels.tech_cutter_tier) || 0));
      const cutterSpr = SpriteCache.get(`Art/v3/mech_st2_lv${cutterTier}`);
      const st1Spr = SpriteCache.get(isXrayMode ? "Art/v3/mech_st1_xray" : "Art/v3/mech_st1_grinder");
      const st3Spr = polishTierLv > 0 ? SpriteCache.get(`Art/v3/mech_st3_lv${Math.min(4, polishTierLv)}`) : null;
      const selStone = stoneById(state.selectedStoneId);
      const selPrice = selStone && typeof getEngine().getStoneDiscountedPrice === "function"
        ? getEngine().getStoneDiscountedPrice(selStone.id)
        : (selStone ? selStone.price : 5);

      const hasBelt1Transit = (state.cutSlots || []).some((c) => c && c.stoneId && (c.transitRemaining || 0) > 0);
      const hasBelt2Transit =
        (state.polishSlots || []).some((p) => p && p.rawItem && (p.transitRemaining || 0) > 0 && p.transitKind === "belt2") ||
        (Array.isArray(state.inTransitRaw) && state.inTransitRaw.length > 0);
      const belt1Active = hasBelt1Transit || (state.windowSlots || []).some(Boolean);
      const belt2Active = hasBelt2Transit || (state.polishSlots || []).some(Boolean);

      // 2. DRAW EACH 2.5D ASSEMBLY LANE
      for (let i = 0; i < laneCount; i++) {
        const ly = Math.round(padTop + laneStep * (i + 0.5) - 4);
        const bedY = Math.round(ly + machSize * 0.11); // exact stone/jade resting center inside 128px machine sprites!

        this.stationCoords[1][i] = { x: X1, y: bedY };
        this.stationCoords[2][i] = { x: X2, y: bedY };
        this.stationCoords[3][i] = { x: X3, y: bedY };

        // Conveyors A & B behind the machines
        if (i < activeWin || i < activeCut) {
          this.drawBelt(ctx, X1 + halfM * 0.72, X2 - halfM * 0.72, bedY + 2, t, isEra2, belt1Active);
        }
        if (i < activeCut || i < activePol) {
          this.drawBelt(ctx, X2 + halfM * 0.72, X3 - halfM * 0.72, bedY + 2, t, isEra2, belt2Active);
        }

        // ---- STATION 1: GRINDING WHEEL WINDOW BENCH / X-RAY ARCH ----
        if (i < activeWin) {
          const ws = state.windowSlots && state.windowSlots[i];
          const isHover1 = this.hoverKey === `st1:${i}`;
          const isSelected1 = UI.selectedSt1Slot === i;

          // Grounded 2.5D shadow under machine
          ctx.fillStyle = "rgba(0,0,0,0.42)";
          ctx.fillRect(Math.round(X1 - halfM * 0.8), Math.round(ly + halfM * 0.72), Math.round(machSize * 0.8), 10);

          if (isSelected1 || isHover1) {
            ctx.save();
            ctx.strokeStyle = isSelected1 ? "#fde047" : "rgba(252,211,77,0.55)";
            ctx.lineWidth = isSelected1 ? 2 : 1.5;
            ctx.strokeRect(Math.round(X1 - halfM), Math.round(ly - halfM * 0.85), Math.round(machSize), Math.round(machSize * 0.92));
            ctx.restore();
          }

          this.drawSpriteCentered(ctx, st1Spr, X1, ly, machSize);

          if (!ws) {
            // Empty stone clamp bed: click right on machine to buy!
            const canBuy = (state.cash || 0) >= selPrice;
            const pulse = 0.55 + 0.35 * Math.sin(t * 4 + i);
            ctx.save();
            ctx.globalAlpha = canBuy ? pulse : 0.35;
            ctx.strokeStyle = canBuy ? "#fbbf24" : "#64748b";
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(Math.round(X1 - 22), Math.round(bedY - 16), 44, 30);
            ctx.restore();
            this.drawPillTag(
              ctx,
              X1,
              ly + halfM * 0.72,
              canBuy ? `+ 进货 T${selStone ? selStone.tier : 1} (${fmtCash(selPrice)})` : "现金不足",
              "rgba(18,14,10,0.92)",
              canBuy ? "#d97706" : "#475569",
              canBuy ? "#fef08a" : "#94a3b8"
            );
          } else {
            const stCfg = stoneById(ws.stoneId);
            const stImg = SpriteCache.get(stoneSprite(stCfg, 0));
            const stSz = Math.round(machSize * 0.44);
            this.drawSpriteCentered(ctx, stImg, X1 - 2, bedY - 2, stSz);

            const slotXray = canXray && (ws.mode === "xray" || isXrayMode);
            let grindTarget = { x: X1 - 2, y: bedY - 2 };

            // Irregular multi-patch Voronoi window regions matching required window count!
            if (!slotXray && !ws.xrayDone) {
              const pCount = ws.patchCount || Math.max(2, Math.ceil(100 / Math.max(5, stats.windowInfoStep || 10)));
              let patches = Array.isArray(ws.openedPatches) ? ws.openedPatches : [];
              // Backward compat for old saves opened before v5.1 patch tracking
              if (!patches.length && (ws.windowsOpened || 0) > 0 && Array.isArray(ws.clues) && ws.clues.length) {
                patches = ws.clues.slice(0, pCount).map((c, idxP) => ({ patchIdx: idxP, color: c.color || "#34d399" }));
              }
              const showHint = isHover1 || isSelected1 || ws.working || patches.length > 0;
              grindTarget = this.drawStonePatches(
                ctx,
                X1 - 2,
                bedY - 2,
                stSz,
                ws.uid || ws.stoneId,
                pCount,
                patches,
                showHint,
                ws.activePatchIdx != null ? ws.activePatchIdx : patches.length
              );
            }

            // Live animated grinding wheel targeting the EXACT next irregular patch OR X-ray scan curtain!
            if (ws.working) {
              if (slotXray) {
                const scanY = bedY - 16 + Math.sin(t * 7) * 14;
                ctx.fillStyle = "rgba(56,189,248,0.28)";
                ctx.fillRect(Math.round(X1 - halfM * 0.62), Math.round(scanY - 5), Math.round(machSize * 0.62), 10);
                ctx.fillStyle = "#e0f2fe";
                ctx.fillRect(Math.round(X1 - halfM * 0.62), Math.round(scanY), Math.round(machSize * 0.62), 2);
              } else {
                const gx = grindTarget.x + Math.sin(t * 26) * 3.5;
                const gy = grindTarget.y - 4 + Math.cos(t * 20) * 2.2;
                this.drawGear(ctx, gx, gy, 7, t * 24, "#cbd5e1", "#ffffff");
                ctx.fillStyle = "#fde047";
                ctx.fillRect(Math.round(gx - 2), Math.round(gy + 5), 5, 2);
              }
            }

            if (ws.gemIntercepted) {
              const rPulse = 22 + Math.sin(t * 9) * 4;
              ctx.strokeStyle = "#f472b6";
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.arc(X1, bedY - 2, rPulse, 0, Math.PI * 2); ctx.stroke();
            }

            // Micro progress bar & status tag below machine
            const barW = Math.round(machSize * 0.88);
            const prog = ws.working ? (ws.progress || 0) : ((ws.infoPct || 0) / 100);
            const barCol = ws.gemIntercepted ? "#f472b6" : (slotXray ? "#38bdf8" : "#eab308");
            const barTxt = ws.gemIntercepted
              ? "★ 捕获太初圣玉!"
              : (ws.working ? (slotXray ? `透视 ${Math.round(prog * 100)}%` : `砂轮擦窗 ${Math.round(prog * 100)}%`) : `探明 ${Math.round(ws.infoPct || 0)}% · 点此操作`);
            this.drawMicroBar(ctx, X1 - barW * 0.5, ly + halfM * 0.60, barW, 14, prog, barCol, barTxt);

            if (ws.xrayDone || (ws.windowsOpened || 0) > 0) {
              const tagTxt = ws.gemIntercepted
                ? "点击送切亲手开箱!"
                : `半明 ${fmtCash(ws.semiOffer || 0)}${ws.lockedManual ? " 🔒" : ""}`;
              this.drawPillTag(ctx, X1, ly + halfM * 0.82, tagTxt, "rgba(14,18,26,0.92)", ws.gemIntercepted ? "#f472b6" : "#34d399", ws.gemIntercepted ? "#fbcfe8" : "#6ee7b7");
            }
          }

          this.hitBoxes.push({ type: "st1", idx: i, x: X1 - halfM, y: ly - halfM * 0.9, w: machSize, h: machSize * 1.15 });
        }

        // ---- STATION 2: 5-TIER DISTINCT CUTTER MACHINE (STRICTLY WAITS UNTIL BELT A ARRIVES!) ----
        if (i < activeCut) {
          const cs = state.cutSlots && state.cutSlots[i];
          const inBelt1 = !!(cs && cs.stoneId && (cs.transitRemaining || 0) > 0);
          const arrived = !!(cs && cs.stoneId && !inBelt1);
          const jammed = !!(cs && ((cs.durability || 0) <= 0 || cs.repairing));
          const holding = arrived && !jammed && (UI.heldCutterSlots.has(i) || (cs.manualBoostPulseSec || 0) > 0);
          const isHover2 = this.hoverKey === `st2:${i}`;

          ctx.fillStyle = "rgba(0,0,0,0.44)";
          ctx.fillRect(Math.round(X2 - halfM * 0.82), Math.round(ly + halfM * 0.72), Math.round(machSize * 0.82), 10);

          if (holding) {
            ctx.save();
            ctx.strokeStyle = redEyeOn ? "#ef4444" : "#fde047";
            ctx.lineWidth = 3;
            ctx.shadowColor = redEyeOn ? "#ef4444" : "#f59e0b";
            ctx.shadowBlur = 14;
            ctx.strokeRect(Math.round(X2 - halfM - 2), Math.round(ly - halfM * 0.85), Math.round(machSize + 4), Math.round(machSize * 0.96));
            ctx.restore();
          } else if (isHover2 && (arrived || jammed)) {
            ctx.strokeStyle = "rgba(252,211,77,0.5)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(Math.round(X2 - halfM), Math.round(ly - halfM * 0.85), Math.round(machSize), Math.round(machSize * 0.92));
          }

          this.drawSpriteCentered(ctx, cutterSpr, X2, ly, machSize);

          if (arrived) {
            const hpMax = Math.max(1, cs.hpMax || 1);
            const hpCur = Math.max(0, cs.hpCur || 0);
            const cutProg = 1 - hpCur / hpMax;
            const dmgStage = Math.min(4, Math.max(0, Math.floor(cutProg * 5)));
            const stCfg = stoneById(cs.stoneId);
            const stImg = SpriteCache.get(stoneSprite(stCfg, dmgStage));
            const stSz = Math.round(machSize * 0.44);
            const vibX = !jammed ? Math.sin(t * (holding ? 62 : 28) + i) * (holding ? 1.8 : 0.7) : 0;
            this.drawSpriteCentered(ctx, stImg, X2 + vibX, bedY - 2, stSz);

            if (!jammed) {
              const spd = holding ? 2.6 : 1.0;
              const bladeY = Math.round(bedY - stSz * 0.34 + stSz * 0.68 * cutProg);
              if (cutterTier === 1) {
                const stroke = Math.sin(t * 16 * spd) * 10;
                ctx.fillStyle = "#100c08";
                ctx.fillRect(Math.round(X2 - halfM * 0.62 + stroke), bladeY - 2, Math.round(machSize * 0.62), 5);
                ctx.fillStyle = holding ? "#fde047" : "#e2e8f0";
                ctx.fillRect(Math.round(X2 - halfM * 0.6 + stroke), bladeY - 1, Math.round(machSize * 0.6), 2);
              } else if (cutterTier === 2) {
                this.drawGear(ctx, X2 + Math.sin(t * 7 * spd) * 4, bladeY, 12, t * 20 * spd, "#e2e8f0", "#ffffff");
              } else if (cutterTier === 3) {
                const wy = bladeY + Math.sin(t * 48) * 1;
                ctx.fillStyle = holding ? "#fde047" : "#7dd3fc";
                ctx.fillRect(Math.round(X2 - halfM * 0.74), Math.round(wy), Math.round(machSize * 0.74), 2);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(Math.round(X2 - 12), Math.round(wy), 24, 1);
              } else if (cutterTier === 4) {
                for (let w = -1; w <= 1; w++) {
                  const wy = bladeY + w * 6 + Math.sin(t * 44 + w) * 0.8;
                  ctx.fillStyle = holding ? "#fde047" : "#38bdf8";
                  ctx.fillRect(Math.round(X2 - halfM * 0.76), Math.round(wy), Math.round(machSize * 0.76), 2);
                }
              } else {
                const aimX = X2 + Math.sin(t * 12 * spd) * 9;
                const aimY = bladeY;
                ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = holding ? 3.5 : 2.2;
                ctx.beginPath(); ctx.moveTo(X2 - halfM * 0.54, ly - halfM * 0.42); ctx.lineTo(aimX, aimY); ctx.stroke();
                ctx.strokeStyle = "#e879f9"; ctx.lineWidth = holding ? 3.5 : 2.2;
                ctx.beginPath(); ctx.moveTo(X2 + halfM * 0.54, ly - halfM * 0.42); ctx.lineTo(aimX, aimY); ctx.stroke();
                ctx.fillStyle = "#ffffff";
                ctx.beginPath(); ctx.arc(aimX, aimY, holding ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
              }
            }

            const barW = Math.round(machSize * 0.90);
            this.drawMicroBar(
              ctx,
              X2 - barW * 0.5,
              ly + halfM * 0.56,
              barW,
              14,
              cutProg,
              holding ? (redEyeOn ? "#ef4444" : "#fbbf24") : "#f97316",
              holding ? "⚡ 加速切割 ×2.5!" : `${fmtNum(hpCur)} / ${fmtNum(hpMax)}`
            );
            const durFrac = (cs.durability || 0) / Math.max(1, cs.maxDurability || 1);
            this.drawMicroBar(
              ctx,
              X2 - barW * 0.5,
              ly + halfM * 0.74,
              barW,
              8,
              cs.repairing ? (cs.repairProg || 0) : durFrac,
              cs.repairing ? "#38bdf8" : (durFrac <= 0.25 ? "#ef4444" : "#22d3ee"),
              ""
            );
          }

          if (jammed) {
            if (this.steams.length < 28 && Math.random() < 0.3) {
              this.steams.push({
                x: X2 + (Math.random() - 0.5) * 34,
                y: ly - 6,
                vy: -24 - Math.random() * 16,
                sz: Math.random() < 0.5 ? 6 : 4,
                life: 0.75 + Math.random() * 0.4,
              });
            }
            this.drawPillTag(
              ctx,
              X2,
              ly - halfM * 0.55,
              `⚡ 点此瞬间冷却 (${Math.round(((cs && cs.repairProg) || 0) * 100)}%)`,
              "rgba(120,53,15,0.94)",
              "#fbbf24",
              "#fef08a"
            );
          } else if (inBelt1) {
            this.drawPillTag(ctx, X2, ly + halfM * 0.68, `传送入料中...`, "rgba(18,22,30,0.88)", "#d97706", "#fde68a");
          } else if (!arrived) {
            this.drawPillTag(ctx, X2, ly + halfM * 0.68, `线切工位 #${i + 1} · 待机`, "rgba(15,12,9,0.82)", "#475569", "#94a3b8");
          }

          this.hitBoxes.push({ type: "st2", idx: i, x: X2 - halfM, y: ly - halfM * 0.9, w: machSize, h: machSize * 1.15 });
        }

        // ---- STATION 3: 4-TIER DISTINCT CARVING / POLISHING LATHE (STRICTLY WAITS UNTIL BELT/CLAW ARRIVES!) ----
        if (polishTierLv <= 0 && i === 0) {
          const bw = Math.round(machSize * 1.15);
          const bh = Math.round(machSize * 0.92);
          ctx.save();
          ctx.fillStyle = "rgba(14,18,28,0.68)";
          ctx.fillRect(Math.round(X3 - bw * 0.5), Math.round(ly - bh * 0.5), bw, bh);
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(Math.round(X3 - bw * 0.5), Math.round(ly - bh * 0.5), bw, bh);
          ctx.restore();
          this.drawPillTag(ctx, X3, ly - 10, "🛠️ 加工机床施工位", "rgba(24,18,12,0.92)", "#92400e", "#fcd34d");
          this.drawPillTag(ctx, X3, ly + 16, "点击前往科技树解锁 ➔", "rgba(180,83,9,0.92)", "#fbbf24", "#ffffff");
          this.hitBoxes.push({ type: "st3Locked", idx: 0, x: X3 - bw * 0.5, y: ly - bh * 0.5, w: bw, h: bh });
        } else if (polishTierLv > 0 && i < activePol) {
          const ps = state.polishSlots && state.polishSlots[i];
          const inPolTransit = !!(ps && ps.rawItem && (ps.transitRemaining || 0) > 0);
          const polArrived = !!(ps && ps.rawItem && !inPolTransit);
          const slotModes = Array.isArray(state.polishSlotModes) ? state.polishSlotModes : ["master", "master", "master"];
          const slotMode = slotModes[i] === "fast" ? "fast" : "master";

          ctx.fillStyle = "rgba(0,0,0,0.42)";
          ctx.fillRect(Math.round(X3 - halfM * 0.8), Math.round(ly + halfM * 0.72), Math.round(machSize * 0.8), 10);

          this.drawSpriteCentered(ctx, st3Spr, X3, ly, machSize);

          if (polArrived) {
            const prog = Math.max(0, Math.min(1, ps.progress || 0));
            const rawImg = SpriteCache.get(ps.rawItem.sprite || "Art/Jades/drop_imperial");
            const craftT = ps.targetPolishTier || polishTierLv || 1;
            const craftImg = SpriteCache.get(getProductSprite(craftT, ps.rawItem.sprite));
            const itemSz = Math.round(machSize * 0.42);
            const bob = polishTierLv >= 4 ? Math.sin(t * 4.5) * 4 - 8 : 0;

            const craftAlpha = Math.max(0, Math.min(1, (prog - 0.1) / 0.55));
            this.drawSpriteCentered(ctx, rawImg, X3, bedY - 2 + bob, itemSz, Math.max(0.05, 1 - craftAlpha * 0.95));
            if (craftAlpha > 0.02) {
              this.drawSpriteCentered(ctx, craftImg, X3, bedY - 2 + bob, itemSz, craftAlpha);
            }

            if (polishTierLv === 1) {
              this.drawGear(ctx, X3 - halfM * 0.25, bedY - 6, 10, t * 14, "#cbd5e1", "#ffffff");
            } else if (polishTierLv === 2) {
              this.drawGear(ctx, X3 - halfM * 0.34, bedY - 2, 7, t * 18, "#e2e8f0", "#ffffff");
            } else if (polishTierLv === 3) {
              const spX = X3 + Math.cos(t * 10) * 14;
              const spY = bedY - 12 + Math.sin(t * 14) * 5;
              ctx.fillStyle = "#fde047";
              ctx.beginPath(); ctx.arc(spX, spY, 3.5, 0, Math.PI * 2); ctx.fill();
            } else {
              const pylons = [[X3 - halfM * 0.6, ly - halfM * 0.3], [X3 + halfM * 0.6, ly - halfM * 0.3], [X3, ly - halfM * 0.62]];
              ctx.strokeStyle = "rgba(232,121,249,0.75)"; ctx.lineWidth = 2;
              pylons.forEach(([px, py]) => {
                ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(X3, bedY - 2 + bob); ctx.stroke();
              });
            }

            const barW = Math.round(machSize * 0.88);
            const rem = Math.max(0, (1 - prog) * (ps.durationSec || 0));
            this.drawMicroBar(ctx, X3 - barW * 0.5, ly + halfM * 0.58, barW, 14, prog, "#10b981", `${Math.round(prog * 100)}% · ${rem.toFixed(1)}s`);
          } else if (inPolTransit) {
            this.drawPillTag(ctx, X3, ly + halfM * 0.60, ps.transitKind === "clawLift" ? "机械爪吊装中..." : "传送进料中...", "rgba(14,24,20,0.88)", "#10b981", "#a7f3d0");
          }

          const mBox = this.drawPillTag(
            ctx,
            X3,
            ly + halfM * 0.82,
            slotMode === "fast" ? "⚡ 快抛 (点切换)" : "✨ 精雕 (点切换)",
            slotMode === "fast" ? "rgba(12,74,110,0.9)" : "rgba(6,78,59,0.92)",
            slotMode === "fast" ? "#38bdf8" : "#34d399",
            slotMode === "fast" ? "#bae6fd" : "#a7f3d0"
          );
          this.hitBoxes.push({ type: "st3Mode", idx: i, x: mBox.x, y: mBox.y, w: mBox.w, h: mBox.h });
        }
      }

      // 3. STATE-LOCKED 1.0s CONVEYOR TRANSITS + OVERHEAD MECHANICAL GANTRY CLAW + CHUTE DROPS!
      // Driven 100% by authoritative engine remaining timers -> ZERO duplicate ghost stones ever!
      const clawImg = SpriteCache.get("Art/v3/mech_gantry_claw");

      // 3a. Belt A: Stones physically riding from Station 1 -> Station 2 (1.0s)
      for (let i = 0; i < activeCut; i++) {
        const cs = state.cutSlots && state.cutSlots[i];
        if (!cs || !cs.stoneId || (cs.transitRemaining || 0) <= 0) continue;
        const p = Math.max(0, Math.min(1, 1 - cs.transitRemaining / Math.max(0.1, cs.transitDuration || 1.0)));
        const a = this.stationCoords[1][Math.min(laneCount - 1, cs.transitFromLane || 0)] || { x: X1, y: H * 0.5 };
        const b = this.stationCoords[2][Math.min(laneCount - 1, i)] || { x: X2, y: H * 0.5 };
        const sx = a.x + halfM * 0.65;
        const ex = b.x - halfM * 0.65;
        const px = sx + (ex - sx) * p;
        const py = a.y + (b.y - a.y) * p - 4;
        const stCfg = stoneById(cs.stoneId);
        const stImg = SpriteCache.get(stoneSprite(stCfg, 0));
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath(); ctx.ellipse(px, py + 14, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
        this.drawSpriteCentered(ctx, stImg, px, py, 42);
        if (Array.isArray(cs.transitOpenedPatches) && cs.transitOpenedPatches.length > 0 && !cs.transitXrayDone) {
          this.drawStonePatches(ctx, px, py, 42, cs.uid || cs.stoneId, cs.transitPatchCount || 10, cs.transitOpenedPatches, false, -1);
        }
      }

      // 3b. Belt B & Overhead Gantry Claw: Raw Jades physically entering Station 3
      for (let i = 0; i < activePol; i++) {
        const ps = state.polishSlots && state.polishSlots[i];
        if (!ps || !ps.rawItem || (ps.transitRemaining || 0) <= 0) continue;
        const p = Math.max(0, Math.min(1, 1 - ps.transitRemaining / Math.max(0.1, ps.transitDuration || 1.0)));
        const jadeImg = SpriteCache.get(ps.rawItem.sprite || "Art/Jades/drop_imperial");
        const dest = this.stationCoords[3][Math.min(laneCount - 1, i)] || { x: X3, y: H * 0.45 };

        if (ps.transitKind === "belt2") {
          const a = this.stationCoords[2][Math.min(laneCount - 1, ps.transitFromLane || 0)] || { x: X2, y: H * 0.5 };
          const sx = a.x + halfM * 0.65;
          const ex = dest.x - halfM * 0.65;
          const px = sx + (ex - sx) * p;
          const py = a.y + (dest.y - a.y) * p - 4;
          ctx.save();
          ctx.fillStyle = ps.rawItem.color || "#34d399";
          ctx.globalAlpha = 0.25;
          ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          this.drawSpriteCentered(ctx, jadeImg, px, py, 36);
        } else {
          // OVERHEAD 2.5D MECHANICAL GANTRY CLAW hoisting raw jade from Bottom Wooden Tray -> Station 3!
          const startX = ps.transitFromX != null
            ? ps.transitFromX
            : Math.round((0.06 + 0.40 * hashUidFloat(ps.transitFromUid || ps.rawItem.uid || "jade", 17)) * W);
          const startY = H - 10;
          const hoistY = Math.min(dest.y - 46, H * 0.25);
          let cx, cy;
          if (p < 0.28) {
            const u = p / 0.28;
            cx = startX;
            cy = startY + (hoistY - startY) * (1 - Math.pow(1 - u, 2));
          } else if (p < 0.78) {
            const u = (p - 0.28) / 0.50;
            const ease = 0.5 - 0.5 * Math.cos(u * Math.PI);
            cx = startX + (dest.x - startX) * ease;
            cy = hoistY;
          } else {
            const u = (p - 0.78) / 0.22;
            cx = dest.x;
            cy = hoistY + (dest.y - 4 - hoistY) * (u * u);
          }
          ctx.fillStyle = isEra2 ? "#38bdf8" : "#d4a246";
          ctx.fillRect(Math.round(cx - 12), railY - 6, 24, 12);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(cx, railY + 6); ctx.lineTo(cx, cy - 20); ctx.stroke();
          this.drawSpriteCentered(ctx, jadeImg, cx, cy + 4, 34);
          this.drawSpriteCentered(ctx, clawImg, cx, cy - 12, 48);
        }
      }

      // 3c. Belt B -> Bottom Raw Wooden Tray (or Auto-Sell off Belt B after exact 1.0s ride!)
      const inTrRaw = Array.isArray(state.inTransitRaw) ? state.inTransitRaw : [];
      for (let i = 0; i < Math.min(18, inTrRaw.length); i++) {
        const tr = inTrRaw[i];
        if (!tr || !tr.item) continue;
        const p = Math.max(0, Math.min(1, 1 - (tr.remaining || 0) / Math.max(0.1, tr.duration || 1.0)));
        const a = this.stationCoords[2][Math.min(laneCount - 1, tr.fromLane || 0)] || { x: X2, y: H * 0.5 };
        const startX = a.x + halfM * 0.58;
        const midX = X2 + (X3 - X2) * 0.46;
        let px, py;
        if (p < 0.56) {
          const u = p / 0.56;
          px = startX + (midX - startX) * u;
          py = a.y - 4;
        } else {
          const u = (p - 0.56) / 0.44;
          const targetX = tr.dest === "sell" ? midX + 18 : Math.round((0.12 + 0.32 * hashUidFloat(tr.uid || "raw", 17)) * W);
          px = midX + (targetX - midX) * u;
          py = a.y - 4 + (H - 8 - (a.y - 4)) * (u * u);
        }
        const jadeImg = SpriteCache.get(tr.item.sprite || "Art/Jades/drop_imperial");
        ctx.save();
        ctx.fillStyle = tr.item.color || "#34d399";
        ctx.globalAlpha = 0.25;
        ctx.beginPath(); ctx.arc(px, py, 17, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        this.drawSpriteCentered(ctx, jadeImg, px, py, 36);
        if (tr.dest === "sell") {
          this.drawPillTag(ctx, px, py - 20, `自动卖 R${tr.item.rarityRank || 1}`, "rgba(24,18,8,0.88)", "#fbbf24", "#fde047");
        }
      }

      // 3d. Right Chute -> Bottom Velvet Showcase Box (0.65s glide!)
      const inTrSc = Array.isArray(state.inTransitShowcase) ? state.inTransitShowcase : [];
      for (let i = 0; i < Math.min(18, inTrSc.length); i++) {
        const tr = inTrSc[i];
        if (!tr) continue;
        const p = Math.max(0, Math.min(1, 1 - (tr.remaining || 0) / Math.max(0.1, tr.duration || 0.65)));
        const src = this.stationCoords[3][Math.min(laneCount - 1, tr.fromLane || 0)] || { x: X3, y: H * 0.45 };
        const endX = W * 0.76;
        const endY = H - 8;
        const px = src.x + (endX - src.x) * p;
        const py = src.y + (endY - src.y) * (p * p) - Math.sin(p * Math.PI) * 26;
        const craftImg = SpriteCache.get(tr.sprite || getProductSprite(tr.craftTier || 1));
        ctx.save();
        ctx.fillStyle = "#fde047";
        ctx.globalAlpha = 0.26;
        ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        this.drawSpriteCentered(ctx, craftImg, px, py, 40);
      }

      // 4. RISING COOLING STEAM PUFFS
      for (let i = this.steams.length - 1; i >= 0; i--) {
        const s = this.steams[i];
        s.y += s.vy * dt;
        s.x += Math.sin(t * 4 + i) * 5 * dt;
        s.life -= dt;
        if (s.life <= 0) {
          this.steams.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(0.8, s.life * 0.85);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.sz, s.sz);
      }
      ctx.globalAlpha = 1;
    },
  };

  // ========================================================================
  // RED-LINE GROWTH CHART RENDERER
  // ========================================================================

  function drawRedLineChart(canvas, state, stats, isLarge) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.floor(rect.width || (isLarge ? 680 : 330)));
    const cssH = Math.max(130, Math.floor(rect.height || (isLarge ? 310 : 156)));
    if (canvas.width !== cssW || canvas.height !== cssH) {
      canvas.width = cssW;
      canvas.height = cssH;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, cssW, cssH);

    // Dark obsidian chart background
    ctx.fillStyle = "#090d13";
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = isLarge ? 62 : 48;
    const padR = 14;
    const padT = isLarge ? 20 : 14;
    const padB = isLarge ? 28 : 22;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    const rawHist = Array.isArray(state.history) ? state.history : [];
    const pts = rawHist.map((p) => ({
      tMin: Number(p.tMin) || 0,
      worth: Math.max(1, Number(p.worth) || 1),
    }));
    const curMin = (state.playTimeSec || 0) / 60;
    const curWorth = Math.max(1, stats.netWorth || 1);
    if (!pts.length) pts.push({ tMin: 0, worth: 5 });
    pts.push({ tMin: curMin, worth: curWorth });

    // Determine X domain (at least 10m early on, expands smoothly up to 360m+)
    const maxT = Math.max(10, curMin * 1.08);
    // Determine Y domain in log10 space
    let maxLog = 2.0; // ¥100 minimum ceiling
    for (let i = 0; i < pts.length; i++) {
      const lg = Math.log10(Math.max(1, pts[i].worth));
      if (lg > maxLog) maxLog = lg;
    }
    const yMaxLog = Math.ceil(maxLog + 0.45);
    const yMinLog = 0; // ¥1

    const mapX = (t) => padL + (t / maxT) * plotW;
    const mapY = (w) => {
      const lg = Math.max(yMinLog, Math.log10(Math.max(1, w)));
      return padT + plotH - ((lg - yMinLog) / (yMaxLog - yMinLog)) * plotH;
    };

    // Gridlines (Y log decades)
    ctx.strokeStyle = "#1c2535";
    ctx.lineWidth = 1;
    ctx.font = '700 10px "Consolas", monospace';
    ctx.fillStyle = "#7c8da8";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    const ySteps = isLarge ? Math.min(8, yMaxLog) : Math.min(5, yMaxLog);
    for (let s = 0; s <= ySteps; s++) {
      const lg = (yMaxLog / ySteps) * s;
      const val = Math.pow(10, lg);
      const y = padT + plotH - (s / ySteps) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, Math.round(y) + 0.5);
      ctx.lineTo(padL + plotW, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.fillText(fmtCash(Math.round(val)), padL - 6, y);
    }

    // X ticks
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const xTicks = isLarge ? 6 : 4;
    for (let i = 0; i <= xTicks; i++) {
      const tm = (maxT / xTicks) * i;
      const x = mapX(tm);
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, padT);
      ctx.lineTo(Math.round(x) + 0.5, padT + plotH);
      ctx.stroke();
      ctx.fillText(Math.round(tm) + "m", x, padT + plotH + 5);
    }

    // Bottleneck vertical reference markers (80m, 190m, 300m) + milestone/devJump markers
    const bottlenecks = [
      { t: 80, label: "瓶颈①" },
      { t: 190, label: "瓶颈②" },
      { t: 300, label: "瓶颈③" },
    ];
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.font = '700 9px "Microsoft YaHei", sans-serif';
    for (const b of bottlenecks) {
      if (b.t <= maxT * 0.98) {
        const bx = mapX(b.t);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
        ctx.beginPath();
        ctx.moveTo(bx, padT);
        ctx.lineTo(bx, padT + plotH);
        ctx.stroke();
        ctx.fillStyle = "#fbbf24";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(b.label, bx, padT + 11);
      }
    }
    if (isLarge && Array.isArray(state.milestoneEvents)) {
      ctx.setLineDash([2, 2]);
      for (const ev of state.milestoneEvents) {
        const tm = Number(ev && ev.tMin);
        if (tm > 0 && tm <= maxT) {
          const mx = mapX(tm);
          ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
          ctx.beginPath();
          ctx.moveTo(mx, padT + 14);
          ctx.lineTo(mx, padT + plotH);
          ctx.stroke();
        }
      }
    }
    if (isLarge && Array.isArray(state.devJumpEvents)) {
      ctx.setLineDash([2, 3]);
      for (const ev of state.devJumpEvents) {
        const tm = Number(ev && ev.tMin);
        if (tm > 0 && tm <= maxT) {
          const jx = mapX(tm);
          ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
          ctx.beginPath();
          ctx.moveTo(jx, padT + 14);
          ctx.lineTo(jx, padT + plotH);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Area gradient fill under crimson red-line
    if (pts.length >= 2) {
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, "rgba(239, 68, 68, 0.34)");
      grad.addColorStop(1, "rgba(239, 68, 68, 0.02)");
      ctx.beginPath();
      ctx.moveTo(mapX(pts[0].tMin), padT + plotH);
      for (let i = 0; i < pts.length; i++) {
        ctx.lineTo(mapX(pts[i].tMin), mapY(pts[i].worth));
      }
      ctx.lineTo(mapX(pts[pts.length - 1].tMin), padT + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Crisp Crimson Red Line!
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = mapX(pts[i].tMin);
        const py = mapY(pts[i].worth);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = isLarge ? 2.8 : 2.2;
      ctx.shadowColor = "rgba(239, 68, 68, 0.65)";
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Current endpoint dot
    const last = pts[pts.length - 1];
    const lx = mapX(last.tMin);
    const ly = mapY(last.worth);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(Math.round(lx) - 3, Math.round(ly) - 3, 6, 6);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(lx) - 3, Math.round(ly) - 3, 6, 6);

    // Axis border
    ctx.strokeStyle = "#3a475d";
    ctx.lineWidth = 1;
    ctx.strokeRect(padL + 0.5, padT + 0.5, plotW, plotH);
  }

  // ========================================================================
  // MAIN UI CONTROLLER (window.V3_UI)
  // ========================================================================

  const UI = {
    activeTab: "stones",
    activeTechBranch: "windowing",
    sidebarCollapsed: false,
    activeSysModal: null, // null | "tech" | "empire" | "codex"
    lastSysModalKey: "",
    techMapView: "earth", // "earth" | "cosmic"
    selectedTechId: "lic_t2",
    isPointerInModal: false,
    windowMode: "window",
    devModeUnlocked: false,
    devOpen: false,
    smartFilterOpen: false,
    chartModalOpen: false,
    gemModalOpen: false,
    loanRatio: 0.4,
    isDraggingLoanSlider: false,
    isPointerInSidebar: false,
    heldCutterSlots: new Set(),
    expandedShowcaseGroupsQuick: new Set(),
    expandedShowcaseGroupsTab: new Set(),
    redEyeBannerTimer: null,
    toastTimer: null,
    _brandClickTimes: [],
    _convTimer1: null,
    _convTimer2: null,
    _trayFlashTimer: null,
    prevCutOccSig: "",
    prevPolOccSig: "",
    lastInteractionPing: 0,
    dirtyFull: true,
    lastSlowRenderTs: 0,
    lastFrameTs: 0,
    lastRawTrayKey: "",
    lastShowcaseQuickKey: "",
    lastSidebarKey: "",
    refs: {},

    initDevMode() {
      try {
        const params = new URLSearchParams(window.location.search || "");
        this.devModeUnlocked = params.get("dev") === "1";
      } catch (_) {
        this.devModeUnlocked = false;
      }
    },

    syncDevWrapVisibility() {
      const wrap = this.refs.devWrap || document.getElementById("dev-wrap");
      if (wrap) {
        wrap.classList.toggle("dev-hidden", !this.devModeUnlocked);
      }
      if (!this.devModeUnlocked && this.devOpen) {
        this.devOpen = false;
        if (this.refs.devPopover) this.refs.devPopover.classList.remove("open");
        if (this.refs.btnDevToggle) this.refs.btnDevToggle.classList.remove("open");
      }
    },

    flashRawTray() {
      const trayEl = document.getElementById("raw-tray-25d");
      if (!trayEl) return;
      trayEl.classList.add("tray-flash");
      if (this._trayFlashTimer) clearTimeout(this._trayFlashTimer);
      this._trayFlashTimer = setTimeout(() => trayEl.classList.remove("tray-flash"), 420);
    },

    toggleTrays25d(forceHidden) {
      const R = this.refs;
      const next = forceHidden !== undefined ? !!forceHidden : !this.traysHidden25d;
      this.traysHidden25d = next;
      try { localStorage.setItem("lyks_v5_trays_hidden", next ? "1" : "0"); } catch (_) {}
      if (R.trays25d) R.trays25d.classList.toggle("hidden-trays", next);
      if (R.btnToggleTrays25d) {
        R.btnToggleTrays25d.textContent = next ? "📦 展开托盘" : "📦 收起托盘";
        R.btnToggleTrays25d.classList.toggle("on", !next);
      }
      if (next) {
        this.selectedTrayItem = null;
        if (R.trayItemPop) R.trayItemPop.classList.remove("open");
      } else {
        this.lastRawScatterKey = "";
        this.lastFinScatterKey = "";
      }
      requestAnimationFrame(() => {
        Stage25D.resize();
        FX.resize();
      });
      setTimeout(() => {
        Stage25D.resize();
        FX.resize();
      }, 220);
      this.requestRender();
    },

    closeStagePops() {
      const R = this.refs;
      this.selectedSt1Slot = -1;
      this.selectedTrayItem = null;
      this._lastSt1PopSig = "";
      this._lastTrayPopSig = "";
      if (R.st1ActionPop) R.st1ActionPop.classList.remove("open");
      if (R.trayItemPop) R.trayItemPop.classList.remove("open");
      if (this.smartFilterOpen) {
        this.smartFilterOpen = false;
        if (R.smartFilterDrawer) R.smartFilterDrawer.classList.remove("open");
      }
    },

    renderSt1ActionPop(state, stats) {
      const R = this.refs;
      const pop = R.st1ActionPop;
      if (!pop) return;
      const idx = this.selectedSt1Slot;
      const wSlots = state.windowSlots || [];
      const sl = idx >= 0 ? wSlots[idx] : null;
      if (!sl) {
        if (idx >= 0) this.selectedSt1Slot = -1;
        this._lastSt1PopSig = "";
        pop.classList.remove("open");
        return;
      }

      const stone = stoneById(sl.stoneId);
      const canXray = hasSpaceGem(state);
      const slotXray = canXray && (sl.mode === "xray" || this.windowMode === "xray");
      const infoPct = Math.max(0, Math.min(100, Math.round(sl.infoPct || 0)));
      const cutMax = stats.activeCutSlots || 1;
      const cutFull = (state.cutSlots || []).slice(0, cutMax).filter((s) => s && s.stoneId).length >= cutMax;
      const offer = sl.semiOffer || 0;
      const profit = offer > (sl.buyPrice || 0);
      const showDmgWarn = (sl.windowsOpened || 0) >= 5 && (sl.weightPenalty || 1) < 0.999;
      const isHighCosmicRub = !slotXray && (sl.tier || (stone && stone.tier) || 1) >= 9;

      // Anchor popover right next to the clicked Station 1 machine inside #stage25d-floor
      const coord = (Stage25D.stationCoords[1] && Stage25D.stationCoords[1][idx]) || { x: Stage25D.w * 0.17, y: Stage25D.h * 0.45 };
      const floorW = Stage25D.w || 900;
      const floorH = Stage25D.h || 380;
      const popX = Math.max(16, Math.min(floorW - 284, coord.x + 68));
      const popY = Math.max(10, Math.min(floorH - 196, coord.y - 78));
      pop.style.left = Math.round(popX) + "px";
      pop.style.top = Math.round(popY) + "px";
      pop.classList.add("open");

      const sig = `${idx}|${sl.stoneId}|${sl.working ? 1 : 0}|${infoPct}|${sl.xrayDone ? 1 : 0}|${sl.xrayResult || ""}|${sl.gemIntercepted ? 1 : 0}|${sl.lockedManual ? 1 : 0}|${Math.round(offer)}|${cutFull ? 1 : 0}|${slotXray ? 1 : 0}|${(sl.clues || []).length}`;
      if (this._lastSt1PopSig === sig) return;
      this._lastSt1PopSig = sig;

      const cluesHtml = (sl.clues && sl.clues.length)
        ? sl.clues.map((c) => `<span class="clue-chip"><span class="clue-dot" style="background:${esc(c.color || "#94a3b8")}"></span>${esc(c.label || "未知")}</span>`).join("")
        : `<span class="pop-muted">全蒙头料 · 尚未开窗（双击机台可直接送切）</span>`;

      const rubDisabled = slotXray ? (!!sl.working || !!sl.xrayDone) : (!!sl.working || infoPct >= 100);
      const rubLabel = slotXray
        ? (sl.xrayDone ? "透视完成" : (sl.working ? "扫描中..." : "📡 X光透视"))
        : (sl.working ? "砂轮擦窗中..." : (infoPct >= 100 ? "已全探明" : `⚙️ 擦窗 +${stats.windowInfoStep}%`));

      pop.innerHTML = `
        <div class="pop-head">
          <span class="pop-title">T${sl.tier || (stone && stone.tier) || 1} ${esc(stone ? stone.name : sl.stoneId)}</span>
          <span class="pop-head-acts">
            <button type="button" class="pop-mini-btn ${sl.lockedManual ? "locked" : ""}" data-st1-act="winLock" data-idx="${idx}" title="锁定工位不受自动分选影响">${sl.lockedManual ? "🔒" : "🔓"}</button>
            <button type="button" class="pop-mini-btn" data-st1-act="closePop" title="关闭">✕</button>
          </span>
        </div>
        ${sl.gemIntercepted
          ? `<button type="button" class="gem-intercept-btn" data-st1-act="winCut" data-idx="${idx}" style="display:block;margin-bottom:4px;">✨ 捕获太初圣玉！送切亲手开箱！</button>`
          : ""}
        <div class="pop-meta-row">
          <span>进价 <b class="mono">${fmtCash(sl.buyPrice || 0)}</b></span>
          <span>${slotXray ? (sl.xrayDone ? "已透视 100%" : "待透视") : `探明 ${infoPct}%`}</span>
        </div>
        <div class="pop-clues">${cluesHtml}</div>
        <div class="pop-meta-row">
          <span style="color:var(--gold-hi);">估 ${fmtCash(sl.estMin || 0)}~${fmtCash(sl.estMax || 0)}</span>
          ${showDmgWarn ? `<span style="color:#fca5a5;">⚠️伤肉 ×${(sl.weightPenalty || 1).toFixed(2)}</span>` : (isHighCosmicRub ? `<span style="color:#fbbf24;">⚠️高维硬壳建议切X光</span>` : "")}
        </div>
        <div class="pop-acts-grid">
          <button type="button" class="px-btn sm ${slotXray ? "cyan" : "gold"}" data-st1-act="winRub" data-idx="${idx}" ${rubDisabled ? "disabled" : ""}>${rubLabel}</button>
          <button type="button" class="px-btn sm ${profit ? "jade" : "amber-muted"}" data-st1-act="winSell" data-idx="${idx}">卖半明 ${fmtCash(offer)}</button>
          <button type="button" class="px-btn sm jade" data-st1-act="winCut" data-idx="${idx}" ${cutFull ? "disabled" : ""}>${cutFull ? "线切已满" : "送入线切 ➔"}</button>
        </div>
      `;
    },

    renderTrayItemPop(state, stats) {
      const E = getEngine();
      const R = this.refs;
      const pop = R.trayItemPop;
      if (!pop) return;
      const sel = this.selectedTrayItem;
      if (!sel || this.traysHidden25d) {
        this._lastTrayPopSig = "";
        pop.classList.remove("open");
        return;
      }

      const floorW = Stage25D.w || 900;
      const anchorX = sel.anchorX != null ? sel.anchorX : (sel.kind === "raw" ? floorW * 0.25 : floorW * 0.75);
      const popX = Math.max(12, Math.min(floorW - 296, anchorX - 142));
      pop.style.left = Math.round(popX) + "px";
      pop.style.bottom = "8px";
      pop.style.top = "auto";

      if (sel.kind === "raw") {
        const it = (state.rawTray || []).find((x) => String(x.uid) === String(sel.uid));
        if (!it) {
          this.selectedTrayItem = null;
          this._lastTrayPopSig = "";
          pop.classList.remove("open");
          return;
        }
        pop.classList.add("open");
        const val = typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(it) : (it.baseValue || 0);
        const polishUnlocked = (stats.maxPolishTier || 0) >= 1;
        const activePolSlots = stats.activePolishSlots || 0;
        const polishFull = activePolSlots <= 0 || (state.polishSlots || []).slice(0, activePolSlots).filter(Boolean).length >= activePolSlots;
        const col = it.color || rarityColor(it.rarityRank);
        const sig = `raw|${it.uid}|${Math.round(val)}|${polishUnlocked ? 1 : 0}|${polishFull ? 1 : 0}`;
        if (this._lastTrayPopSig === sig) return;
        this._lastTrayPopSig = sig;

        pop.innerHTML = `
          <div class="pop-head">
            <span class="pop-title" style="color:${esc(col)}">${esc(it.name)}</span>
            <button type="button" class="pop-mini-btn" data-tray-act="closePop" title="关闭">✕</button>
          </div>
          <div class="pop-item-hero">
            <div class="pop-item-pic" style="border-color:${esc(col)}"><img src="${asset(it.sprite || "Art/Jades/drop_agate")}" alt="jade" /></div>
            <div class="pop-item-info">
              <div>T${it.tier || 1} · <b style="color:${esc(col)}">R${it.rarityRank || 0} ${rarityName(it.rarityRank)}</b> · ${(Number(it.kg) || 0).toFixed(2)}kg</div>
              <div>毛料估价 <b class="mono" style="color:var(--gold-hi);">${fmtCash(val)}</b></div>
              <div class="pop-muted">${polishUnlocked ? "送加工后上方行车机械爪将自动吊装入机床" : "在科技蓝图解锁加工机床可进一步雕琢增值"}</div>
            </div>
          </div>
          <div class="pop-acts-grid">
            ${polishUnlocked
              ? `<button type="button" class="px-btn sm cyan" data-tray-act="polishFast" data-uid="${esc(it.uid)}" ${polishFull ? "disabled" : ""}>⚡ 快抛</button>
                 <button type="button" class="px-btn sm jade" data-tray-act="polishMaster" data-uid="${esc(it.uid)}" ${polishFull ? "disabled" : ""}>✨ 精雕</button>`
              : ""}
            <button type="button" class="px-btn sm gold" data-tray-act="sellRaw" data-uid="${esc(it.uid)}">💰 单卖 ${fmtCash(val)}</button>
          </div>
        `;
        return;
      }

      // Finished relic in velvet display box
      const it = (state.showcase || []).find((x) => String(x.uid) === String(sel.uid));
      if (!it) {
        this.selectedTrayItem = null;
        this._lastTrayPopSig = "";
        pop.classList.remove("open");
        return;
      }
      pop.classList.add("open");
      const val = typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
      const col = it.color || rarityColor(it.rarityRank);
      const craftTier = it.craftTier || it.polishTier || 1;
      let matchOrdIdx = -1;
      let matchOrdPayout = 0;
      if (stats.ordersUnlocked && Array.isArray(state.orders)) {
        for (let oi = 0; oi < state.orders.length; oi++) {
          const matches = this.getOrderMatches(state.orders[oi], state);
          if (matches.some((m) => String(m.uid) === String(it.uid))) {
            matchOrdIdx = oi;
            matchOrdPayout = Number(state.orders[oi].rewardCash || state.orders[oi].payout || 0);
            break;
          }
        }
      }

      const sig = `fin|${it.uid}|${Math.round(val)}|${it.locked ? 1 : 0}|${matchOrdIdx}|${craftTier}`;
      if (this._lastTrayPopSig === sig) return;
      this._lastTrayPopSig = sig;

      pop.innerHTML = `
        <div class="pop-head">
          <span class="pop-title" style="color:${esc(col)}">${it.isCrit ? "✨" : ""}${esc(it.productName || it.name)}</span>
          <button type="button" class="pop-mini-btn" data-tray-act="closePop" title="关闭">✕</button>
        </div>
        <div class="pop-item-hero">
          <div class="pop-item-pic velvet-pic" style="border-color:${esc(col)}"><img src="${getProductSprite(craftTier, it.sprite)}" alt="artifact" /></div>
          <div class="pop-item-info">
            <div>T${it.tier || 1} ${esc(it.name || "")} · <b style="color:${esc(col)}">R${it.rarityRank || 0} ${rarityName(it.rarityRank)}</b></div>
            <div>净重 ${(Number(it.kg) || 0).toFixed(2)}kg · 售价 <b class="mono" style="color:var(--jade);">${fmtCash(val)}</b></div>
            <div class="pop-muted">${it.isCrit ? "🌟 大师完美雕工暴击成品！" : (it.locked ? "🔒 已锁定，不会被一键或自动卖出" : "可高价直卖或交付高额收藏家悬赏")}</div>
          </div>
        </div>
        <div class="pop-acts-grid">
          ${matchOrdIdx >= 0
            ? `<button type="button" class="px-btn sm gold" data-tray-act="deliverOrder" data-ord-idx="${matchOrdIdx}">📜 交悬赏${matchOrdPayout ? " " + fmtCash(matchOrdPayout) : ""}</button>`
            : ""}
          <button type="button" class="px-btn sm ${it.locked ? "gold" : ""}" data-tray-act="lockFin" data-uid="${esc(it.uid)}">${it.locked ? "🔒 已锁" : "🔓 锁定"}</button>
          <button type="button" class="px-btn sm jade" data-tray-act="sellFin" data-uid="${esc(it.uid)}" ${it.locked ? "disabled" : ""}>💰 售卖 ${fmtCash(val)}</button>
        </div>
      `;
    },

    showToast(msg, isWarn) {
      const el = this.refs.toast || document.getElementById("ui-toast");
      if (!el) return;
      el.textContent = String(msg || "");
      el.classList.toggle("warn", !!isWarn);
      el.classList.add("show");
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        el.classList.remove("show");
      }, 2600);
    },

    buildFallbackAnalyticsReport() {
      const E = getEngine();
      const st = E.state || {};
      const stats = getStats();
      return JSON.stringify(
        {
          version: "v3.3",
          era: st.era || 1,
          playTimeMin: Number(((st.playTimeSec || 0) / 60).toFixed(2)),
          activePlayTimeMin: Number(((stats.activePlayTimeSec || 0) / 60).toFixed(2)),
          netWorth: stats.netWorth,
          cash: st.cash || 0,
          totalEarned: st.totalEarned || 0,
          selectedStoneId: st.selectedStoneId,
          ordersCompleted: st.ordersCompletedCount || 0,
          creditScore: (st.bank && st.bank.creditScore) || 0,
          milestones: st.milestones || {},
          gems: st.gems || {},
          devJumpEvents: st.devJumpEvents || [],
          milestoneEvents: st.milestoneEvents || [],
          historyPoints: (st.history || []).length,
        },
        null,
        2
      );
    },

    submitGithubIssueReport() {
      const E = getEngine();
      let url = "";
      if (typeof E.buildGithubIssueUrl === "function") {
        url = E.buildGithubIssueUrl("PHY4L", "Lingshan-Kaiyu");
      } else {
        let reportText = "";
        try {
          reportText = typeof E.exportAnalyticsReport === "function"
            ? E.exportAnalyticsReport()
            : this.buildFallbackAnalyticsReport();
        } catch (_) {
          reportText = this.buildFallbackAnalyticsReport();
        }
        if (typeof reportText !== "string") reportText = JSON.stringify(reportText, null, 2);
        const title = encodeURIComponent("[Playtest v3.3] 游玩发展路径报告");
        const body = encodeURIComponent("```json\n" + reportText.slice(0, 6000) + "\n```");
        url = `https://github.com/PHY4L/Lingshan-Kaiyu/issues/new?title=${title}&body=${body}`;
      }
      if (url) {
        window.open(url, "_blank", "noopener");
      }
      this.showToast("📤 已打开 GitHub 报告页，点击 Submit 即可提交发展路径！", false);
      SoundFX.play("click");
    },

    copyAnalyticsReport() {
      const E = getEngine();
      let text = "";
      try {
        text = typeof E.exportAnalyticsReport === "function"
          ? E.exportAnalyticsReport()
          : this.buildFallbackAnalyticsReport();
      } catch (_) {
        text = this.buildFallbackAnalyticsReport();
      }
      if (typeof text !== "string") text = JSON.stringify(text, null, 2);

      const fallbackCopy = () => {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-9999px";
          ta.style.left = "-9999px";
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, text.length);
          const ok = document.execCommand("copy");
          document.body.removeChild(ta);
          if (ok) {
            this.showToast("✅ 已复制分析数据，可直接发给开发者分析瓶颈！", false);
          } else {
            this.showToast("⚠️ 剪贴板受限，请允许剪贴板权限后重试", true);
          }
        } catch (_) {
          this.showToast("⚠️ 复制失败，请手动查看控制台日志", true);
        }
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(
          () => this.showToast("✅ 已复制分析数据，可直接发给开发者分析瓶颈！", false),
          () => fallbackCopy()
        );
      } else {
        fallbackCopy();
      }
      SoundFX.play("click");
    },

    setRuleSafe(key, value) {
      const E = getEngine();
      const st = E.state;
      if (!st) return;
      if (!st.autoRules) st.autoRules = {};
      if (typeof E.setAutoRule === "function") {
        const res = E.setAutoRule(key, value);
        if (res === false) st.autoRules[key] = value;
      } else {
        st.autoRules[key] = value;
      }
      if (typeof E.save === "function") E.save();
    },

    setPolishSlotModeSafe(slotIdx, mode) {
      const E = getEngine();
      const st = E.state;
      if (!st) return;
      if (typeof E.setPolishSlotMode === "function") {
        E.setPolishSlotMode(slotIdx, mode);
      } else {
        if (!Array.isArray(st.polishSlotModes)) st.polishSlotModes = [st.polishMode || "master", st.polishMode || "master", st.polishMode || "master"];
        st.polishSlotModes[slotIdx] = mode;
        if (typeof E.setPolishMode === "function") E.setPolishMode(mode);
      }
      if (typeof E.save === "function") E.save();
    },

    lockShowcaseGroupSafe(groupKey) {
      const E = getEngine();
      const st = E.state;
      if (!st) return;
      if (typeof E.toggleLockShowcaseGroup === "function") {
        E.toggleLockShowcaseGroup(groupKey);
        return;
      }
      const items = (st.showcase || []).filter((it) => makeShowcaseGroupKey(it) === groupKey);
      if (!items.length) return;
      const shouldLock = items.some((it) => !it.locked);
      for (const it of items) {
        if (!!it.locked !== shouldLock) {
          if (typeof E.toggleLockShowcase === "function") E.toggleLockShowcase(it.uid);
          else it.locked = shouldLock;
        }
      }
    },

    sellShowcaseGroupSafe(groupKey) {
      const E = getEngine();
      const st = E.state;
      if (!st) return 0;
      const matching = (st.showcase || []).filter((it) => makeShowcaseGroupKey(it) === groupKey && !it.locked);
      const getVal = (it) => (typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0));
      const est = matching.reduce((s, it) => s + getVal(it), 0);
      if (typeof E.sellShowcaseGroup === "function") {
        const res = E.sellShowcaseGroup(groupKey);
        return typeof res === "number" ? res : est;
      }
      let earned = 0;
      for (const it of matching) {
        if (typeof E.sellShowcaseItem === "function") earned += Number(E.sellShowcaseItem(it.uid)) || 0;
      }
      return earned || est;
    },

    renderGroupedShowcaseHtml(sc, E, expandedSet, scope) {
      const groups = groupShowcaseItems(sc, E);
      if (!groups.length) {
        return scope === "quick"
          ? `<div class="drawer-empty">成品展柜为空 · 精雕成品可高价出售或交付悬赏</div>`
          : `<div class="sb-card locked" style="text-align:center;color:var(--muted);">展柜尚无成品</div>`;
      }

      const grpAttr = scope === "quick" ? "data-sc-grp-act" : "data-sb-act";
      const itemAttr = scope === "quick" ? "data-sc-act" : "data-sb-act";
      const lockGrpAct = scope === "quick" ? "lock" : "lockShowcaseGroup";
      const sellGrpAct = scope === "quick" ? "sell" : "sellShowcaseGroup";
      const toggleGrpAct = scope === "quick" ? "toggle" : "toggleShowcaseGroup";
      const lockItemAct = scope === "quick" ? "lock" : "lockShowcase";
      const sellItemAct = scope === "quick" ? "sell" : "sellShowcase";

      return groups
        .map((g) => {
          const it = g.sample;
          const col = it.color || rarityColor(it.rarityRank);
          const expanded = expandedSet.has(g.groupKey);
          const weightTxt =
            g.count > 1
              ? `总 ${g.totalKg.toFixed(2)}kg · 单件 ${g.minKg.toFixed(2)}~${g.maxKg.toFixed(2)}kg`
              : `${g.totalKg.toFixed(2)}kg`;
          const lockIcon = g.allLocked ? "🔒" : (g.someLocked ? "🔐" : "🔓");
          const lockTitle = g.allLocked
            ? "整组已锁（点击全部解锁）"
            : (g.someLocked ? "组内部分锁定（点击全部锁定）" : "锁定整组防误卖");
          const valSuffix = g.someLocked ? ` <span style="color:var(--muted);">(可卖 ${fmtCash(g.unlockedLiveVal)})</span>` : "";

          let detailsHtml = "";
          if (expanded) {
            detailsHtml = `
              <div class="sc-group-details">
                ${g.items
                  .map((entry, idx) => {
                    const p = entry.item;
                    return `
                      <div class="sc-detail-row">
                        <span>#${idx + 1} · ${(Number(p.kg) || 0).toFixed(2)}kg · <b>${fmtCash(entry.liveVal)}</b>${p.locked ? " 🔒" : ""}</span>
                        <span class="tray-acts">
                          <button type="button" class="px-btn sm ${p.locked ? "gold" : ""}" ${itemAttr}="${lockItemAct}" data-uid="${esc(p.uid)}" data-id="${esc(p.uid)}" title="单件锁定">${p.locked ? "🔒" : "🔓"}</button>
                          <button type="button" class="px-btn sm jade" ${itemAttr}="${sellItemAct}" data-uid="${esc(p.uid)}" data-id="${esc(p.uid)}" ${p.locked ? "disabled" : ""}>卖</button>
                        </span>
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            `;
          }

          return `
            <div class="sc-group-card ${it.isCrit ? "is-crit" : ""}" style="border-left:3px solid ${esc(col)}">
              <div class="sc-group-main">
                <div class="craft-thumb-wrap" style="--rarity-col:${esc(col)}" title="${esc(it.productName || it.name)} · ${rarityName(it.rarityRank)}">
                  <img src="${getProductSprite(it.craftTier || it.polishTier, it.sprite)}" alt="finished" />
                  <span class="craft-rarity-dot"></span>
                </div>
                <div class="tray-meta">
                  <div class="tray-name" style="color:${esc(col)}">
                    ${it.isCrit ? "✨" : ""}${esc(it.productName || it.name)}<span class="sc-count-pill">×${g.count} 件</span>
                  </div>
                  <div class="tray-sub">T${it.tier} ${rarityName(it.rarityRank)} · ${weightTxt}</div>
                  <div class="tray-sub">总价 <b>${fmtCash(g.totalLiveVal)}</b>${valSuffix}</div>
                </div>
                <div class="tray-acts">
                  <button type="button" class="px-btn sm" ${grpAttr}="${toggleGrpAct}" data-gkey="${esc(g.groupKey)}" title="展开查看每件精确克重与价格">${expanded ? "收起▴" : "明细▾"}</button>
                  <button type="button" class="px-btn sm ${g.allLocked || g.someLocked ? "gold" : ""}" ${grpAttr}="${lockGrpAct}" data-gkey="${esc(g.groupKey)}" title="${lockTitle}">${lockIcon}</button>
                  <button type="button" class="px-btn sm jade" ${grpAttr}="${sellGrpAct}" data-gkey="${esc(g.groupKey)}" ${g.allLocked ? "disabled" : ""} title="按逐件精确售价汇总出售本组未锁成品">${g.count > 1 ? "全卖本组" : "卖"}</button>
                </div>
              </div>
              ${detailsHtml}
            </div>
          `;
        })
        .join("");
    },

    boot() {
      const E = getEngine();
      if (typeof E.init === "function" && (!E.state || !E.state.milestones)) {
        E.init();
      }
      this.initDevMode();
      try {
        this.rawDrawerCollapsed = localStorage.getItem("lyks_v3_raw_collapsed") === "1";
        this.scDrawerCollapsed = localStorage.getItem("lyks_v3_sc_collapsed") === "1";
        this.sidebarCollapsed = localStorage.getItem("lyks_v3_sidebar_collapsed") === "1";
        this.traysHidden25d = localStorage.getItem("lyks_v5_trays_hidden") === "1";
      } catch (_) {
        this.rawDrawerCollapsed = false;
        this.scDrawerCollapsed = false;
        this.sidebarCollapsed = false;
        this.traysHidden25d = false;
      }
      this.selectedSt1Slot = -1;
      this.selectedTrayItem = null; // { kind: "raw"|"fin", uid }
      this.lastRawScatterKey = "";
      this.lastFinScatterKey = "";
      SoundFX.init();
      this.mountApp();
      this.initBossScreen();
      this.bindGlobalEvents();
      this.bindEngineEvents();
      this.renderFull(true);

      this.lastFrameTs = performance.now();
      this.lastBossErpTs = 0;
      const loop = (now) => {
        const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameTs) / 1000));
        this.lastFrameTs = now;

        if (typeof E.tick === "function") {
          E.tick(dt);
        }

        const st = E.state;
        if (st) {
          if (this.bossActive) {
            if (this.bossSheet === "erp" && now - this.lastBossErpTs >= 250) {
              this.lastBossErpTs = now;
              this.renderBossScreen();
            }
          } else {
            this.updateFastBars(st);
            Stage25D.updateAndDraw(dt, st, getStats());
            FX.updateAndDraw(dt, st, this.refs.cutViewports || [], this.refs.winViewports || []);

            if ((this.dirtyFull && now - this.lastSlowRenderTs >= 90) || now - this.lastSlowRenderTs >= 240) {
              this.dirtyFull = false;
              this.lastSlowRenderTs = now;
              this.renderFull(false);
            }
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },

    // ----------------------------------------------------------------------
    // MOUNT PERSISTENT DOM SHELL
    // ----------------------------------------------------------------------

    mountApp() {
      const app = document.getElementById("app");
      if (!app) return;

      const bgEra1 = asset("Art/Backgrounds/bg_workbench");
      const bgEra2 = asset("Art/v3/bg_space_station");
      const cashIcon = asset("Art/UI/icon_cash");
      const junkIcon = asset("Art/UI/icon_junkyard");
      const xrayIcon = asset("Art/v3/xray_scanner");
      const cutter1Icon = asset("Art/v3/cutter_1");
      const conveyorInner = `
        <div class="conv-bridge"><div class="conv-chevrons">»»»</div><div class="conv-pulse"></div></div>
        <div class="conv-bridge"><div class="conv-chevrons">»»»</div><div class="conv-pulse"></div></div>
        <div class="conv-bridge"><div class="conv-chevrons">»»»</div><div class="conv-pulse"></div></div>
      `;

      app.innerHTML = `
        <div id="main-stage">
          <div id="stage-bg-era1" class="stage-bg-layer" ${bgEra1 ? `style="background-image:url('${bgEra1}')"` : ""}></div>
          <div id="stage-bg-era2" class="stage-bg-layer" ${bgEra2 ? `style="background-image:url('${bgEra2}')"` : ""}></div>
          <canvas id="fx-canvas"></canvas>

          <!-- TOP HUD BAR (SINGLE-ROW COMMAND STRIP) -->
          <header id="top-hud">
            <div class="hud-left">
              <div class="brand-pill">
                <span id="brand-title-trigger" class="brand-title">灵玉开山 v5.0</span>
                <span id="hud-era-badge" class="era-badge">第一幕 · 街边解石摊</span>
              </div>
              <div id="hud-cash-pill" class="cash-pill">
                <img src="${cashIcon}" alt="cash" />
                <span id="hud-cash-val" class="cash-val">¥0</span>
                <span class="debt-tag">背债中</span>
              </div>
              <div id="hud-passive-pill" class="hud-badge passive-pill hidden" title="点击打开银行帝国与总署详情">
                <span class="passive-dot"></span>
                <span>总秒产</span>
                <span id="hud-passive-val" class="mono">+¥0/s</span>
                <div id="hud-passive-tip" class="passive-tooltip"></div>
              </div>
            </div>
            <div class="hud-right">
              <div id="hud-loan-badge" class="hud-badge loan-badge hidden" title="点击前往银行还款"></div>
              <div id="hud-redeye-badge" class="hud-badge redeye-idle" title="${RED_EYE_TOOLTIP}">🔥 红眼 0/3</div>
              <button id="btn-mute" class="hud-icon-btn" title="音效开关">🔊</button>
              <button id="btn-boss-key" class="hud-boss-btn" title="一键伪装为协同周报表格（自动静音并冻结银行还款倒计时；支持 Esc / F2 秒切）"><span class="kbd">Esc</span> 老板键</button>
              <div id="hud-king-welcome" class="hud-king-welcome hidden" title="点击打开通关曲线并修改您的传奇赌石之王尊名">👑 恭迎 <span id="hud-king-name" class="king-name-hl">王者</span> 王者归来</div>
            </div>
          </header>

          <!-- ERA 3 ACTIVE PARALLEL UNIVERSE BANNER (STRICTLY HIDDEN IN ERA 1 & 2) -->
          <div id="mv-universe-bar" aria-live="polite"></div>

          <!-- UNIFIED 2.5D PHYSICAL WORKSHOP STAGE (ZERO WIREFRAME COLUMN BOXES!) -->
          <main id="pipeline-wrap" class="stage-25d-wrap">
            <!-- Compact Floating Station Telemetry & Controls Ribbon -->
            <div id="stage25d-ribbon" class="stage25d-ribbon">
              <div class="rib-zone rib-st1" id="station-1">
                <span class="st-num">1</span>
                <span id="st1-title" class="rib-title">砂轮开窗台</span>
                <span id="st1-count" class="slot-counter">0/1</span>
                <div id="st1-mode-switch" class="mode-switch mini" style="display:none;">
                  <button type="button" data-wmode="window" class="active">砂轮</button>
                  <button type="button" data-wmode="xray">X光</button>
                </div>
                <span id="st1-step-chip" class="station-meta-chip">单窗 <b>+10%</b></span>
                <button id="btn-auto-buy" type="button" class="chip-toggle hidden" title="开窗台有空位且现金充足时自动购入选定原石">自动进货: 关</button>
                <button id="btn-smart-filter" type="button" class="chip-toggle hidden" title="展开配置自动开窗、送切、快抛/精雕与自动售卖分流规则">智能分选 ▾</button>
              </div>

              <div class="rib-zone rib-st2">
                <span class="st-num st2-c">2</span>
                <span id="st2-machine" class="rib-title">自动手锯</span>
                <span id="st2-count" class="slot-counter">0/1</span>
                <span id="st2-dps-chip" class="station-meta-chip">切力 <b>3.5/s</b></span>
                <span id="st2-auto-chip" class="rib-hint">按住机台 ×2.5</span>
              </div>

              <div class="rib-zone rib-st3">
                <span class="st-num st3-c">3</span>
                <span id="st3-title" class="rib-title">加工机床</span>
                <span id="st3-count" class="slot-counter">待装修</span>
                <div id="st3-sub-row" style="display:none;align-items:center;gap:5px;">
                  <span id="st3-craft-chip" class="station-meta-chip">粗磨 ×1.18</span>
                  <div id="st3-mode-switch" class="mode-switch mini" title="一键批量切换所有加工槽位模式">
                    <button type="button" data-pmode="fast">全快抛</button>
                    <button type="button" data-pmode="master" class="active jade-active">全精雕</button>
                  </div>
                </div>
                <button id="btn-toggle-trays-25d" type="button" class="chip-toggle" title="收起或展开桌面下方毛料木盘与成品丝绒展盒">${this.traysHidden25d ? "📦 展开托盘" : "📦 收起托盘"}</button>
              </div>

              <!-- Floating Smart Filter Rule Popover (anchored cleanly under top-left ribbon!) -->
              <div id="smart-filter-drawer" class="smart-filter-drawer floating-sf-pop">
                <div class="sf-r-guide">
                  <div class="sf-r-guide-head">🏷️ 品阶 R 级对照（越往右越稀有）</div>
                  <div class="sf-r-pills">
                    ${[0, 1, 2, 3, 4, 5].map((r) => `<span class="sf-r-pill" style="color:${rarityColor(r)};border-color:${rarityColor(r)};">R${r} ${rarityName(r)}</span>`).join("")}
                  </div>
                  <div class="sf-r-where">📍 <b>在哪看 R 级？</b>下方木盘/展盒每件玉石右下角都标有 <b>R1~R5</b>，点开详情浮卡、左站开窗线索、右侧【⛏️ 进货】或底部【📖 图鉴档案】均可直接查看！</div>
                </div>
                <div id="sf-smart-section" style="display:flex;flex-direction:column;gap:5px;">
                  <div class="sf-section-title">
                    <span>⚙️ 智能擦窗与送切</span>
                    <button id="sf-enable-btn" type="button" class="sf-opt">关</button>
                  </div>
                  <div class="sf-row">
                    <div class="sf-label-wrap">
                      <span class="sf-lbl">自动开窗次数</span>
                      <span class="sf-help">开满指定窗数后自动判定（≥5窗伤肉）</span>
                    </div>
                    <div class="sf-btn-group" id="sf-win-count">
                      <button type="button" class="sf-opt" data-sf-win="1">1窗</button>
                      <button type="button" class="sf-opt" data-sf-win="2">2窗</button>
                      <button type="button" class="sf-opt" data-sf-win="3">3窗</button>
                      <button type="button" class="sf-opt" data-sf-win="4">4窗</button>
                    </div>
                  </div>
                  <div class="sf-row">
                    <div class="sf-label-wrap">
                      <span class="sf-lbl">送切半明比</span>
                      <span class="sf-help">半明报价/进价 ≥ 阈值送切，否则止损</span>
                    </div>
                    <div class="sf-btn-group" id="sf-semi-ratio">
                      <button type="button" class="sf-opt" data-sf-ratio="0.6">60%</button>
                      <button type="button" class="sf-opt" data-sf-ratio="0.72">72%</button>
                      <button type="button" class="sf-opt" data-sf-ratio="0.88">88%</button>
                      <button type="button" class="sf-opt" data-sf-ratio="1.05">105%</button>
                    </div>
                  </div>
                </div>

                <div id="sf-autopolish-section" style="display:flex;flex-direction:column;gap:5px;">
                  <div class="sf-section-title">
                    <span>✨ 自动送加工</span>
                    <button id="sf-autopolish-btn" type="button" class="sf-opt">已关闭</button>
                  </div>
                  <div class="sf-row">
                    <div class="sf-label-wrap"><span class="sf-lbl">快抛品阶</span></div>
                    <div class="sf-btn-group" id="sf-fast-rank">
                      <button type="button" class="sf-opt" data-sf-fast="0">关</button>
                      <button type="button" class="sf-opt" data-sf-fast="1">R1+</button>
                      <button type="button" class="sf-opt" data-sf-fast="2">R2+</button>
                      <button type="button" class="sf-opt" data-sf-fast="3">R3+</button>
                      <button type="button" class="sf-opt" data-sf-fast="4">R4+</button>
                    </div>
                  </div>
                  <div class="sf-row">
                    <div class="sf-label-wrap"><span class="sf-lbl">精雕品阶</span></div>
                    <div class="sf-btn-group" id="sf-master-rank">
                      <button type="button" class="sf-opt" data-sf-master="2">R2+</button>
                      <button type="button" class="sf-opt" data-sf-master="3">R3+</button>
                      <button type="button" class="sf-opt" data-sf-master="4">R4+</button>
                      <button type="button" class="sf-opt" data-sf-master="5">R5</button>
                      <button type="button" class="sf-opt" data-sf-master="6">关</button>
                    </div>
                  </div>
                </div>

                <div id="sf-autosell-section" style="display:flex;flex-direction:column;gap:5px;">
                  <div class="sf-section-title"><span>💰 自动变现规则</span></div>
                  <div class="sf-row">
                    <div class="sf-label-wrap"><span class="sf-lbl">自动卖毛料</span></div>
                    <div class="sf-btn-group" id="sf-sell-raw">
                      <button type="button" class="sf-opt" data-sf-sellraw="1">不卖</button>
                      <button type="button" class="sf-opt" data-sf-sellraw="2">R1</button>
                      <button type="button" class="sf-opt" data-sf-sellraw="3">≤R2</button>
                      <button type="button" class="sf-opt" data-sf-sellraw="4">≤R3</button>
                      <button type="button" class="sf-opt" data-sf-sellraw="5">≤R4</button>
                      <button type="button" class="sf-opt" data-sf-sellraw="6">全卖</button>
                    </div>
                  </div>
                  <div id="sf-showcase-autosell-wrap" style="display:none;flex-direction:column;gap:4px;">
                    <div class="sf-row">
                      <div class="sf-label-wrap"><span class="sf-lbl">自动售成品</span></div>
                      <button id="sf-autosell-btn" type="button" class="sf-opt">关</button>
                    </div>
                    <div class="sf-row">
                      <div class="sf-label-wrap"><span class="sf-lbl">保留悬赏所需</span></div>
                      <button id="sf-keepord-btn" type="button" class="sf-opt">开</button>
                    </div>
                    <div id="sf-autoorder-row" class="sf-row" style="display:none;">
                      <div class="sf-label-wrap"><span class="sf-lbl">自动先交悬赏</span></div>
                      <button id="sf-autoorder-btn" type="button" class="sf-opt">开</button>
                    </div>
                  </div>
                </div>

                <div id="sf-xray-section" style="display:none;flex-direction:column;gap:4px;">
                  <div class="sf-section-title xray-sec">
                    <span>📡 X光逐档分流表</span>
                    <button id="sf-xray-btn" type="button" class="sf-opt" style="display:none;">自动巡检:关</button>
                  </div>
                  <div class="sf-xray-table" id="sf-xray-table">
                    ${[1, 2, 3, 4, 5]
                      .map(
                        (r) => `
                        <div class="sf-xray-row">
                          <span class="sf-xray-rank" style="color:${rarityColor(r)};">R${r} ${rarityName(r)}</span>
                          <div class="sf-btn-group">
                            <button type="button" class="sf-opt" data-xray-rank="${r}" data-xray-act="sell">卖半明</button>
                            <button type="button" class="sf-opt" data-xray-rank="${r}" data-xray-act="cut">送切</button>
                            <button type="button" class="sf-opt" data-xray-rank="${r}" data-xray-act="manual">手操</button>
                          </div>
                        </div>`
                      )
                      .join("")}
                  </div>
                  <div class="sf-gem-note">✨ 圣玉信号永远强制报警拦截，留给玩家亲手开箱！</div>
                </div>
              </div>
            </div>

            <!-- Unified 2.5D Living Assembly Floor Canvas -->
            <div id="stage25d-floor" class="stage25d-floor">
              <canvas id="stage25d-canvas" class="stage25d-canvas"></canvas>

              <!-- On-Machine Station 1 Floating Action Card -->
              <div id="st1-action-pop" class="stage-pop st1-action-pop"></div>

              <!-- On-Tray Scattered Item Floating Detail & Action Card -->
              <div id="tray-item-pop" class="stage-pop tray-item-pop"></div>
            </div>

            <!-- Desktop Bottom Open Physical Trays (Freeform Scattered Raw Jades & Finished Relics, Hideable!) -->
            <div id="trays-25d" class="trays-25d ${this.traysHidden25d ? "hidden-trays" : ""}">
              <div id="trays-collapsed-bar" class="trays-collapsed-bar">
                <span id="trays-collapsed-summary">📦 底部托盘已收起（毛料 0 件 · 成品 0 件）</span>
                <button id="btn-expand-trays-25d" type="button" class="px-btn sm gold">展开托盘 ▴</button>
              </div>
              <div class="trays-25d-grid">
                <!-- Left Bottom Physical Wooden Tray: Raw Jades -->
                <section id="raw-tray-25d" class="phys-tray raw-phys-tray">
                  <div class="phys-tray-head">
                    <span class="phys-tray-title">🪵 毛料散放木盘 <span id="raw-tray-count" class="mono">0/12</span></span>
                    <div class="phys-tray-acts">
                      <button id="btn-raw-autosell" type="button" class="chip-toggle hidden">自动卖:关</button>
                      <button id="btn-sell-all-raw" type="button" class="px-btn sm gold">全卖毛料</button>
                    </div>
                  </div>
                  <div id="raw-tray-scatter" class="phys-tray-bed"></div>
                </section>

                <!-- Right Bottom Physical Velvet Display Box: Finished Relics -->
                <section id="fin-tray-25d" class="phys-tray fin-phys-tray">
                  <div class="phys-tray-head">
                    <span class="phys-tray-title">💎 成品丝绒展盒 <span id="showcase-quick-count" class="mono">0/12</span></span>
                    <div class="phys-tray-acts">
                      <button id="btn-sc-autoorder" type="button" class="chip-toggle on" style="display:none;">自动交单:开</button>
                      <button id="btn-sc-autosell" type="button" class="chip-toggle" style="display:none;">自动卖:关</button>
                      <button id="btn-sc-keepord" type="button" class="chip-toggle on" style="display:none;">留悬赏:开</button>
                      <button id="btn-sell-all-showcase" type="button" class="px-btn sm jade">卖未锁</button>
                    </div>
                  </div>
                  <div id="fin-tray-scatter" class="phys-tray-bed velvet-bed"></div>
                </section>
              </div>
            </div>
          </main>

          <!-- COLLAPSED SIDEBAR EDGE REOPEN TAB -->
          <button id="sidebar-expand-tab" type="button" class="sidebar-expand-tab ${this.sidebarCollapsed ? "show" : ""}" title="展开右侧「进货 / 悬赏」快捷栏">
            <span class="expand-arrow">◀</span>
            <span class="expand-lbl">进货/悬赏</span>
            <span id="badge-market-mini" class="tab-badge"></span>
          </button>

          <!-- BOTTOM SYSTEM COMMAND DOCK -->
          <footer id="bottom-bar">
            <div class="bottom-left">
              <button id="btn-junkyard" type="button" class="junkyard-btn">
                <img src="${junkIcon}" alt="junkyard" />
                <span class="junk-txt">
                  <span class="junk-title">垃圾场打工</span>
                  <span id="junk-wage-txt" class="junk-sub">+¥0.5 / 次</span>
                </span>
              </button>
            </div>

            <div id="feed-box" class="feed-box">
              <div class="feed-line">欢迎来到《灵玉开山》v5.0 —— 2.5D 物理工坊实装！点击左站砂轮开窗 · 按住中站机台加速切 · 点击下方托盘原玉/成品交互！</div>
              <div class="feed-line older">提示：上方行车机械爪可将下方毛料木盘中的原玉吊装进机床；右上角可一键收起托盘与右侧栏。</div>
            </div>

            <div class="bottom-dock" id="bottom-dock">
              <button id="dock-tech" type="button" class="dock-btn dock-tech" data-open-modal="tech" title="打开可视化连线科技树蓝图（快捷键 T）">
                <span class="dock-ico">🌳</span>
                <span class="dock-txt">科技蓝图</span>
                <span class="dock-kbd">T</span>
                <span id="badge-tech" class="tab-badge"></span>
              </button>
              <button id="dock-empire" type="button" class="dock-btn dock-empire" data-open-modal="empire" title="打开银行信贷、里程碑与宇宙征服大厅（快捷键 B）">
                <span class="dock-ico">🏦</span>
                <span class="dock-txt">银行帝国</span>
                <span class="dock-kbd">B</span>
                <span id="badge-empire" class="tab-badge"></span>
              </button>
              <button id="dock-codex" type="button" class="dock-btn dock-codex" data-open-modal="codex" title="打开灵玉图鉴画廊与资产红线曲线（快捷键 C）">
                <span class="dock-ico">📖</span>
                <span class="dock-txt">图鉴档案</span>
                <span class="dock-kbd">C</span>
              </button>
              <div id="dev-wrap" class="dev-wrap ${this.devModeUnlocked ? "" : "dev-hidden"}">
                <button id="btn-dev-toggle" type="button" class="dev-pill-btn">
                  ⚙️ 测速 <span id="dev-speed-lbl" class="mono">1×</span>
                </button>
                <div id="dev-popover" class="dev-popover">
                  <div class="dev-sec-title">时间倍率</div>
                  <div class="dev-btn-row">
                    <button type="button" class="dev-btn active" data-dev-speed="1">1×</button>
                    <button type="button" class="dev-btn" data-dev-speed="5">5×</button>
                    <button type="button" class="dev-btn" data-dev-speed="20">20×</button>
                  </div>
                  <div class="dev-sec-title">快速跳关验收</div>
                  <div class="dev-btn-row">
                    <button type="button" class="dev-btn" data-dev-jump="b1">跳瓶颈①</button>
                    <button type="button" class="dev-btn" data-dev-jump="b2">跳瓶颈②</button>
                    <button type="button" class="dev-btn" data-dev-jump="b3">跳瓶颈③</button>
                    <button type="button" class="dev-btn" data-dev-jump="end1">跳一周目末(装饰品)</button>
                    <button type="button" class="dev-btn" style="border-color:var(--violet);color:#e9d5ff;" data-dev-jump="era2">🚀 跳二周目(T9)</button>
                    <button type="button" class="dev-btn" style="border-color:#f472b6;color:#fbcfe8;" data-dev-jump="era3">🌌 跳三周目(多元)</button>
                  </div>
                  <div class="dev-sec-title">特效与存档测试</div>
                  <div class="dev-btn-row">
                    <button type="button" class="dev-btn danger" data-dev-act="redeye">🔥 测红眼</button>
                    <button type="button" class="dev-btn" data-dev-act="funds">+测试金</button>
                    <button type="button" class="dev-btn danger" data-dev-act="reset">重开存档</button>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>

        <!-- SLIM COLLAPSIBLE RIGHT DOCK (268px, HIGH-FREQUENCY STONES + ORDERS ONLY) -->
        <aside id="sidebar" class="${this.sidebarCollapsed ? "collapsed" : ""}">
          <nav class="side-tabs" id="side-tabs">
            <button type="button" class="side-tab-btn active" data-tab="stones">⛏️ 进货</button>
            <button type="button" class="side-tab-btn" data-tab="market">📜 悬赏<span id="badge-market" class="tab-badge"></span></button>
            <button id="btn-sidebar-collapse" type="button" class="side-collapse-btn" title="收起右侧栏，释放 100% 全宽三站工作台">▶</button>
          </nav>
          <div id="sidebar-body"></div>
        </aside>

        <!-- UNIFIED WIDE SYSTEM MODAL (TECH BLUEPRINT / BANK EMPIRE / CODEX ARCHIVE) -->
        <div id="sys-modal" class="modal-backdrop sys-modal-backdrop">
          <div class="modal-box sys-modal-box">
            <div class="sys-modal-head">
              <div class="sys-modal-tabs" id="sys-modal-tabs">
                <button type="button" class="sys-tab-btn" data-sys-tab="tech">🌳 科技蓝图 <span class="dock-kbd">T</span><span id="sys-badge-tech" class="tab-badge"></span></button>
                <button type="button" class="sys-tab-btn" data-sys-tab="empire">🏦 银行帝国 <span class="dock-kbd">B</span><span id="sys-badge-empire" class="tab-badge"></span></button>
                <button type="button" class="sys-tab-btn" data-sys-tab="codex">📖 图鉴档案 <span class="dock-kbd">C</span></button>
              </div>
              <div class="sys-modal-right">
                <div class="sys-cash-chip">
                  <img src="${cashIcon}" alt="cash" />
                  <span id="sys-modal-cash" class="mono">¥0</span>
                </div>
                <button id="btn-close-sys-modal" type="button" class="px-btn sm">✕ 关闭</button>
              </div>
            </div>
            <div id="sys-modal-body" class="sys-modal-body"></div>
          </div>
        </div>

        <!-- RED-LINE GROWTH MODAL -->
        <div id="chart-modal" class="modal-backdrop">
          <div class="modal-box">
            <div class="modal-head">
              <span class="modal-title">📈 资产成长红线曲线（对数坐标 · 节奏监控）</span>
              <div class="modal-head-acts">
                <button id="btn-export-analytics" type="button" class="px-btn sm jade">📋 复制分析</button>
                <button id="btn-submit-github" type="button" class="px-btn sm cyan" data-act="submitGithubIssue" title="一键打开 GitHub Issues 自动填入本次游玩路径报告">📤 提交到 GitHub</button>
                <button id="btn-close-chart" type="button" class="px-btn sm">关闭</button>
              </div>
            </div>
            <div class="modal-body">
              <div id="finale-king-card" class="finale-king-card">
                <div class="finale-king-line">
                  <span>👑 传奇赌石之王</span>
                  <input id="finale-king-input" class="finale-king-input" type="text" maxlength="16" placeholder="输入你的名字" />
                  <span>，您已称霸多元宇宙。</span>
                  <button id="btn-save-king-name" type="button" class="px-btn sm gold">✨ 铭刻尊名</button>
                </div>
                <div id="finale-king-sub" class="finale-king-sub">铭刻尊名后，将在顶栏常驻展示「恭迎 您的尊名 王者归来」！</div>
              </div>
              <canvas id="modal-chart-canvas" class="modal-chart-canvas"></canvas>
              <div id="modal-chart-stats" class="summary-grid"></div>
            </div>
          </div>
        </div>

        <!-- PRIMORDIAL GEM REVEAL MODAL -->
        <div id="gem-modal" class="modal-backdrop">
          <div class="modal-box cosmic-modal">
            <div class="modal-head">
              <span id="gem-modal-title" class="modal-title" style="color:#f5d0fe;">✨ 太初圣玉现世！</span>
              <button id="btn-close-gem" type="button" class="px-btn sm violet">收入星盘</button>
            </div>
            <div id="gem-modal-body" class="modal-body"></div>
          </div>
        </div>

        <!-- FLOATING TOAST -->
        <div id="ui-toast" class="ui-toast"></div>
      `;

      // Cache core DOM refs
      const $ = (id) => document.getElementById(id);
      this.refs = {
        app,
        mainStage: $("main-stage"),
        stageBgEra1: $("stage-bg-era1"),
        stageBgEra2: $("stage-bg-era2"),
        brandTitleTrigger: $("brand-title-trigger"),
        fxCanvas: $("fx-canvas"),
        stage25dFloor: $("stage25d-floor"),
        stage25dCanvas: $("stage25d-canvas"),
        st1ActionPop: $("st1-action-pop"),
        trayItemPop: $("tray-item-pop"),
        trays25d: $("trays-25d"),
        traysCollapsedBar: $("trays-collapsed-bar"),
        traysCollapsedSummary: $("trays-collapsed-summary"),
        btnToggleTrays25d: $("btn-toggle-trays-25d"),
        btnExpandTrays25d: $("btn-expand-trays-25d"),
        rawTrayScatter: $("raw-tray-scatter"),
        finTrayScatter: $("fin-tray-scatter"),
        toast: $("ui-toast"),
        eraBadge: $("hud-era-badge"),
        cashPill: $("hud-cash-pill"),
        cashVal: $("hud-cash-val"),
        passivePill: $("hud-passive-pill"),
        passiveVal: $("hud-passive-val"),
        passiveTip: $("hud-passive-tip"),
        loanBadge: $("hud-loan-badge"),
        redeyeBadge: $("hud-redeye-badge"),
        btnMute: $("btn-mute"),
        btnBossKey: $("btn-boss-key"),
        hudKingWelcome: $("hud-king-welcome"),
        hudKingName: $("hud-king-name"),
        mvUniverseBar: $("mv-universe-bar"),

        station1: $("station-1"),
        st1Title: $("st1-title"),
        st1Count: $("st1-count"),
        st1ModeSwitch: $("st1-mode-switch"),
        st1StepChip: $("st1-step-chip"),
        btnAutoBuy: $("btn-auto-buy"),
        btnSmartFilter: $("btn-smart-filter"),
        smartFilterDrawer: $("smart-filter-drawer"),
        sfSmartSection: $("sf-smart-section"),
        sfAutoPolishSection: $("sf-autopolish-section"),
        sfAutoPolishBtn: $("sf-autopolish-btn"),
        sfAutoSellSection: $("sf-autosell-section"),
        sfShowcaseAutoSellWrap: $("sf-showcase-autosell-wrap"),
        sfEnableBtn: $("sf-enable-btn"),
        sfAutoSellBtn: $("sf-autosell-btn"),
        sfKeepOrdBtn: $("sf-keepord-btn"),
        sfAutoOrderRow: $("sf-autoorder-row"),
        sfAutoOrderBtn: $("sf-autoorder-btn"),
        sfXraySection: $("sf-xray-section"),
        sfXrayBtn: $("sf-xray-btn"),
        sfXrayTable: $("sf-xray-table"),

        st2Machine: $("st2-machine"),
        st2Count: $("st2-count"),
        st2DpsChip: $("st2-dps-chip"),
        st2AutoChip: $("st2-auto-chip"),
        rawTrayCount: $("raw-tray-count"),
        btnRawAutoSell: $("btn-raw-autosell"),
        btnSellAllRaw: $("btn-sell-all-raw"),

        st3Count: $("st3-count"),
        st3SubRow: $("st3-sub-row"),
        st3CraftChip: $("st3-craft-chip"),
        st3ModeSwitch: $("st3-mode-switch"),
        btnScAutoOrder: $("btn-sc-autoorder"),
        btnScAutoSell: $("btn-sc-autosell"),
        btnScKeepOrd: $("btn-sc-keepord"),
        showcaseQuickCount: $("showcase-quick-count"),
        btnSellAllShowcase: $("btn-sell-all-showcase"),

        btnJunkyard: $("btn-junkyard"),
        junkWageTxt: $("junk-wage-txt"),
        feedBox: $("feed-box"),
        devWrap: $("dev-wrap"),
        btnDevToggle: $("btn-dev-toggle"),
        devSpeedLbl: $("dev-speed-lbl"),
        devPopover: $("dev-popover"),

        sidebar: $("sidebar"),
        btnSidebarCollapse: $("btn-sidebar-collapse"),
        sidebarExpandTab: $("sidebar-expand-tab"),
        sideTabs: $("side-tabs"),
        sidebarBody: $("sidebar-body"),
        bottomDock: $("bottom-dock"),
        badgeTech: $("badge-tech"),
        badgeMarket: $("badge-market"),
        badgeMarketMini: $("badge-market-mini"),
        badgeEmpire: $("badge-empire"),
        sysModal: $("sys-modal"),
        sysModalTabs: $("sys-modal-tabs"),
        sysModalCash: $("sys-modal-cash"),
        sysModalBody: $("sys-modal-body"),
        sysBadgeTech: $("sys-badge-tech"),
        sysBadgeEmpire: $("sys-badge-empire"),
        btnCloseSysModal: $("btn-close-sys-modal"),

        chartModal: $("chart-modal"),
        finaleKingCard: $("finale-king-card"),
        finaleKingInput: $("finale-king-input"),
        btnSaveKingName: $("btn-save-king-name"),
        finaleKingSub: $("finale-king-sub"),
        modalChartCanvas: $("modal-chart-canvas"),
        modalChartStats: $("modal-chart-stats"),
        btnExportAnalytics: $("btn-export-analytics"),
        btnSubmitGithub: $("btn-submit-github"),
        gemModal: $("gem-modal"),
        gemModalTitle: $("gem-modal-title"),
        gemModalBody: $("gem-modal-body"),
      };

      this.syncDevWrapVisibility();
      Stage25D.attach(this.refs.stage25dCanvas, this.refs.stage25dFloor, this.refs.mainStage);
      FX.attach(this.refs.fxCanvas, this.refs.mainStage);
      this.updateMuteBtn();
    },

    // ----------------------------------------------------------------------
    // BIND GLOBAL DOM CONTROLS & DELEGATED LISTENERS
    // ----------------------------------------------------------------------

    bindGlobalEvents() {
      const E = getEngine();
      const R = this.refs;

      // Throttled user activity hook (~1s) for accurate active-playtime tracking
      const pingInteraction = () => {
        const now = performance.now();
        if (now - this.lastInteractionPing >= 1000) {
          this.lastInteractionPing = now;
          if (typeof E.notifyUserInteraction === "function") {
            E.notifyUserInteraction();
          }
        }
      };
      window.addEventListener("pointerdown", pingInteraction, { passive: true });
      window.addEventListener("keydown", pingInteraction, { passive: true });

      // Global release helper so holding a cutter on the 2.5D floor can NEVER get stuck!
      this.releaseAllCutterHolds = () => {
        if (!this.heldCutterSlots.size) return;
        for (const idx of Array.from(this.heldCutterSlots)) {
          this.heldCutterSlots.delete(idx);
          if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(idx, false);
        }
        this.requestRender();
      };
      window.addEventListener("pointerup", this.releaseAllCutterHolds, { passive: true });
      window.addEventListener("pointercancel", this.releaseAllCutterHolds, { passive: true });
      window.addEventListener("blur", () => {
        this.releaseAllCutterHolds();
        this.isDraggingLoanSlider = false;
      });

      // Secret 5-click (within 3s) unlock/toggle for Developer Speed Toolbar
      if (R.brandTitleTrigger) {
        R.brandTitleTrigger.addEventListener("click", () => {
          const now = performance.now();
          this._brandClickTimes = this._brandClickTimes.filter((t) => now - t <= 3000);
          this._brandClickTimes.push(now);
          if (this._brandClickTimes.length >= 5) {
            this._brandClickTimes = [];
            this.devModeUnlocked = !this.devModeUnlocked;
            this.syncDevWrapVisibility();
            SoundFX.play(this.devModeUnlocked ? "jade" : "click");
            this.showToast(
              this.devModeUnlocked ? "⚙️ 已开启开发者测速模式" : "🔒 已隐藏开发者测速栏",
              !this.devModeUnlocked
            );
          }
        });
      }

      // Audio mute toggle
      R.btnMute.addEventListener("click", () => {
        SoundFX.toggleMute();
        this.updateMuteBtn();
      });

      // Boss Key button
      if (R.btnBossKey) {
        R.btnBossKey.addEventListener("click", () => {
          this.toggleBossMode();
        });
      }

      // Finale King Welcome Plaque click -> open finale chart modal to view/edit name
      if (R.hudKingWelcome) {
        R.hudKingWelcome.addEventListener("click", () => {
          this.openChartModal(true, true);
        });
      }

      // Finale King Name Save button + Enter key
      const commitKingName = () => {
        if (!R.finaleKingInput) return;
        const val = R.finaleKingInput.value.trim();
        if (typeof E.setMultiverseKingName === "function") {
          E.setMultiverseKingName(val);
        } else if (E.state && E.state.multiverse) {
          E.state.multiverse.kingName = val.slice(0, 16);
        }
        const shown = val || "无名传说";
        if (R.finaleKingSub) {
          R.finaleKingSub.textContent = `✨ 尊名已铭刻！顶栏已亮起「恭迎 ${shown} 王者归来」`;
        }
        SoundFX.play("rare");
        FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.2);
        this.showToast(`👑 传奇赌石之王「${shown}」，恭迎王者归来！`, false);
        this.lastSidebarKey = "";
        this.requestRender();
      };
      if (R.btnSaveKingName) {
        R.btnSaveKingName.addEventListener("click", commitKingName);
      }
      if (R.finaleKingInput) {
        R.finaleKingInput.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            commitKingName();
          }
        });
      }

      // Era 3 Active Universe Bar delegated clicks
      if (R.mvUniverseBar) {
        R.mvUniverseBar.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-mv-act]");
          if (!btn) return;
          const act = btn.getAttribute("data-mv-act");
          if (act === "conquer") {
            const uid = btn.getAttribute("data-uid");
            if (typeof E.conquerUniverse === "function" && E.conquerUniverse(uid)) {
              FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.42);
              SoundFX.play("rare");
              this.lastSidebarKey = "";
              this.requestRender();
            }
          } else if (act === "invertPreset") {
            if (typeof E.applyInvertedAutoPreset === "function") {
              E.applyInvertedAutoPreset();
              SoundFX.play("jade");
              this.showToast("🔄 已切换倒置策略：R1~R3 送切精雕，R4~R5 半明止损！", false);
              this.requestRender();
            }
          } else if (act === "negLoan") {
            const st = E.state;
            const ln = st && st.bank && st.bank.activeLoan;
            if (ln && ln.isNegativeInterest) {
              if (typeof E.repayLoan === "function" && E.repayLoan()) {
                SoundFX.play("rare");
                this.showToast("💸 负息红利已到账！本金全免！", false);
              } else {
                this.showToast("⏳ 负息合约生效中（剩余 ≤15s 可提前领红利，到期自动结算）", true);
              }
            } else if (typeof E.takeMaxNegativeLoan === "function" && E.takeMaxNegativeLoan()) {
              SoundFX.play("cash");
              this.showToast("💸 负息量子印钞已放款！45秒后免还本金再送 +50% 红利！", false);
            }
            this.requestRender();
          } else if (act === "openConsole") {
            this.switchTab("empire");
            SoundFX.play("click");
          }
        });
      }

      // HUD badge quick jumps
      R.loanBadge.addEventListener("click", () => {
        this.switchTab("empire");
        SoundFX.play("click");
      });
      if (R.passivePill) {
        R.passivePill.addEventListener("click", () => {
          this.switchTab("empire");
          SoundFX.play("click");
        });
      }

      // Station 1: Windowing / X-Ray mode toggle
      R.st1ModeSwitch.addEventListener("click", (ev) => {
        const btn = ev.target.closest("button[data-wmode]");
        if (!btn) return;
        const mode = btn.getAttribute("data-wmode");
        if (mode === "xray" && !hasSpaceGem(E.state)) return;
        this.windowMode = mode;
        if (typeof E.setWindowStationMode === "function") E.setWindowStationMode(mode);
        SoundFX.play("click");
        this.requestRender();
      });

      // Station 1: Auto-Buy toggle
      R.btnAutoBuy.addEventListener("click", () => {
        if (!E.state) return;
        if (typeof E.setAutoBuyEnabled === "function") E.setAutoBuyEnabled(!E.state.autoBuyEnabled);
        else E.state.autoBuyEnabled = !E.state.autoBuyEnabled;
        if (typeof E.save === "function") E.save();
        SoundFX.play("click");
        this.requestRender();
      });

      // Station 1: Smart Filter drawer toggle & options
      R.btnSmartFilter.addEventListener("click", () => {
        this.smartFilterOpen = !this.smartFilterOpen;
        R.smartFilterDrawer.classList.toggle("open", this.smartFilterOpen);
        SoundFX.play("click");
      });

      R.smartFilterDrawer.addEventListener("click", (ev) => {
        const st = E.state;
        if (!st) return;
        if (!st.autoRules) st.autoRules = {};
        const ar = st.autoRules;
        const t = ev.target.closest("button");
        if (!t) return;

        if (t.id === "sf-enable-btn") {
          this.setRuleSafe("enabled", !ar.enabled);
        } else if (t.id === "sf-autopolish-btn") {
          const cur = !!ar.autoPolishEnabled;
          this.setRuleSafe("autoPolishEnabled", !cur);
        } else if (t.id === "sf-xray-btn") {
          this.setRuleSafe("autoXrayEnabled", !ar.autoXrayEnabled);
        } else if (t.id === "sf-autosell-btn") {
          this.setRuleSafe("autoSellShowcase", !ar.autoSellShowcase);
        } else if (t.id === "sf-keepord-btn") {
          const curKeep = ar.autoSellKeepForOrders !== false;
          this.setRuleSafe("autoSellKeepForOrders", !curKeep);
        } else if (t.id === "sf-autoorder-btn") {
          this.setRuleSafe("autoDeliverOrders", !ar.autoDeliverOrders);
        } else if (t.dataset.sfWin) {
          this.setRuleSafe("windowTargetCount", Number(t.dataset.sfWin));
        } else if (t.dataset.sfRatio) {
          this.setRuleSafe("minSemiRatioToCut", Number(t.dataset.sfRatio));
        } else if (t.dataset.sfFast !== undefined) {
          const v = Number(t.dataset.sfFast);
          this.setRuleSafe("minRankFastPolish", v);
          if (v > 0 && "minRankToPolish" in ar) {
            this.setRuleSafe("minRankToPolish", v);
          }
        } else if (t.dataset.sfMaster !== undefined) {
          const v = Number(t.dataset.sfMaster);
          this.setRuleSafe("minRankMasterPolish", v);
        } else if (t.dataset.sfSellraw !== undefined) {
          const v = Number(t.dataset.sfSellraw);
          this.setRuleSafe("autoSellRawBelowRank", v);
          if ("autoSellBelowRank" in ar) {
            this.setRuleSafe("autoSellBelowRank", v);
          }
        } else if (t.dataset.xrayRank && t.dataset.xrayAct) {
          const rank = Number(t.dataset.xrayRank);
          const act = t.dataset.xrayAct;
          if (typeof E.setXrayRarityAction === "function") {
            E.setXrayRarityAction(rank, act);
          } else {
            if (!ar.xrayActions) ar.xrayActions = { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
            ar.xrayActions[rank] = act;
            this.setRuleSafe("xrayActions", ar.xrayActions);
          }
        }
        SoundFX.play("click");
        this.requestRender();
      });

      // 2.5D Bottom Freeform Trays Hide/Show Toggle
      if (R.btnToggleTrays25d) {
        R.btnToggleTrays25d.addEventListener("click", () => {
          this.toggleTrays25d();
          SoundFX.play("click");
        });
      }
      if (R.btnExpandTrays25d) {
        R.btnExpandTrays25d.addEventListener("click", () => {
          this.toggleTrays25d(false);
          SoundFX.play("click");
        });
      }

      // 2.5D LIVING WORKBENCH CANVAS INTERACTIONS (Click, DblClick, Hold-Boost!)
      if (R.stage25dCanvas) {
        R.stage25dCanvas.addEventListener("pointermove", (ev) => {
          const hit = Stage25D.hitTest(ev.clientX, ev.clientY);
          Stage25D.hoverKey = hit ? `${hit.type}:${hit.idx}` : "";
          R.stage25dCanvas.style.cursor = hit ? "pointer" : "default";
        });
        R.stage25dCanvas.addEventListener("pointerleave", () => {
          Stage25D.hoverKey = "";
          R.stage25dCanvas.style.cursor = "default";
        });

        R.stage25dCanvas.addEventListener("pointerdown", (ev) => {
          const hit = Stage25D.hitTest(ev.clientX, ev.clientY);
          const st = E.state;
          if (!hit || !st) return;
          if (hit.type === "st2") {
            const cs = st.cutSlots && st.cutSlots[hit.idx];
            if (cs && cs.stoneId && (cs.transitRemaining || 0) <= 0 && (cs.durability || 0) > 0 && !cs.repairing) {
              ev.preventDefault();
              this.heldCutterSlots.add(hit.idx);
              if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(hit.idx, true);
              SoundFX.play("cut");
              const p = Stage25D.getStationStagePos(2, hit.idx);
              if (p) FX.spawnSparks(p.x, p.y, 8, true);
              this.requestRender();
            }
          }
        });

        R.stage25dCanvas.addEventListener("click", (ev) => {
          const hit = Stage25D.hitTest(ev.clientX, ev.clientY);
          const st = E.state;
          if (!st) return;
          if (!hit) {
            this.closeStagePops();
            this.requestRender();
            return;
          }

          if (hit.type === "st1") {
            this.selectedTrayItem = null;
            if (R.trayItemPop) R.trayItemPop.classList.remove("open");
            const ws = st.windowSlots && st.windowSlots[hit.idx];
            if (!ws) {
              const ok = typeof E.buyStoneToWindow === "function" && E.buyStoneToWindow(st.selectedStoneId);
              if (ok) {
                SoundFX.play("click");
                this.selectedSt1Slot = hit.idx;
                this._lastSt1PopSig = "";
              } else {
                this.showToast("现金不足，可先左下角打工或售出库存！", true);
              }
            } else {
              this.selectedSt1Slot = this.selectedSt1Slot === hit.idx ? -1 : hit.idx;
              this._lastSt1PopSig = "";
              SoundFX.play("click");
            }
            this.requestRender();
          } else if (hit.type === "st2") {
            const cs = st.cutSlots && st.cutSlots[hit.idx];
            if (cs && ((cs.durability || 0) <= 0 || cs.repairing)) {
              if (typeof E.manualRepairCutter === "function") E.manualRepairCutter(hit.idx);
              SoundFX.play("repair");
              const p = Stage25D.getStationStagePos(2, hit.idx);
              if (p) FX.spawnFloat(p.x, p.y - 18, "⚡ 瞬间冷却恢复!", "#38bdf8", false);
              this.requestRender();
            }
          } else if (hit.type === "st3Locked") {
            this.techMapView = "earth";
            this.selectedTechId = "tech_polish_tier";
            this.openSysModal("tech");
            SoundFX.play("click");
          } else if (hit.type === "st3Mode") {
            const modes = Array.isArray(st.polishSlotModes) ? st.polishSlotModes : ["master", "master", "master"];
            const nextMode = modes[hit.idx] === "fast" ? "master" : "fast";
            this.setPolishSlotModeSafe(hit.idx, nextMode);
            SoundFX.play("click");
            this.requestRender();
          }
        });

        R.stage25dCanvas.addEventListener("dblclick", (ev) => {
          const hit = Stage25D.hitTest(ev.clientX, ev.clientY);
          const st = E.state;
          if (!hit || !st || hit.type !== "st1") return;
          const ws = st.windowSlots && st.windowSlots[hit.idx];
          if (ws && !ws.working) {
            if (typeof E.sendWindowToCutter === "function" && E.sendWindowToCutter(hit.idx)) {
              this.selectedSt1Slot = -1;
              this._lastSt1PopSig = "";
              if (R.st1ActionPop) R.st1ActionPop.classList.remove("open");
              SoundFX.play(ws.gemIntercepted ? "rare" : "click");
              this.requestRender();
            }
          }
        });
      }

      // Station 1 Floating Action Popover Delegated Clicks
      if (R.st1ActionPop) {
        R.st1ActionPop.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-st1-act]");
          if (!btn || btn.disabled) return;
          ev.stopPropagation();
          const act = btn.getAttribute("data-st1-act");
          const idx = Number(btn.getAttribute("data-idx"));
          if (act === "closePop") {
            this.selectedSt1Slot = -1;
            this._lastSt1PopSig = "";
            R.st1ActionPop.classList.remove("open");
            return;
          }
          const p = Stage25D.getStationStagePos(1, idx) || { x: FX.w * 0.17, y: FX.h * 0.42 };
          if (act === "winLock") {
            if (typeof E.toggleLockWindowSlot === "function") E.toggleLockWindowSlot(idx);
            SoundFX.play("click");
          } else if (act === "winRub") {
            if (typeof E.startWindowOpen === "function") E.startWindowOpen(idx);
            SoundFX.play("window");
            FX.spawnSparks(p.x, p.y, 7, false);
          } else if (act === "winSell") {
            const sl = E.state && E.state.windowSlots && E.state.windowSlots[idx];
            const offer = sl ? sl.semiOffer || 0 : 0;
            if (typeof E.sellSemiOpen === "function") E.sellSemiOpen(idx);
            SoundFX.play("cash");
            FX.spawnFloat(p.x, p.y - 12, "+" + fmtCash(offer), "#34d399", false);
            this.selectedSt1Slot = -1;
            this._lastSt1PopSig = "";
            R.st1ActionPop.classList.remove("open");
          } else if (act === "winCut") {
            const sl = E.state && E.state.windowSlots && E.state.windowSlots[idx];
            const isGem = !!(sl && sl.gemIntercepted);
            if (typeof E.sendWindowToCutter === "function" && E.sendWindowToCutter(idx)) {
              SoundFX.play(isGem ? "rare" : "click");
              if (isGem) FX.spawnRainbowNova(p.x, p.y);
              this.selectedSt1Slot = -1;
              this._lastSt1PopSig = "";
              R.st1ActionPop.classList.remove("open");
            }
          }
          this.requestRender();
        });
      }

      // Freeform Scattered Raw & Finished Tray Token Click -> Detail & Action Popover!
      const handleTrayTokenClick = (kind, ev) => {
        const tok = ev.target.closest(".scatter-token[data-uid]");
        if (!tok) return;
        ev.stopPropagation();
        const uid = tok.getAttribute("data-uid");
        this.selectedSt1Slot = -1;
        this._lastSt1PopSig = "";
        if (R.st1ActionPop) R.st1ActionPop.classList.remove("open");
        let anchorX = kind === "raw" ? Stage25D.w * 0.25 : Stage25D.w * 0.75;
        if (R.stage25dFloor) {
          const fr = R.stage25dFloor.getBoundingClientRect();
          const tr = tok.getBoundingClientRect();
          anchorX = (tr.left + tr.width * 0.5) - fr.left;
        }
        if (this.selectedTrayItem && this.selectedTrayItem.kind === kind && String(this.selectedTrayItem.uid) === String(uid)) {
          this.selectedTrayItem = null;
          this._lastTrayPopSig = "";
          if (R.trayItemPop) R.trayItemPop.classList.remove("open");
        } else {
          this.selectedTrayItem = { kind, uid, anchorX };
          this._lastTrayPopSig = "";
        }
        SoundFX.play("click");
        this.requestRender();
      };
      if (R.rawTrayScatter) R.rawTrayScatter.addEventListener("click", (ev) => handleTrayTokenClick("raw", ev));
      if (R.finTrayScatter) R.finTrayScatter.addEventListener("click", (ev) => handleTrayTokenClick("fin", ev));

      // Tray Item Detail Popover Actions (including exact Overhead Claw fromX!)
      if (R.trayItemPop) {
        R.trayItemPop.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-tray-act]");
          if (!btn || btn.disabled) return;
          ev.stopPropagation();
          const act = btn.getAttribute("data-tray-act");
          const uid = btn.getAttribute("data-uid");
          if (act === "closePop") {
            this.selectedTrayItem = null;
            this._lastTrayPopSig = "";
            R.trayItemPop.classList.remove("open");
            return;
          }
          if (act === "polishFast" || act === "polishMaster") {
            const it = (E.state.rawTray || []).find((x) => String(x.uid) === String(uid));
            if (it && typeof E.sendRawToPolish === "function") {
              const clawX = this.selectedTrayItem ? this.selectedTrayItem.anchorX : null;
              E.sendRawToPolish(it.uid, act === "polishFast" ? "fast" : "master", clawX);
              SoundFX.play("click");
              this.selectedTrayItem = null;
              this._lastTrayPopSig = "";
              R.trayItemPop.classList.remove("open");
            }
          } else if (act === "sellRaw") {
            const it = (E.state.rawTray || []).find((x) => String(x.uid) === String(uid));
            const val = it ? (typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(it) : (it.baseValue || 0)) : 0;
            if (it && typeof E.sellRawTrayItem === "function") E.sellRawTrayItem(it.uid);
            SoundFX.play("cash");
            const p = FX.centerOf(btn);
            FX.spawnFloat(p.x, p.y - 12, "+" + fmtCash(val), "#34d399", false);
            this.selectedTrayItem = null;
            this._lastTrayPopSig = "";
            R.trayItemPop.classList.remove("open");
          } else if (act === "lockFin") {
            const it = (E.state.showcase || []).find((x) => String(x.uid) === String(uid));
            if (it && typeof E.toggleLockShowcase === "function") E.toggleLockShowcase(it.uid);
            SoundFX.play("click");
          } else if (act === "sellFin") {
            const it = (E.state.showcase || []).find((x) => String(x.uid) === String(uid));
            const val = it ? (typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0)) : 0;
            if (it && typeof E.sellShowcaseItem === "function") E.sellShowcaseItem(it.uid);
            SoundFX.play("cash");
            const p = FX.centerOf(btn);
            FX.spawnFloat(p.x, p.y - 12, "+" + fmtCash(val), "#34d399", false);
            this.selectedTrayItem = null;
            this._lastTrayPopSig = "";
            R.trayItemPop.classList.remove("open");
          } else if (act === "deliverOrder") {
            const ordIdx = Number(btn.getAttribute("data-ord-idx"));
            if (!Number.isNaN(ordIdx) && typeof E.deliverOrder === "function") {
              E.deliverOrder(ordIdx);
              this.selectedTrayItem = null;
              this._lastTrayPopSig = "";
              R.trayItemPop.classList.remove("open");
            }
          }
          this.requestRender();
        });
      }

      // Raw Tray quick bulk controls
      if (R.btnRawAutoSell) {
        R.btnRawAutoSell.addEventListener("click", () => {
          const st = E.state;
          if (!st || !st.autoRules) return;
          const cur = st.autoRules.autoSellRawBelowRank != null
            ? Number(st.autoRules.autoSellRawBelowRank)
            : (st.autoRules.autoSellBelowRank != null ? Number(st.autoRules.autoSellBelowRank) : 1);
          const cycle = [1, 2, 3, 4, 5, 6];
          const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
          this.setRuleSafe("autoSellRawBelowRank", next);
          if ("autoSellBelowRank" in st.autoRules) {
            this.setRuleSafe("autoSellBelowRank", next);
          }
          SoundFX.play("click");
          this.requestRender();
        });
      }

      if (R.btnSellAllRaw) {
        R.btnSellAllRaw.addEventListener("click", () => {
          const st = E.state;
          const getVal = (it) => (typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(it) : (it.baseValue || 0));
          const total = (st && st.rawTray || []).reduce((s, it) => s + getVal(it), 0);
          if (typeof E.sellAllRawTray === "function") E.sellAllRawTray();
          if (total > 0) {
            SoundFX.play("cash");
            const p = FX.centerOf(R.btnSellAllRaw);
            FX.spawnFloat(p.x, p.y - 10, "+" + fmtCash(total), "#34d399", false);
          }
          this.selectedTrayItem = null;
          if (R.trayItemPop) R.trayItemPop.classList.remove("open");
          this.requestRender();
        });
      }

      // Station 3: All-Slots Polish shortcut + Showcase Auto-Sell controls
      if (R.st3ModeSwitch) {
        R.st3ModeSwitch.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-pmode]");
          if (!btn) return;
          const mode = btn.getAttribute("data-pmode");
          for (let s = 0; s < 3; s++) {
            this.setPolishSlotModeSafe(s, mode);
          }
          if (typeof E.setPolishMode === "function") E.setPolishMode(mode);
          SoundFX.play("click");
          this.requestRender();
        });
      }

      if (R.btnScAutoOrder) {
        R.btnScAutoOrder.addEventListener("click", () => {
          const st = E.state;
          if (!st) return;
          const cur = !!(st.autoRules && st.autoRules.autoDeliverOrders);
          this.setRuleSafe("autoDeliverOrders", !cur);
          SoundFX.play("click");
          this.requestRender();
        });
      }

      if (R.btnScAutoSell) {
        R.btnScAutoSell.addEventListener("click", () => {
          const st = E.state;
          if (!st) return;
          const cur = !!(st.autoRules && st.autoRules.autoSellShowcase);
          this.setRuleSafe("autoSellShowcase", !cur);
          SoundFX.play("click");
          this.requestRender();
        });
      }

      if (R.btnScKeepOrd) {
        R.btnScKeepOrd.addEventListener("click", () => {
          const st = E.state;
          if (!st) return;
          const cur = !st.autoRules || st.autoRules.autoSellKeepForOrders !== false;
          this.setRuleSafe("autoSellKeepForOrders", !cur);
          SoundFX.play("click");
          this.requestRender();
        });
      }

      if (R.btnSellAllShowcase) {
        R.btnSellAllShowcase.addEventListener("click", () => {
          const st = E.state;
          let est = 0;
          for (const it of (st && st.showcase) || []) {
            if (!it.locked) {
              est += typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
            }
          }
          if (typeof E.sellAllUnlockedShowcase === "function") E.sellAllUnlockedShowcase();
          if (est > 0) {
            SoundFX.play("cash");
            const p = FX.centerOf(R.btnSellAllShowcase);
            FX.spawnFloat(p.x, p.y - 10, "+" + fmtCash(est), "#34d399", true);
          }
          this.selectedTrayItem = null;
          if (R.trayItemPop) R.trayItemPop.classList.remove("open");
          this.requestRender();
        });
      }

      // Bottom bar: Junkyard work
      R.btnJunkyard.addEventListener("click", () => {
        const earned = typeof E.doJunkyardWork === "function" ? E.doJunkyardWork() : 0;
        SoundFX.play("cash");
        const p = FX.centerOf(R.btnJunkyard);
        const red = !!(E.state && E.state.redEye && E.state.redEye.active);
        FX.spawnFloat(p.x + 20, p.y - 14, "+" + fmtCash(earned || getJunkWage(E.state)), red ? "#fca5a5" : "#fbbf24", red);
        FX.spawnSparks(p.x, p.y, red ? 8 : 4, red);
        this.requestRender();
      });

      // Chart Modal close & Analytics Export / GitHub Issue Submit
      const btnOpenChart = document.getElementById("btn-open-chart");
      if (btnOpenChart) btnOpenChart.addEventListener("click", () => this.openChartModal(true));
      document.getElementById("btn-close-chart").addEventListener("click", () => this.openChartModal(false));
      if (R.btnExportAnalytics) {
        R.btnExportAnalytics.addEventListener("click", () => this.copyAnalyticsReport());
      }
      if (R.btnSubmitGithub) {
        R.btnSubmitGithub.addEventListener("click", () => this.submitGithubIssueReport());
      }
      R.chartModal.addEventListener("click", (ev) => {
        if (ev.target === R.chartModal) this.openChartModal(false);
      });

      // Bottom Command Dock -> Large System Modals (Tech Blueprint / Bank Empire / Codex Archive)
      if (R.bottomDock) {
        R.bottomDock.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-open-modal]");
          if (!btn) return;
          const m = btn.getAttribute("data-open-modal");
          if (this.activeSysModal === m) this.closeSysModal();
          else this.openSysModal(m);
          SoundFX.play("click");
        });
      }

      // Unified System Modal Header Tabs, Backdrop & Delegated Actions
      if (R.sysModalTabs) {
        R.sysModalTabs.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-sys-tab]");
          if (!btn) return;
          this.openSysModal(btn.getAttribute("data-sys-tab"));
          SoundFX.play("click");
        });
      }
      if (R.btnCloseSysModal) {
        R.btnCloseSysModal.addEventListener("click", () => {
          this.closeSysModal();
          SoundFX.play("click");
        });
      }
      if (R.sysModal) {
        R.sysModal.addEventListener("click", (ev) => {
          if (ev.target === R.sysModal) {
            this.closeSysModal();
            SoundFX.play("click");
          }
        });
      }
      if (R.sysModalBody) {
        R.sysModalBody.addEventListener("pointerdown", () => {
          this.isPointerInModal = true;
        });
        R.sysModalBody.addEventListener("click", (ev) => this.handleSysModalClick(ev));
        R.sysModalBody.addEventListener("dblclick", (ev) => this.handleSysModalDblClick(ev));
        R.sysModalBody.addEventListener("input", (ev) => this.handleSidebarInput(ev));
      }

      // Slim Right Sidebar Collapse / Reopen
      if (R.btnSidebarCollapse) {
        R.btnSidebarCollapse.addEventListener("click", () => {
          this.toggleSidebarCollapsed(true);
          SoundFX.play("click");
        });
      }
      if (R.sidebarExpandTab) {
        R.sidebarExpandTab.addEventListener("click", () => {
          this.toggleSidebarCollapsed(false);
          SoundFX.play("click");
        });
      }

      // Gem Modal close
      document.getElementById("btn-close-gem").addEventListener("click", () => this.closeGemModal());
      R.gemModal.addEventListener("click", (ev) => {
        if (ev.target === R.gemModal) this.closeGemModal();
      });

      // Dev Popover toggle & buttons
      R.btnDevToggle.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.devOpen = !this.devOpen;
        R.devPopover.classList.toggle("open", this.devOpen);
        R.btnDevToggle.classList.toggle("open", this.devOpen);
        SoundFX.play("click");
      });

      document.addEventListener("click", (ev) => {
        if (this.devOpen && !ev.target.closest(".dev-wrap")) {
          this.devOpen = false;
          R.devPopover.classList.remove("open");
          R.btnDevToggle.classList.remove("open");
        }
      });

      R.devPopover.addEventListener("click", (ev) => {
        const btn = ev.target.closest("button");
        if (!btn) return;
        if (btn.dataset.devSpeed) {
          const mult = Number(btn.dataset.devSpeed);
          if (typeof E.devSetTimeScale === "function") E.devSetTimeScale(mult);
          SoundFX.play("click");
        } else if (btn.dataset.devJump) {
          if (typeof E.devJumpToStage === "function") E.devJumpToStage(btn.dataset.devJump);
          SoundFX.play("rare");
          this.closeStagePops();
          Stage25D.transits = [];
          this.expandedShowcaseGroupsQuick.clear();
          this.expandedShowcaseGroupsTab.clear();
          this.lastSidebarKey = "";
          this.lastSysModalKey = "";
          this.lastRawScatterKey = "";
          this.lastFinScatterKey = "";
        } else if (btn.dataset.devAct === "redeye") {
          if (typeof E.devTriggerRedEye === "function") E.devTriggerRedEye();
          else this.triggerRedEyeVisual("开发测试：红眼狂怒模式！");
        } else if (btn.dataset.devAct === "funds") {
          if (typeof E.devGrantTestFunds === "function") E.devGrantTestFunds();
          SoundFX.play("cash");
        } else if (btn.dataset.devAct === "reset") {
          if (window.confirm("确定清空存档并重新开始《灵玉开山》v5.0？")) {
            if (typeof E.resetSave === "function") E.resetSave();
            this.windowMode = "window";
            this.activeTechBranch = "windowing";
            this.closeStagePops();
            Stage25D.transits = [];
            this.expandedShowcaseGroupsQuick.clear();
            this.expandedShowcaseGroupsTab.clear();
            this.lastSidebarKey = "";
            this.lastRawScatterKey = "";
            this.lastFinScatterKey = "";
            SoundFX.play("click");
          }
        }
        this.requestRender();
      });

      // Right Sidebar Tabs
      R.sideTabs.addEventListener("click", (ev) => {
        const btn = ev.target.closest("button[data-tab]");
        if (!btn) return;
        this.switchTab(btn.getAttribute("data-tab"));
        SoundFX.play("click");
      });

      // Protect sidebar buttons from mid-click DOM replacement
      R.sidebarBody.addEventListener("pointerdown", () => {
        this.isPointerInSidebar = true;
      });
      window.addEventListener("pointerup", () => {
        if (this.isPointerInSidebar) {
          this.isPointerInSidebar = false;
          this.requestRender();
        }
        if (this.isPointerInModal) {
          this.isPointerInModal = false;
          this.requestRender();
        }
        if (this.isDraggingLoanSlider) {
          this.isDraggingLoanSlider = false;
          this.requestRender();
        }
      });

      // Right Sidebar Delegated Click & Input Handler
      R.sidebarBody.addEventListener("click", (ev) => this.handleSidebarClick(ev));
      R.sidebarBody.addEventListener("input", (ev) => this.handleSidebarInput(ev));

      // Keyboard shortcuts (Esc / F2 ALWAYS instant Boss Key; T/B/C toggle system modals)
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" || ev.key === "F2") {
          ev.preventDefault();
          this.toggleBossMode();
          return;
        }
        if (this.bossActive) return;
        if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA" || ev.target.tagName === "SELECT")) return;
        const low = (ev.key || "").toLowerCase();
        if (low === "t") {
          ev.preventDefault();
          if (this.activeSysModal === "tech") this.closeSysModal();
          else this.openSysModal("tech");
          SoundFX.play("click");
          return;
        }
        if (low === "b") {
          ev.preventDefault();
          if (this.activeSysModal === "empire") this.closeSysModal();
          else this.openSysModal("empire");
          SoundFX.play("click");
          return;
        }
        if (low === "c") {
          ev.preventDefault();
          if (this.activeSysModal === "codex") this.closeSysModal();
          else this.openSysModal("codex");
          SoundFX.play("click");
          return;
        }
        if (ev.key === "1" || ev.key === "2" || ev.key === "3") {
          if (this.activeSysModal || this.chartModalOpen || this.gemModalOpen) return;
          const idx = Number(ev.key) - 1;
          const sl = E.state && E.state.windowSlots && E.state.windowSlots[idx];
          if (sl && !sl.working && typeof E.startWindowOpen === "function") {
            E.startWindowOpen(idx);
            SoundFX.play("window");
            this.requestRender();
          }
        }
      });
    },

    // ----------------------------------------------------------------------
    // BOSS KEY CONTROLLER (STATIC WEEKLY REPORT + STEALTH ERP MANUAL SHEET)
    // ----------------------------------------------------------------------

    setFavicon(uri) {
      let link = document.getElementById("dynamic-favicon");
      if (!link) {
        link = document.createElement("link");
        link.id = "dynamic-favicon";
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = uri;
    },

    syncUiPauseTimers() {
      const st = getEngine().state;
      if (st) {
        st.uiPausedTimers = !!(this.chartModalOpen || this.gemModalOpen || this.bossActive);
      }
    },

    initBossScreen() {
      this.origTitle = document.title || "《灵玉开山》v3.5 — 3站赌石流水线像素试玩版";
      this.bossActive = false;
      this.bossSheet = "report"; // "report" (100% static safe disguise) | "erp" (stealth manual workbench)
      this.bossFilter = "all";
      this.bossSearch = "";
      this.bossStoneSelKey = "";
      this.bossRefs = null;
      try {
        this.bossBgMode = localStorage.getItem("lyks_v3_boss_bg") === "pause" ? "pause" : "bg";
      } catch (_) {
        this.bossBgMode = "bg";
      }
      this.setFavicon(GAME_FAVICON_URI);

      let el = document.getElementById("boss-screen");
      if (!el) {
        el = document.createElement("div");
        el.id = "boss-screen";
        el.setAttribute("aria-hidden", "true");
        document.body.appendChild(el);
      }
      this.bossEl = el;
      this.mountBossShell();

      el.addEventListener("click", (ev) => this.handleBossClick(ev));
      el.addEventListener("input", (ev) => {
        if (ev.target && ev.target.id === "boss-search-input") {
          this.bossSearch = ev.target.value || "";
          if (this.bossSheet === "report") this.renderBossTableOnly();
        }
      });
      el.addEventListener("change", (ev) => {
        const E = getEngine();
        if (ev.target && ev.target.id === "boss-stone-sel") {
          const sid = ev.target.value;
          if (typeof E.setSelectedStone === "function") E.setSelectedStone(sid);
          this.renderBossScreen();
        }
      });
    },

    mountBossShell() {
      if (!this.bossEl) return;

      const buildTabsHtml = (prefix) => `
        <div class="boss-sheet-bar">
          <div class="boss-tabs">
            <button type="button" class="boss-tab" data-boss-filter="all">全部项目 (7)</button>
            <button type="button" class="boss-tab" data-boss-filter="core">核心链路 (3)</button>
            <button type="button" class="boss-tab" data-boss-filter="perf">性能专项 (3)</button>
            <button type="button" class="boss-tab" data-boss-filter="archived">已归档 (1)</button>
            <span class="boss-tab-sep"></span>
            <button type="button" class="boss-tab boss-erp-tab-btn" data-boss-sheet="erp" title="在白底表格界面内低调执行采购、初检、加急切割与核销结算">产线质检台账</button>
          </div>
          <div class="boss-sync-status">
            <span><span id="${prefix}-sync-dot" class="boss-sync-dot"></span><span id="${prefix}-sync-txt">云端协同已同步 · 自动保存正常</span></span>
          </div>
        </div>
      `;

      const qcRowsHtml = [0, 1, 2]
        .map(
          (i) => `
            <tr id="b-qc-row-${i}">
              <td class="boss-code">QC-0${i + 1}</td>
              <td id="b-qc-name-${i}">初检工位 #${i + 1}（空闲）</td>
              <td><span id="b-qc-pill-${i}" class="boss-pill gray">待入料</span></td>
              <td id="b-qc-detail-${i}" style="color:#57606a;">—</td>
              <td class="boss-actions-cell">
                <button id="b-qc-buy-${i}" type="button" class="boss-btn sm" data-boss-act="buyStone">入库 1 批</button>
                <button id="b-qc-check-${i}" type="button" class="boss-btn sm" data-boss-act="winCheck" data-idx="${i}" style="display:none;">执行抽检</button>
                <button id="b-qc-sell-${i}" type="button" class="boss-btn sm" data-boss-act="winSell" data-idx="${i}" style="display:none;">折价退回</button>
                <button id="b-qc-cut-${i}" type="button" class="boss-btn sm primary" data-boss-act="winCut" data-idx="${i}" style="display:none;">流转下道</button>
              </td>
            </tr>
          `
        )
        .join("");

      const cutRowsHtml = [0, 1, 2]
        .map(
          (i) => `
            <tr id="b-cut-row-${i}">
              <td class="boss-code">CUT-0${i + 1}</td>
              <td id="b-cut-name-${i}">切割工位 #${i + 1}（空闲）</td>
              <td><span id="b-cut-pill-${i}" class="boss-pill gray">待机</span></td>
              <td id="b-cut-detail-${i}" style="color:#57606a;">设备耐久 100%</td>
              <td class="boss-actions-cell">
                <button id="b-cut-boost-${i}" type="button" class="boss-btn sm" data-boss-act="cutBoost" data-idx="${i}">人工加急 +3s</button>
                <button id="b-cut-repair-${i}" type="button" class="boss-btn sm" data-boss-act="cutRepair" data-idx="${i}">免费维保</button>
              </td>
            </tr>
          `
        )
        .join("");

      this.bossEl.innerHTML = `
        <div class="boss-header">
          <div class="boss-brand">
            <span class="boss-logo-box">⊞</span>
            <div class="boss-breadcrumb">工作台 / 交付管理 / <strong id="boss-crumb-name">Q4 研发交付进度周报</strong></div>
          </div>
          <div class="boss-header-right">
            <input id="boss-search-input" class="boss-search" type="text" placeholder="筛选编号、项目名或负责人..." value="" />
            <button id="boss-bg-btn" type="button" class="boss-btn subtle-active" data-boss-act="toggleBgMode" title="切换隐藏期间后台继续运行或完全暂停（银行还款倒计时在两种模式下均已自动冻结）">同步: 后台运行</button>
            <button id="boss-csv-btn" type="button" class="boss-btn" data-boss-act="exportCsv">导出 CSV</button>
            <button type="button" class="boss-btn primary" data-boss-act="exit" title="按 Esc 键返回">刷新视图</button>
          </div>
        </div>
        <div class="boss-body">
          <!-- SHEET 1: 100% STATIC SAFE WEEKLY REPORT -->
          <div id="boss-view-report" style="display:flex;flex-direction:column;gap:16px;">
            <div class="boss-kpis">
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">本季度交付达成率</div>
                <div class="boss-kpi-val">94.2%</div>
                <div class="boss-kpi-sub">较上周 +1.8%</div>
              </div>
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">进行中迭代项</div>
                <div class="boss-kpi-val">28</div>
                <div class="boss-kpi-sub muted">其中高优 6 项</div>
              </div>
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">线上 P0 / P1 故障</div>
                <div class="boss-kpi-val">0</div>
                <div class="boss-kpi-sub">连续稳定运行 46 天</div>
              </div>
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">平均需求交付周期</div>
                <div class="boss-kpi-val">6.4 天</div>
                <div class="boss-kpi-sub muted">目标 ≤ 7.0 天</div>
              </div>
            </div>
            <div class="boss-sheet">
              ${buildTabsHtml("rep")}
              <div class="boss-table-wrap">
                <table class="boss-table">
                  <thead>
                    <tr>
                      <th>编号</th>
                      <th>事项名称</th>
                      <th>负责人</th>
                      <th>进度</th>
                      <th>当前状态</th>
                      <th>下一里程碑</th>
                      <th>最近更新</th>
                    </tr>
                  </thead>
                  <tbody id="boss-report-tbody"></tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- SHEET 2: PERSISTENT ZERO-FLICKER STEALTH ERP WORKBENCH -->
          <div id="boss-view-erp" style="display:none;flex-direction:column;gap:16px;">
            <div class="boss-kpis">
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">账面流动资金</div>
                <div id="b-kpi-0-val" class="boss-kpi-val">¥0</div>
                <div id="b-kpi-0-sub" class="boss-kpi-sub">净资产 ¥0</div>
              </div>
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">当前采购料号</div>
                <div id="b-kpi-1-val" class="boss-kpi-val" style="font-size:17px;">T1 溪边卵石</div>
                <div id="b-kpi-1-sub" class="boss-kpi-sub muted">单批进价 ¥5</div>
              </div>
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">在检 / 在切 / 精工</div>
                <div id="b-kpi-2-val" class="boss-kpi-val">0/1 · 0/1 · 0/0</div>
                <div id="b-kpi-2-sub" class="boss-kpi-sub muted">产线工位运转正常</div>
              </div>
              <div class="boss-kpi-card">
                <div class="boss-kpi-label">待核销库存总计</div>
                <div id="b-kpi-3-val" class="boss-kpi-val">¥0</div>
                <div id="b-kpi-3-sub" class="boss-kpi-sub muted">毛料 0 件 · 成品 0 件</div>
              </div>
            </div>
            <div class="boss-sheet">
              ${buildTabsHtml("erp")}
              <div class="boss-erp-toolbar">
                <div class="boss-erp-group">
                  <span style="color:#57606a;font-size:12px;">采购规格：</span>
                  <select id="boss-stone-sel" class="boss-select"></select>
                  <button id="b-btn-buy" type="button" class="boss-btn primary sm" data-boss-act="buyStone">新建采购单</button>
                  <button id="b-btn-autobuy" type="button" class="boss-btn sm" data-boss-act="toggleAutoBuy" style="display:none;">自动补采: 关</button>
                </div>
                <div class="boss-erp-group">
                  <button id="b-btn-junk" type="button" class="boss-btn sm" data-boss-act="junkWork">外包杂项结款 (+¥0.50)</button>
                  <button type="button" class="boss-btn sm" data-boss-act="backToReport">切回静态周报</button>
                </div>
              </div>
              <div class="boss-table-wrap">
                <table class="boss-table boss-erp-table">
                  <colgroup>
                    <col style="width:92px;" />
                    <col style="width:22%;" />
                    <col style="width:124px;" />
                    <col />
                    <col style="width:268px;" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>工单号</th>
                      <th>工位 / 库存项</th>
                      <th>状态</th>
                      <th>核定明细</th>
                      <th>快捷操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${qcRowsHtml}
                    ${cutRowsHtml}
                    <tr id="b-raw-row">
                      <td class="boss-code">INV-RAW</td>
                      <td id="b-raw-name">待处理毛料暂存库（0 / 12）</td>
                      <td><span id="b-raw-pill" class="boss-pill gray">0 件</span></td>
                      <td id="b-raw-detail" style="color:#57606a;">账面估价 ¥0 · 精加工工位占用 0/0</td>
                      <td class="boss-actions-cell">
                        <button id="b-btn-raw-polish" type="button" class="boss-btn sm" data-boss-act="rawToPolish" style="display:none;">转入精加工</button>
                        <button id="b-btn-raw-sell" type="button" class="boss-btn sm" data-boss-act="sellAllRaw">全额核销毛料</button>
                      </td>
                    </tr>
                    <tr id="b-fin-row">
                      <td class="boss-code">INV-FIN</td>
                      <td id="b-fin-name">完工展柜与验收单据（0 / 12）</td>
                      <td><span id="b-fin-pill" class="boss-pill gray">可核销 0 件</span></td>
                      <td id="b-fin-detail" style="color:#57606a;">未锁成品合计 ¥0</td>
                      <td class="boss-actions-cell">
                        <button id="b-btn-fin-order" type="button" class="boss-btn sm primary" data-boss-act="deliverReadyOrder" style="display:none;">提交验收单</button>
                        <button id="b-btn-fin-sell" type="button" class="boss-btn sm" data-boss-act="sellAllShowcase">核销未锁成品</button>
                      </td>
                    </tr>
                    <tr id="b-qe-row" style="display:none;">
                      <td class="boss-code">FIN-QE</td>
                      <td>量化宽松资金池（负息合约）</td>
                      <td><span id="b-qe-pill" class="boss-pill green">可调拨</span></td>
                      <td id="b-qe-detail" style="color:#57606a;">可用授信 ¥0 · 到期免还本金并返还 +50% 补贴</td>
                      <td class="boss-actions-cell"><button id="b-btn-qe" type="button" class="boss-btn sm primary" data-boss-act="negLoan">发起负息调拨</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="boss-erp-note">
                <span>提示：银行还款倒计时与音效已在伪装模式下自动保护，所有控件均原地更新不闪烁，可安心处理手操工单。</span>
                <span>按 Esc / F2 或右上角「刷新视图」切回原画面</span>
              </div>
            </div>
          </div>
        </div>
      `;

      const $ = (id) => document.getElementById(id);
      this.bossRefs = {
        crumbName: $("boss-crumb-name"),
        searchInput: $("boss-search-input"),
        bgBtn: $("boss-bg-btn"),
        csvBtn: $("boss-csv-btn"),
        viewReport: $("boss-view-report"),
        viewErp: $("boss-view-erp"),
        repSyncDot: $("rep-sync-dot"),
        repSyncTxt: $("rep-sync-txt"),
        erpSyncDot: $("erp-sync-dot"),
        erpSyncTxt: $("erp-sync-txt"),
        kpi0Val: $("b-kpi-0-val"), kpi0Sub: $("b-kpi-0-sub"),
        kpi1Val: $("b-kpi-1-val"), kpi1Sub: $("b-kpi-1-sub"),
        kpi2Val: $("b-kpi-2-val"), kpi2Sub: $("b-kpi-2-sub"),
        kpi3Val: $("b-kpi-3-val"), kpi3Sub: $("b-kpi-3-sub"),
        stoneSel: $("boss-stone-sel"),
        btnBuy: $("b-btn-buy"),
        btnAutoBuy: $("b-btn-autobuy"),
        btnJunk: $("b-btn-junk"),
        qc: [0, 1, 2].map((i) => ({
          row: $(`b-qc-row-${i}`),
          name: $(`b-qc-name-${i}`),
          pill: $(`b-qc-pill-${i}`),
          detail: $(`b-qc-detail-${i}`),
          buy: $(`b-qc-buy-${i}`),
          check: $(`b-qc-check-${i}`),
          sell: $(`b-qc-sell-${i}`),
          cut: $(`b-qc-cut-${i}`),
        })),
        cut: [0, 1, 2].map((i) => ({
          row: $(`b-cut-row-${i}`),
          name: $(`b-cut-name-${i}`),
          pill: $(`b-cut-pill-${i}`),
          detail: $(`b-cut-detail-${i}`),
          boost: $(`b-cut-boost-${i}`),
          repair: $(`b-cut-repair-${i}`),
        })),
        rawName: $("b-raw-name"),
        rawPill: $("b-raw-pill"),
        rawDetail: $("b-raw-detail"),
        btnRawPolish: $("b-btn-raw-polish"),
        btnRawSell: $("b-btn-raw-sell"),
        finName: $("b-fin-name"),
        finPill: $("b-fin-pill"),
        finDetail: $("b-fin-detail"),
        btnFinOrder: $("b-btn-fin-order"),
        btnFinSell: $("b-btn-fin-sell"),
        qeRow: $("b-qe-row"),
        qePill: $("b-qe-pill"),
        qeDetail: $("b-qe-detail"),
        btnQe: $("b-btn-qe"),
      };
      this.renderBossTableOnly();
    },

    toggleBossMode() {
      this.setBossMode(!this.bossActive);
    },

    setBossMode(active) {
      const E = getEngine();
      const R = this.refs;
      const next = !!active;
      if (next === this.bossActive) return;
      this.bossActive = next;

      if (next) {
        if (typeof this.releaseAllCutterHolds === "function") this.releaseAllCutterHolds();
        this.isDraggingLoanSlider = false;
        // Always open on 100% static safe weekly report first!
        this.bossSheet = "report";
        SoundFX.setSuppressed(true);
        document.title = "Q4 研发交付进度周报 - 在线协同表格";
        this.setFavicon(BOSS_FAVICON_URI);
        this.syncUiPauseTimers();
        if (typeof E.setBossPaused === "function") {
          E.setBossPaused(this.bossBgMode === "pause");
        }
        if (this.bossEl) {
          this.bossEl.classList.add("active");
          this.bossEl.setAttribute("aria-hidden", "false");
        }
        this.renderBossScreen();
      } else {
        if (this.bossEl) {
          this.bossEl.classList.remove("active");
          this.bossEl.setAttribute("aria-hidden", "true");
        }
        document.title = this.origTitle;
        this.setFavicon(GAME_FAVICON_URI);
        SoundFX.setSuppressed(false);
        if (typeof E.setBossPaused === "function") {
          E.setBossPaused(false);
        }
        this.syncUiPauseTimers();
        this.lastSidebarKey = "";
        this.renderFull(true);
      }
    },

    renderBossTableOnly() {
      const tbody = document.getElementById("boss-report-tbody");
      if (!tbody) return;
      const q = (this.bossSearch || "").trim().toLowerCase();
      const rows = BOSS_STATIC_ROWS.filter((r) => {
        if (this.bossFilter !== "all" && r.cat !== this.bossFilter) return false;
        if (q && !(r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.owner.toLowerCase().includes(q))) {
          return false;
        }
        return true;
      });
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#57606a;padding:24px;">未找到匹配的交付事项</td></tr>`;
        return;
      }
      tbody.innerHTML = rows
        .map(
          (r) => `
            <tr>
              <td class="boss-code">${esc(r.code)}</td>
              <td style="font-weight:500;">${esc(r.name)}</td>
              <td>${esc(r.owner)}</td>
              <td>
                <div class="boss-prog-wrap">
                  <div class="boss-prog-track"><div class="boss-prog-fill ${r.prog < 100 ? "blue" : ""}" style="width:${r.prog}%"></div></div>
                  <span class="boss-code">${r.prog}%</span>
                </div>
              </td>
              <td><span class="boss-pill ${r.statusCls}">${esc(r.status)}</span></td>
              <td>${esc(r.next)}</td>
              <td style="color:#57606a;">${esc(r.updated)}</td>
            </tr>
          `
        )
        .join("");
    },

    renderBossScreen() {
      if (!this.bossEl || !this.bossActive || !this.bossRefs) return;
      const B = this.bossRefs;
      const E = getEngine();
      const D = getData();
      const st = E.state || {};
      const stats = getStats();
      const isPaused = this.bossBgMode === "pause";
      const hasGemAlert = (st.windowSlots || []).some((w) => w && w.gemIntercepted);
      const isErp = this.bossSheet === "erp";

      // Diff-guarded DOM setters: never mutate textContent / className / style / disabled unless changed!
      const setTxt = (el, val) => {
        if (!el) return;
        const s = String(val);
        if (el.textContent !== s) el.textContent = s;
      };
      const setCls = (el, val) => {
        if (el && el.className !== val) el.className = val;
      };
      const setDisp = (el, val) => {
        if (el && el.style.display !== val) el.style.display = val;
      };
      const setDis = (el, val) => {
        const b = !!val;
        if (el && el.disabled !== b) el.disabled = b;
      };

      // 1. Update persistent header & sheet visibility IN-PLACE (zero innerHTML wipe!)
      setTxt(B.crumbName, isErp ? "产线质检与核销台账" : "Q4 研发交付进度周报");
      if (B.bgBtn) {
        setTxt(B.bgBtn, isPaused ? "同步: 已暂停" : "同步: 后台运行");
        B.bgBtn.classList.toggle("subtle-active", !isPaused);
      }
      setDisp(B.viewReport, isErp ? "none" : "flex");
      setDisp(B.viewErp, isErp ? "flex" : "none");

      // Sync tab active highlights & status dots in both views
      this.bossEl.querySelectorAll(".boss-tab[data-boss-filter]").forEach((btn) => {
        btn.classList.toggle("active", !isErp && btn.getAttribute("data-boss-filter") === this.bossFilter);
      });
      const erpTabTxt = `产线质检台账${hasGemAlert ? " (1)" : ""}`;
      this.bossEl.querySelectorAll(".boss-erp-tab-btn").forEach((btn) => {
        btn.classList.toggle("active", isErp);
        setTxt(btn, erpTabTxt);
      });
      const dotCls = `boss-sync-dot ${isPaused ? "paused" : (hasGemAlert ? "alert" : "")}`;
      const syncTxt = isPaused
        ? "离线草稿模式 · 后台已定格"
        : (hasGemAlert ? "云端已同步 · 待复核异常单 (1)" : "云端协同已同步 · 自动保存正常");
      setCls(B.repSyncDot, dotCls);
      setTxt(B.repSyncTxt, syncTxt);
      setCls(B.erpSyncDot, dotCls);
      setTxt(B.erpSyncTxt, syncTxt);

      if (!isErp) return;

      // 2. Sheet 2 ERP: 100% IN-PLACE diff-guarded updates on persistent DOM nodes (ZERO flicker!)
      const era = st.era || 1;
      const unlockedStones = (D.STONES || []).filter((s) => (s.era || 1) <= era && (typeof E.isStoneUnlocked === "function" ? E.isStoneUnlocked(s.id) : !s.licenseTechId));
      const selStone = stoneById(st.selectedStoneId) || unlockedStones[0];
      const selPrice = selStone && typeof E.getStoneDiscountedPrice === "function" ? E.getStoneDiscountedPrice(selStone.id) : (selStone ? selStone.price : 0);
      const hasAutoBuy = ((st.techLevels && st.techLevels.tech_auto_buy) || 0) >= 1;
      const passiveSec = (st.earthHqPerSec || 0) + (st.bankYieldPerSec || 0) + (st.spaceStationPerSec || 0);
      const activeWin = stats.activeWindowSlots || 1;
      const activeCut = stats.activeCutSlots || 1;
      const activePol = stats.activePolishSlots || 0;
      const winUsed = (st.windowSlots || []).slice(0, activeWin).filter(Boolean).length;
      const cutUsed = (st.cutSlots || []).slice(0, activeCut).filter((c) => c && c.stoneId).length;
      const polUsed = (st.polishSlots || []).slice(0, activePol).filter((p) => p && p.rawItem).length;
      const rawList = st.rawTray || [];
      const scList = st.showcase || [];
      const rawVal = rawList.reduce((s, x) => s + (typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(x) : (x.baseValue || 0)), 0);
      const scUnlocked = scList.filter((x) => !x.locked);
      const scVal = scUnlocked.reduce((s, x) => s + (typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(x) : (x.value || 0)), 0);
      const readyOrders = stats.ordersUnlocked
        ? (st.orders || []).map((o, idx) => ({ o, idx })).filter((x) => this.canDeliverOrder(x.o, x.idx, st))
        : [];
      const junkWage = getJunkWage(st);

      // KPIs
      setTxt(B.kpi0Val, fmtCash(st.cash || 0));
      setTxt(B.kpi0Sub, passiveSec > 0 ? `自动回款 +${fmtCash(passiveSec)}/s` : `净资产 ${fmtCash(stats.netWorth || 0)}`);
      setTxt(B.kpi1Val, `T${selStone ? selStone.tier : 1} ${selStone ? selStone.name : ""}`);
      setTxt(B.kpi1Sub, `单批进价 ${fmtCash(selPrice)}`);
      setTxt(B.kpi2Val, `${winUsed}/${activeWin} · ${cutUsed}/${activeCut} · ${polUsed}/${activePol}`);
      setTxt(B.kpi2Sub, hasGemAlert ? "发现 1 份特级样品待放行" : "产线工位运转正常");
      setCls(B.kpi2Sub, `boss-kpi-sub ${hasGemAlert ? "" : "muted"}`);
      setTxt(B.kpi3Val, fmtCash(rawVal + scVal));
      setTxt(B.kpi3Sub, `毛料 ${rawList.length} 件 · 成品 ${scList.length} 件`);

      // Toolbar: only rebuild <select> options if unlocked list/prices actually changed & not focused
      if (B.stoneSel && document.activeElement !== B.stoneSel) {
        const selKey = unlockedStones
          .map((s) => `${s.id}:${typeof E.getStoneDiscountedPrice === "function" ? E.getStoneDiscountedPrice(s.id) : s.price}`)
          .join("|");
        if (this.bossStoneSelKey !== selKey) {
          this.bossStoneSelKey = selKey;
          B.stoneSel.innerHTML = unlockedStones
            .map((s) => `<option value="${esc(s.id)}">T${s.tier} ${esc(s.name)} (${fmtCash(typeof E.getStoneDiscountedPrice === "function" ? E.getStoneDiscountedPrice(s.id) : s.price)})</option>`)
            .join("");
        }
        if (selStone && B.stoneSel.value !== selStone.id) {
          B.stoneSel.value = selStone.id;
        }
      }
      setDis(B.btnBuy, !(winUsed < activeWin && (st.cash || 0) >= selPrice));
      setDisp(B.btnAutoBuy, hasAutoBuy ? "inline-block" : "none");
      if (B.btnAutoBuy && hasAutoBuy) {
        setTxt(B.btnAutoBuy, `自动补采: ${st.autoBuyEnabled ? "开" : "关"}`);
        B.btnAutoBuy.classList.toggle("subtle-active", !!st.autoBuyEnabled);
      }
      setTxt(B.btnJunk, `外包杂项结款 (+${fmtCash(junkWage)})`);

      // QC Rows (Station 1)
      for (let i = 0; i < 3; i++) {
        const r = B.qc[i];
        if (!r || !r.row) continue;
        if (i >= activeWin) {
          setDisp(r.row, "none");
          continue;
        }
        setDisp(r.row, "");
        const sl = st.windowSlots && st.windowSlots[i];
        if (!sl) {
          setTxt(r.name, `初检工位 #${i + 1}（空闲）`);
          setCls(r.pill, "boss-pill gray");
          setTxt(r.pill, "待入料");
          setTxt(r.detail, "—");
          setDisp(r.buy, "inline-block");
          setDis(r.buy, (st.cash || 0) < selPrice);
          setTxt(r.buy, `入库 1 批 (${fmtCash(selPrice)})`);
          setDisp(r.check, "none");
          setDisp(r.sell, "none");
          setDisp(r.cut, "none");
        } else {
          const stCfg = stoneById(sl.stoneId);
          const prog = sl.working ? Math.round((sl.progress || 0) * 100) : Math.round(sl.infoPct || 0);
          setTxt(r.name, `T${sl.tier} ${stCfg ? stCfg.name : sl.stoneId}`);
          if (sl.gemIntercepted) {
            setCls(r.pill, "boss-pill amber");
            setTxt(r.pill, "★ 特级待复核");
          } else if (sl.working) {
            setCls(r.pill, "boss-pill blue");
            setTxt(r.pill, `检测中 ${prog}%`);
          } else {
            setCls(r.pill, "boss-pill green");
            setTxt(r.pill, `已探明 ${Math.round(sl.infoPct || 0)}%`);
          }
          setTxt(
            r.detail,
            sl.gemIntercepted
              ? "高能异常样本 · 建议流转下道复核"
              : `${sl.xrayDone ? "核定估值" : "参考区间"} ${fmtCash(sl.estMin)}~${fmtCash(sl.estMax)} · 退货折价 ${fmtCash(sl.semiOffer || 0)}`
          );
          const canCheck = !sl.working && (sl.mode === "xray" ? !sl.xrayDone : (sl.infoPct || 0) < 100);
          setDisp(r.buy, "none");
          setDisp(r.check, "inline-block");
          setDis(r.check, !canCheck);
          setTxt(r.check, sl.mode === "xray" ? "透视抽检" : "执行抽检");
          setDisp(r.sell, "inline-block");
          setDis(r.sell, !!sl.working);
          setDisp(r.cut, "inline-block");
          setDis(r.cut, !!sl.working || cutUsed >= activeCut);
        }
      }

      // Cutter Rows (Station 2)
      for (let i = 0; i < 3; i++) {
        const r = B.cut[i];
        if (!r || !r.row) continue;
        if (i >= activeCut) {
          setDisp(r.row, "none");
          continue;
        }
        setDisp(r.row, "");
        const cs = st.cutSlots && st.cutSlots[i];
        const durPct = cs ? Math.round(((cs.durability || 0) / Math.max(1, cs.maxDurability || 1)) * 100) : 100;
        const hpPct = cs && cs.stoneId ? Math.round((1 - (cs.hpCur || 0) / Math.max(1, cs.hpMax || 1)) * 100) : 0;
        const stCfg = cs && cs.stoneId ? stoneById(cs.stoneId) : null;
        const pulsing = cs && (cs.manualBoostPulseSec || 0) > 0;
        setTxt(
          r.name,
          cs && cs.stoneId
            ? `切割工位 #${i + 1} · T${cs.tier} ${stCfg ? stCfg.name : cs.stoneId}`
            : `切割工位 #${i + 1}（空闲）`
        );
        if (cs && cs.repairing) {
          setCls(r.pill, "boss-pill amber");
          setTxt(r.pill, "维保中");
        } else if (cs && cs.stoneId) {
          setCls(r.pill, "boss-pill blue");
          setTxt(r.pill, `进度 ${hpPct}%`);
        } else {
          setCls(r.pill, "boss-pill gray");
          setTxt(r.pill, "待机");
        }
        setTxt(r.detail, `设备耐久 ${durPct}%${pulsing ? ` · 已加急 (${cs.manualBoostPulseSec.toFixed(1)}s)` : ""}`);
        setDis(r.boost, !(cs && cs.stoneId && (cs.durability || 0) > 0));
        setDis(r.repair, !cs || durPct >= 100);
      }

      // Raw Tray Row
      setTxt(B.rawName, `待处理毛料暂存库（${rawList.length} / ${stats.maxTray}）`);
      setCls(B.rawPill, `boss-pill ${rawList.length ? "green" : "gray"}`);
      setTxt(B.rawPill, `${rawList.length} 件`);
      setTxt(B.rawDetail, `账面估价 ${fmtCash(rawVal)} · 精加工工位占用 ${polUsed}/${activePol}`);
      setDisp(B.btnRawPolish, activePol > 0 ? "inline-block" : "none");
      setDis(B.btnRawPolish, !(rawList.length > 0 && polUsed < activePol));
      setDis(B.btnRawSell, rawList.length === 0);

      // Showcase & Orders Row
      setTxt(B.finName, `完工展柜与验收单据（${scList.length} / ${stats.maxShowcase}）`);
      setCls(B.finPill, `boss-pill ${readyOrders.length ? "amber" : (scUnlocked.length ? "green" : "gray")}`);
      setTxt(B.finPill, readyOrders.length ? `可交单 ${readyOrders.length} 笔` : `可核销 ${scUnlocked.length} 件`);
      setTxt(
        B.finDetail,
        `未锁成品合计 ${fmtCash(scVal)}${st.bank && st.bank.activeLoan ? " · 银行账期倒计时已自动冻结" : ""}`
      );
      setDisp(B.btnFinOrder, readyOrders.length > 0 ? "inline-block" : "none");
      setTxt(B.btnFinOrder, `提交验收单 (${readyOrders.length})`);
      setDis(B.btnFinSell, scUnlocked.length === 0);

      // Negative-Interest Bank Row (U4/U6)
      if (B.qeRow) {
        setDisp(B.qeRow, stats.negativeBankActive ? "" : "none");
        if (stats.negativeBankActive) {
          const ln = st.bank && st.bank.activeLoan;
          setTxt(B.qePill, ln ? `计息中 ${Math.ceil(ln.remainingSec || 0)}s` : "可调拨");
          setTxt(B.qeDetail, `可用授信 ${fmtCash(stats.effectiveBankLimit || 0)} · 到期免还本金并返还 +50% 补贴`);
          setTxt(B.btnQe, ln ? "提前结算补贴" : "发起负息调拨");
        }
      }
    },

    handleBossClick(ev) {
      const E = getEngine();
      const filterBtn = ev.target.closest("[data-boss-filter]");
      if (filterBtn) {
        this.bossSheet = "report";
        this.bossFilter = filterBtn.getAttribute("data-boss-filter") || "all";
        this.renderBossScreen();
        this.renderBossTableOnly();
        return;
      }
      const sheetBtn = ev.target.closest("[data-boss-sheet]");
      if (sheetBtn) {
        this.bossSheet = sheetBtn.getAttribute("data-boss-sheet") || "report";
        this.renderBossScreen();
        return;
      }
      const actBtn = ev.target.closest("[data-boss-act]");
      if (!actBtn || actBtn.disabled) return;
      const act = actBtn.getAttribute("data-boss-act");
      const idx = Number(actBtn.getAttribute("data-idx"));

      switch (act) {
        case "exit":
          this.setBossMode(false);
          return;
        case "backToReport":
          this.bossSheet = "report";
          this.renderBossScreen();
          return;
        case "toggleBgMode":
          this.bossBgMode = this.bossBgMode === "pause" ? "bg" : "pause";
          try {
            localStorage.setItem("lyks_v3_boss_bg", this.bossBgMode);
          } catch (_) {}
          if (typeof E.setBossPaused === "function") {
            E.setBossPaused(this.bossBgMode === "pause");
          }
          this.renderBossScreen();
          return;
        case "exportCsv":
          actBtn.textContent = "已导出 CSV ✓";
          setTimeout(() => {
            if (this.bossRefs && this.bossRefs.csvBtn) this.bossRefs.csvBtn.textContent = "导出 CSV";
          }, 1200);
          return;
        case "buyStone":
          if (typeof E.buyStoneToWindow === "function") E.buyStoneToWindow(E.state && E.state.selectedStoneId);
          break;
        case "toggleAutoBuy":
          if (typeof E.setAutoBuyEnabled === "function") E.setAutoBuyEnabled(!(E.state && E.state.autoBuyEnabled));
          break;
        case "winCheck":
          if (typeof E.startWindowOpen === "function") E.startWindowOpen(idx);
          break;
        case "winSell":
          if (typeof E.sellSemiOpen === "function") E.sellSemiOpen(idx);
          break;
        case "winCut":
          if (typeof E.sendWindowToCutter === "function") E.sendWindowToCutter(idx);
          break;
        case "cutBoost":
          if (typeof E.boostCutterPulse === "function") E.boostCutterPulse(idx, 3.0);
          break;
        case "cutRepair":
          if (typeof E.manualRepairCutter === "function") E.manualRepairCutter(idx);
          break;
        case "rawToPolish": {
          const list = (E.state && E.state.rawTray) || [];
          if (list.length && typeof E.sendRawToPolish === "function") {
            let best = list[0];
            for (let i = 1; i < list.length; i++) {
              if ((list[i].baseValue || 0) > (best.baseValue || 0)) best = list[i];
            }
            E.sendRawToPolish(best.uid);
          }
          break;
        }
        case "sellAllRaw":
          if (typeof E.sellAllRawTray === "function") E.sellAllRawTray();
          break;
        case "sellAllShowcase":
          if (typeof E.sellAllUnlockedShowcase === "function") E.sellAllUnlockedShowcase();
          break;
        case "deliverReadyOrder": {
          const st = E.state;
          if (st && Array.isArray(st.orders) && typeof E.deliverOrder === "function") {
            for (let i = 0; i < st.orders.length; i++) {
              if (this.canDeliverOrder(st.orders[i], i, st)) {
                E.deliverOrder(i);
                break;
              }
            }
          }
          break;
        }
        case "junkWork":
          if (typeof E.doJunkyardWork === "function") E.doJunkyardWork();
          break;
        case "negLoan": {
          const ln = E.state && E.state.bank && E.state.bank.activeLoan;
          if (ln && ln.isNegativeInterest) {
            if (typeof E.repayLoan === "function") E.repayLoan();
          } else if (typeof E.takeMaxNegativeLoan === "function") {
            E.takeMaxNegativeLoan();
          }
          break;
        }
      }
      this.renderBossScreen();
    },

    // ----------------------------------------------------------------------
    // ENGINE EVENT BUS HOOKS
    // ----------------------------------------------------------------------

    bindEngineEvents() {
      const E = getEngine();
      if (typeof E.on !== "function") return;

      E.on("stateChange", () => this.requestRender());

      E.on("sound", (payload) => {
        const name = typeof payload === "string" ? payload : (payload && (payload.sfx || payload.name));
        if (name) SoundFX.play(name);
      });

      E.on("redEyeStart", (payload) => {
        const reason = (payload && payload.reason) || (E.state && E.state.redEye && E.state.redEye.reason) || "手气太背，拍桌狂怒！";
        this.triggerRedEyeVisual(reason);
        this.requestRender();
      });

      E.on("redEyeEnd", () => {
        this.setRedEyeOverlay(false);
        this.requestRender();
      });

      E.on("rawArrived", () => {
        this.flashRawTray();
        this.requestRender();
      });

      E.on("windowDone", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        const p = Stage25D.getStationStagePos(1, idx) || { x: FX.w * 0.17, y: FX.h * 0.42 };
        const color = (payload && payload.clue && payload.clue.color) || "#fbbf24";
        FX.spawnBurst(p.x, p.y, color, 10);
        if (payload && payload.clue && payload.clue.label) {
          FX.spawnFloat(p.x, p.y - 16, payload.clue.label, color, false);
        }
        SoundFX.play("window");
        this.requestRender();
      });

      E.on("stoneCut", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        if (this.heldCutterSlots.has(idx)) {
          this.heldCutterSlots.delete(idx);
          if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(idx, false);
        }
        if (!payload || payload.isGem) return;
        const p = Stage25D.getStationStagePos(2, idx) || { x: FX.w * 0.5, y: FX.h * 0.42 };
        const items = Array.isArray(payload.items) ? payload.items : [];
        const first = items[0] || payload.item || null;
        const rank = first ? (first.rarityRank || 0) : (payload.rarityRank || 0);
        const name = first ? first.name : (payload.name || "空无一物");
        const val = payload.totalVal != null ? payload.totalVal : (first ? first.baseValue || 0 : 0);
        const color = (first && first.color) || payload.color || rarityColor(rank);

        FX.spawnBurst(p.x, p.y, color, rank >= 4 ? 32 : (rank >= 2 ? 18 : 10));
        const multiTag = items.length > 1 ? `×${items.length} ` : "";
        const burstTag = (payload.crimsonBurstMult || 1) >= 2 ? `🎲×${payload.crimsonBurstMult} ` : "";
        const txt = val > 0 ? `${burstTag}${multiTag}${name} ${fmtCash(val)}` : name;
        FX.spawnFloat(p.x, p.y - 20, txt, (payload.crimsonBurstMult || 1) >= 6 ? "#fde047" : color, rank >= 3 || items.length > 1 || (payload.crimsonBurstMult || 1) >= 3);
        SoundFX.play(rank >= 4 || (payload.crimsonBurstMult || 1) >= 6 ? "rare" : (rank >= 2 ? "jade" : "cut"));
        this.requestRender();
      });

      E.on("polishDone", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        const p = Stage25D.getStationStagePos(3, idx) || { x: FX.w * 0.82, y: FX.h * 0.42 };
        const items = Array.isArray(payload && payload.items) && payload.items.length
          ? payload.items
          : ((payload && payload.item) ? [payload.item] : (payload ? [payload] : []));
        const isCrit = !!(payload && payload.isCrit) || items.some((x) => x && x.isCrit);
        const totalVal = items.reduce((s, x) => s + (Number(x && x.value) || 0), 0);
        const multiTag = items.length > 1 ? `×${items.length} ` : "";
        const lbl = items[0] && items[0].productLabel ? items[0].productLabel + " " : "成品 ";
        FX.spawnBurst(p.x, p.y, isCrit ? "#fde047" : "#34d399", isCrit ? 28 : 14);
        FX.spawnFloat(
          p.x,
          p.y - 18,
          (isCrit ? "✨完美雕工 " : lbl) + multiTag + fmtCash(totalVal),
          isCrit ? "#fde047" : "#34d399",
          isCrit || items.length > 1
        );
        SoundFX.play(isCrit ? "rare" : "polish");
        this.requestRender();
      });

      E.on("gemIntercept", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        const p = Stage25D.getStationStagePos(1, idx) || { x: FX.w * 0.17, y: FX.h * 0.42 };
        FX.spawnRainbowNova(p.x, p.y);
        FX.spawnFloat(p.x, p.y - 20, "✨ 捕获疑似太初圣玉！", "#fde047", true);
        SoundFX.play("alarm");
        this.requestRender();
      });

      E.on("gemFound", (payload) => {
        const gemId = typeof payload === "string" ? payload : (payload && (payload.gemId || payload.id));
        const gem = gemById(gemId) || payload;
        FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.45);
        SoundFX.play("rare");
        this.openGemModal(gem);
        this.lastSidebarKey = "";
        this.requestRender();
      });

      E.on("orderDone", (payload) => {
        SoundFX.play("rare");
        const cash = payload && (payload.payout || payload.cash || payload.rewardCash);
        if (cash) {
          FX.spawnFloat(FX.w * 0.72, FX.h * 0.25, `悬赏交付 +${fmtCash(cash)}`, "#fbbf24", true);
        }
        this.requestRender();
      });

      E.on("milestone", (payload) => {
        SoundFX.play("rare");
        FX.spawnBurst(FX.w * 0.5, FX.h * 0.35, "#fbbf24", 36);
        const name = (payload && ((payload.milestone && payload.milestone.name) || payload.name)) || "永久里程碑建成！";
        FX.spawnFloat(FX.w * 0.5, FX.h * 0.3, "🏆 " + name, "#fde047", true);
        this.lastSidebarKey = "";
        this.requestRender();
      });

      E.on("universeChanged", (payload) => {
        const u = payload && payload.universe;
        FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.4);
        if (u) {
          FX.spawnFloat(FX.w * 0.5, FX.h * 0.32, `🌀 ${u.badge} · ${u.name}`, u.accentColor || "#f5d0fe", true);
        }
        this.lastSidebarKey = "";
        this.requestRender();
      });

      E.on("multiverseFinale", () => {
        FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.45);
        FX.spawnBurst(FX.w * 0.3, FX.h * 0.35, "#fde047", 40);
        FX.spawnBurst(FX.w * 0.7, FX.h * 0.35, "#f472b6", 40);
        SoundFX.play("rare");
        this.lastSidebarKey = "";
        this.openChartModal(true, true);
        this.requestRender();
      });
    },

    // ----------------------------------------------------------------------
    // RED-EYE FULL-SCREEN FILTER & TABLE-SLAM FX
    // ----------------------------------------------------------------------

    triggerRedEyeVisual(reason) {
      this.setRedEyeOverlay(true);
      SoundFX.play("redEye");

      // Re-trigger table-slam screen shake
      const stg = this.refs.mainStage;
      if (stg) {
        stg.classList.remove("table-slam");
        void stg.offsetWidth;
        stg.classList.add("table-slam");
      }

      // Dramatic pixel popup banner
      const banner = document.getElementById("red-eye-banner");
      const rem = Math.ceil((getEngine().state && getEngine().state.redEye && getEngine().state.redEye.remainingSec) || 60);
      if (banner) {
        banner.innerHTML = `
          <div class="re-banner-title">「哪有——天天输！！」</div>
          <div class="re-banner-reason">${esc(reason)}</div>
          <div class="re-banner-buff">🔥 红眼狂怒 ${rem}s · 手操&捡垃圾×2 · 玄学保底激活</div>
          <div style="font-size:10px;color:#fecaca;opacity:0.85;">触发条件：银行逾期违约 或 连续切垮 3 块原石（冷却 90s）</div>
        `;
        banner.classList.add("show");
        if (this.redEyeBannerTimer) clearTimeout(this.redEyeBannerTimer);
        this.redEyeBannerTimer = setTimeout(() => {
          banner.classList.remove("show");
        }, 3200);
      }

      FX.spawnBurst(FX.w * 0.5, FX.h * 0.45, "#ef4444", 44);
    },

    setRedEyeOverlay(active) {
      const ov = document.getElementById("red-eye-overlay");
      document.body.classList.toggle("red-eye-active", !!active);
      if (ov) ov.classList.toggle("active", !!active);
    },

    // ----------------------------------------------------------------------
    // MODALS (RED-LINE CHART & PRIMORDIAL GEM)
    // ----------------------------------------------------------------------

    openChartModal(open, isFinale) {
      this.chartModalOpen = !!open;
      this.refs.chartModal.classList.toggle("open", this.chartModalOpen);
      const st = getEngine().state;
      this.syncUiPauseTimers();
      if (this.chartModalOpen && st) {
        const titleEl = this.refs.chartModal.querySelector(".modal-title");
        const finaleDone = !!(isFinale || (st.multiverse && st.multiverse.finaleComplete));
        if (titleEl) {
          titleEl.textContent = finaleDone
            ? "👑 【多元宇宙赌石之王】全程资产成长红线传奇回顾（¥0.5 → 买断多元宇宙）"
            : "📈 资产成长红线曲线（对数坐标 · 节奏监控）";
        }
        if (this.refs.finaleKingCard) {
          this.refs.finaleKingCard.classList.toggle("show", finaleDone);
          if (finaleDone && this.refs.finaleKingInput) {
            const curName = (st.multiverse && st.multiverse.kingName) || "";
            this.refs.finaleKingInput.value = curName;
            if (this.refs.finaleKingSub) {
              this.refs.finaleKingSub.textContent = curName
                ? `✨ 已铭刻尊名：顶栏正展示「恭迎 ${curName} 王者归来」（可随时修改）`
                : "输入您的尊名并点击铭刻，将在顶栏常驻展示「恭迎 您的尊名 王者归来」！";
            }
            if (!curName) {
              setTimeout(() => {
                try { this.refs.finaleKingInput.focus(); } catch (_) {}
              }, 80);
            }
          }
        }
        const stats = getStats();
        drawRedLineChart(this.refs.modalChartCanvas, st, stats, true);
        const discovered = Object.keys(st.codex || {}).length;
        const totalDrops = (getData().STONES || [])
          .filter((s) => (s.era || 1) <= (st.era || 1))
          .reduce((acc, s) => acc + ((s.drops && s.drops.length) || 0), 0);
        const mvDone = stats.conqueredUniverseCount || 0;
        this.refs.modalChartStats.innerHTML = `
          <div class="summary-cell"><span>当前净资产</span><b>${fmtCash(stats.netWorth)}</b></div>
          <div class="summary-cell"><span>累计收益</span><b>${fmtCash(st.totalEarned || 0)}</b></div>
          <div class="summary-cell" title="总计时 ${fmtTime(st.playTimeSec || 0)}（已过滤超过 20s 无操作挂机空闲）"><span>有效游玩时长</span><b>${fmtTime(stats.activePlayTimeSec || 0)}</b></div>
          <div class="summary-cell"><span>${(st.era || 1) >= 3 ? "平行宇宙征服" : "图鉴收录"}</span><b>${(st.era || 1) >= 3 ? `${mvDone} / 6 宇宙` : `${discovered} / ${totalDrops}`}</b></div>
        `;
      }
      SoundFX.play("click");
    },

    openGemModal(gem) {
      if (!gem) return;
      this.gemModalOpen = true;
      const st = getEngine().state;
      if (st) st.uiPausedTimers = true;
      const isSpace = gem.id === "gem_space";
      const ownedNow = countOwnedGems(st);
      const gemSpr = gem.sprite ? asset(gem.sprite) : "";
      this.refs.gemModalTitle.textContent = `✨ 太初圣玉现世 · 【${gem.name || "未知圣玉"}】`;
      this.refs.gemModalBody.innerHTML = `
        <div style="text-align:center;padding:8px 4px;">
          <div class="gem-modal-halo" style="--gem-color:${esc(gem.color || "#c084fc")};">
            <div class="gem-modal-halo-ring"></div>
            ${gemSpr
              ? `<img class="gem-modal-medallion" src="${gemSpr}" alt="${esc(gem.name || "gem")}" />`
              : `<div style="display:inline-flex;width:54px;height:54px;align-items:center;justify-content:center;border:3px solid #fff;background:${esc(gem.color || "#c084fc")};border-radius:50%;"><span style="font-size:22px;font-weight:900;color:#111;">玉</span></div>`}
          </div>
          <div style="font-size:18px;font-weight:900;color:#fef08a;margin-top:6px;">${esc(gem.name || "")}</div>
          <div style="font-size:12px;color:#d8b4fe;margin-top:3px;">法则：${esc(gem.law || "太初法则")} · 星盘进度 ${ownedNow}/6</div>
        </div>
        <div class="sb-card alien" style="font-size:12px;line-height:1.6;">
          ${isSpace
            ? `<div>那件「平平无奇的装饰品」骤然碎裂青铜外壳，现出六孔真容——<b style="color:#fde047;">【造化六合星盘】</b>！</div>
               <div style="color:#a7f3d0;">• 左站解锁 <b>【X光透视】</b> 切换，直穿石壳洞察内部！</div>
               <div style="color:#d8b4fe;">• 科技面板解锁 <b>【太初圣玉】</b> 专属分支！</div>
               <div style="color:#fde68a;">• 前往 <b>【银行帝国】</b> 即可开启【迁升宇宙空间站（二周目）】！</div>`
            : `<div>${esc(gem.desc || "蕴含宇宙原初法则的全局唯一圣玉，已永久镶嵌至造化六合星盘！")}</div>
               ${ownedNow >= 6
                 ? `<div style="color:#fef08a;font-weight:800;margin-top:4px;">🌌 六颗太初圣玉已全数集齐！前往【银行帝国】建成最终里程碑【太初六合星盘·满槽共鸣】唤醒多元宇宙裂隙！</div>`
                 : `<div style="color:#a7f3d0;margin-top:4px;">• 已解锁对应宇宙法则科技与更高阶星域原石开采资格！</div>`}`
          }
        </div>
      `;
      this.refs.gemModal.classList.add("open");
    },

    closeGemModal() {
      this.gemModalOpen = false;
      this.refs.gemModal.classList.remove("open");
      this.syncUiPauseTimers();
      SoundFX.play("click");
    },

    // ----------------------------------------------------------------------
    // FAST 60FPS UPDATE (SMOOTH BARS, TIMERS, SPRITES — ZERO DOM REBUILD)
    // ----------------------------------------------------------------------

    updateFastBars(state) {
      const R = this.refs;
      // Live Red-Eye countdown in HUD (all machine progress bars render at 60 FPS inside Stage25D!)
      if (state.redEye && state.redEye.active) {
        const activeU = (state.era || 1) >= 3 && state.multiverse && state.multiverse.activeUniverseId;
        if (activeU === "univ_1" || activeU === "univ_6") {
          R.redeyeBadge.textContent = "🔥 狂赌常驻红眼 · 手操&切力×2";
        } else {
          const rem = Math.ceil(state.redEye.remainingSec || 0);
          R.redeyeBadge.textContent = `🔥 红眼狂怒 ${rem}s · 手操&打工×2`;
        }
      } else if (state.redEye && (state.redEye.cooldownSec || 0) > 0) {
        const cd = Math.ceil(state.redEye.cooldownSec || 0);
        R.redeyeBadge.textContent = `🧊 红眼冷却 ${cd}s`;
      }
    },

    // ----------------------------------------------------------------------
    // FULL SELECTIVE UI SYNC (~8Hz OR ON STATE CHANGE)
    // ----------------------------------------------------------------------

    requestRender() {
      this.dirtyFull = true;
    },

    updateMuteBtn() {
      const m = SoundFX.muted;
      this.refs.btnMute.textContent = m ? "🔇" : "🔊";
      this.refs.btnMute.title = m ? "音效已静音（点击开启）" : "音效已开启（点击静音）";
      this.refs.btnMute.classList.toggle("muted", m);
    },

    toggleSidebarCollapsed(forceState) {
      const next = forceState !== undefined ? !!forceState : !this.sidebarCollapsed;
      this.sidebarCollapsed = next;
      try {
        localStorage.setItem("lyks_v3_sidebar_collapsed", next ? "1" : "0");
      } catch (_) {}
      if (this.refs.sidebar) this.refs.sidebar.classList.toggle("collapsed", next);
      if (this.refs.sidebarExpandTab) this.refs.sidebarExpandTab.classList.toggle("show", next);
      if (!next) {
        this.lastSidebarKey = "";
        this.renderSidebar(getEngine().state, getStats(), true);
      }
      // Resize FX & 2.5D Workbench canvases after layout flex transition settles
      setTimeout(() => {
        if (typeof FX !== "undefined" && FX.resize) FX.resize();
        if (typeof Stage25D !== "undefined" && Stage25D.resize) Stage25D.resize();
      }, 240);
    },

    openSysModal(mode) {
      const valid = mode === "tech" || mode === "empire" || mode === "codex" ? mode : "tech";
      this.activeSysModal = valid;
      this.lastSysModalKey = "";
      if (this.refs.sysModal) this.refs.sysModal.classList.add("open");
      if (this.refs.sysModalTabs) {
        this.refs.sysModalTabs.querySelectorAll(".sys-tab-btn").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-sys-tab") === valid);
        });
      }
      if (this.refs.bottomDock) {
        this.refs.bottomDock.querySelectorAll(".dock-btn[data-open-modal]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-open-modal") === valid);
        });
      }
      this.renderSysModal(getEngine().state, getStats(), true);
    },

    closeSysModal() {
      this.activeSysModal = null;
      this.lastSysModalKey = "";
      if (this.refs.sysModal) this.refs.sysModal.classList.remove("open");
      if (this.refs.bottomDock) {
        this.refs.bottomDock.querySelectorAll(".dock-btn[data-open-modal]").forEach((b) => b.classList.remove("active"));
      }
    },

    switchTab(tabId) {
      // Route low-frequency heavy tabs directly to the Wide System Modal!
      if (tabId === "tech" || tabId === "empire" || tabId === "codex") {
        this.openSysModal(tabId);
        return;
      }
      const next = tabId === "market" ? "market" : "stones";
      this.activeTab = next;
      this.lastSidebarKey = "";
      if (this.sidebarCollapsed) {
        this.toggleSidebarCollapsed(false);
      }
      const btns = this.refs.sideTabs.querySelectorAll(".side-tab-btn");
      btns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === next));
      this.refs.sidebarBody.scrollTop = 0;
      this.renderSidebar(getEngine().state, getStats(), true);
    },

    renderFull(force) {
      const E = getEngine();
      const state = E.state;
      if (!state) return;
      const stats = getStats();

      // Sync Era class on body & #app (Dual-Era + Era 3 Multiverse Universe Theme) + Red-Eye overlay
      const era = state.era || 1;
      const isEra2 = era >= 2;
      const isEra3 = era >= 3;
      document.body.classList.toggle("era-2", isEra2);
      document.body.classList.toggle("era-3", isEra3);
      this.refs.app.classList.toggle("era-2", isEra2);
      this.refs.app.classList.toggle("era-3", isEra3);
      const activeU = isEra3 ? universeById((state.multiverse && state.multiverse.activeUniverseId) || "univ_1") : null;
      for (let ui = 1; ui <= 6; ui++) {
        document.body.classList.toggle("mv-u" + ui, !!(activeU && activeU.themeClass === "mv-u" + ui));
      }
      this.setRedEyeOverlay(!!(state.redEye && state.redEye.active));

      this.renderTopHud(state, stats);
      this.renderMultiverseBar(state, stats);
      this.renderStation1(state, stats);
      this.renderStation2(state, stats);
      this.renderStation3(state, stats);
      this.renderSt1ActionPop(state, stats);
      this.renderTrayItemPop(state, stats);
      this.renderBottomBar(state);
      this.renderTabBadges(state, stats);

      if (force || (!this.isPointerInSidebar && !this.isDraggingLoanSlider)) {
        this.renderSidebar(state, stats, force);
      }

      if (this.activeSysModal && (force || (!this.isPointerInModal && !this.isDraggingLoanSlider))) {
        this.renderSysModal(state, stats, force);
      }

      if (this.chartModalOpen) {
        drawRedLineChart(this.refs.modalChartCanvas, state, stats, true);
      }
    },

    // ----------------------------------------------------------------------
    // TOP HUD (SINGLE-ROW COMMAND STRIP)
    // ----------------------------------------------------------------------

    renderTopHud(state, stats) {
      const R = this.refs;
      R.eraBadge.textContent = getEraActLabel(state, stats);

      const cash = state.cash || 0;
      const cashStr = fmtCash(cash);
      R.cashVal.textContent = cashStr;
      R.cashPill.classList.toggle("in-debt", cash < 0);
      if (R.sysModalCash && this.activeSysModal) {
        R.sysModalCash.textContent = cashStr;
      }

      // Unified Passive Income Pill (STRICT SPOILER FOG: only shows unlocked streams!)
      const isEra2 = (state.era || 1) >= 2;
      const isEra3 = (state.era || 1) >= 3;
      const bankOwned = !!stats.bankOwned;
      const earthSec = isEra2 ? (state.earthHqPerSec || 0) : 0;
      const spaceSec = isEra3 ? (state.spaceStationPerSec || stats.spaceStationPerSec || 0) : 0;
      const bankSec = bankOwned ? (Number(stats.bankYieldPerSec != null ? stats.bankYieldPerSec : (state.bankYieldPerSec || 0)) || 0) : 0;
      const totalPassive = earthSec + spaceSec + bankSec;
      const showPassive = isEra2 || bankOwned;

      if (R.passivePill) {
        R.passivePill.classList.toggle("hidden", !showPassive);
        if (showPassive && R.passiveVal) {
          R.passiveVal.textContent = `+${fmtCash(totalPassive)}/s`;
        }
        if (showPassive && R.passiveTip) {
          const lines = [];
          if (isEra2) lines.push(`<div class="pt-row"><span>🌍 地球控股总部</span><b class="mono">+${fmtCash(earthSec)}/s</b></div>`);
          if (isEra3) lines.push(`<div class="pt-row"><span>🌌 宇宙空间站总署</span><b class="mono">+${fmtCash(spaceSec)}/s</b></div>`);
          if (bankOwned) lines.push(`<div class="pt-row"><span>🏦 中央银行放贷</span><b class="mono">+${fmtCash(bankSec)}/s</b></div>`);
          lines.push(`<div class="pt-foot">点击前往银行帝国查看详情</div>`);
          const tipHtml = lines.join("");
          if (this._lastPassiveTipHtml !== tipHtml) {
            this._lastPassiveTipHtml = tipHtml;
            R.passiveTip.innerHTML = tipHtml;
          }
        }
      }

      // Active loan countdown badge (blinks < 30s; green/gold for U4/U6 Negative-Interest subsidy!)
      const loan = state.bank && state.bank.activeLoan;
      R.loanBadge.classList.toggle("hidden", !loan);
      if (loan) {
        const rem = Math.ceil(loan.remainingSec || 0);
        if (loan.isNegativeInterest) {
          R.loanBadge.classList.remove("urgent");
          R.loanBadge.textContent = `💸 负息倒贴 +${fmtCash(loan.subsidyBonus || 0)} · ${fmtTime(rem)}`;
        } else {
          R.loanBadge.classList.toggle("urgent", rem < 30);
          R.loanBadge.textContent = `🏦 待还 ${fmtCash(loan.totalDue || 0)} · ${fmtTime(rem)}`;
        }
      }

      // Red-Eye badge with clear trigger tooltip in ALL states
      const re = state.redEye || {};
      const reActive = !!re.active;
      const reCd = Math.ceil(re.cooldownSec || 0);
      const streak = Math.max(0, Math.min(3, re.lossStreak || 0));
      R.redeyeBadge.title = RED_EYE_TOOLTIP;
      if (reActive) {
        const activeU = isEra3 && state.multiverse && state.multiverse.activeUniverseId;
        R.redeyeBadge.className = "hud-badge redeye-badge";
        if (activeU === "univ_1" || activeU === "univ_6") {
          R.redeyeBadge.textContent = "🔥 狂赌常驻红眼 · 手操&切力×2";
        } else {
          const rem = Math.ceil(re.remainingSec || 0);
          R.redeyeBadge.textContent = `🔥 红眼狂怒 ${rem}s · 手操&打工×2`;
        }
      } else if (reCd > 0) {
        R.redeyeBadge.className = "hud-badge redeye-cool";
        R.redeyeBadge.textContent = `🧊 红眼冷却 ${reCd}s`;
      } else {
        R.redeyeBadge.className = `hud-badge redeye-idle${streak >= 2 ? " warn-streak" : ""}`;
        R.redeyeBadge.textContent = `🔥 红眼 ${streak}/3 ⓘ`;
      }
      // Top HUD Royal Return Plaque right next to Boss Key (strictly only shown after U6 Finale!)
      if (R.hudKingWelcome) {
        const finaleDone = !!(state.multiverse && state.multiverse.finaleComplete);
        R.hudKingWelcome.classList.toggle("hidden", !finaleDone);
        if (finaleDone && R.hudKingName) {
          const kn = (state.multiverse && state.multiverse.kingName) || "无名传说";
          if (R.hudKingName.textContent !== kn) {
            R.hudKingName.textContent = kn;
          }
        }
      }
    },

    renderMultiverseBar(state, stats) {
      const bar = this.refs.mvUniverseBar;
      if (!bar) return;
      if ((state.era || 1) < 3) {
        bar.classList.remove("show");
        return;
      }
      const E = getEngine();
      const uid = (state.multiverse && state.multiverse.activeUniverseId) || "univ_1";
      const u = universeById(uid);
      const prog = typeof E.getUniverseProgress === "function" ? E.getUniverseProgress(uid) : null;
      if (!u || !prog) {
        bar.classList.remove("show");
        return;
      }

      bar.classList.add("show");
      bar.style.setProperty("--mv-col", u.color || "#c084fc");
      bar.style.setProperty("--mv-accent", u.accentColor || "#f5d0fe");

      const matCfg = prog.matId ? matById(prog.matId) : null;
      const chips = [];
      if (prog.cutsReq > 0) {
        chips.push(`<span class="mv-goal-chip ${prog.cutsOk ? "ok" : ""}">切石 ${prog.cutsCur}/${prog.cutsReq}</span>`);
      }
      if (prog.spReq > 0) {
        chips.push(`<span class="mv-goal-chip ${prog.spOk ? "ok" : ""}">${esc(prog.specialLabel)} ${prog.spCur}/${prog.spReq}</span>`);
      }
      if (prog.nwReq > 0) {
        const lbl = uid === "univ_6" ? "现金" : "净资产";
        const curV = uid === "univ_6" ? (state.cash || 0) : prog.nwCur;
        const okV = uid === "univ_6" ? prog.cashOkForOmega : prog.nwOk;
        chips.push(`<span class="mv-goal-chip ${okV ? "ok" : ""}">${lbl} ${fmtCash(curV)}/${fmtCash(prog.nwReq)}</span>`);
      }
      if (prog.matReq > 0) {
        chips.push(`<span class="mv-goal-chip ${prog.matOk ? "ok" : ""}">${esc(matCfg ? matCfg.name : prog.matId)} ${fmtNum(prog.matHave)}/${fmtNum(prog.matReq)}</span>`);
      }

      let quickActHtml = "";
      if (uid === "univ_3" && !prog.conquered) {
        quickActHtml += `<button type="button" class="px-btn sm jade" data-mv-act="invertPreset" title="一键将 X光分流调整为：R1~R3 送切精雕、R4~R5 半明止损">🔄 一键适配倒置策略</button>`;
      }
      if ((uid === "univ_4" || uid === "univ_6") && typeof E.isNegativeBankActive === "function" && E.isNegativeBankActive()) {
        const ln = state.bank && state.bank.activeLoan;
        quickActHtml += `<button type="button" class="px-btn sm gold" data-mv-act="negLoan">${ln && ln.isNegativeInterest ? `💰 领负息红利 (${Math.ceil(ln.remainingSec || 0)}s)` : "💸 负息印钞借贷"}</button>`;
      }
      if (prog.conquered) {
        quickActHtml += `<span class="mv-monument-tag">👑 已征服 · ${esc(u.monumentName)}</span>`;
      } else if (prog.canConquer) {
        quickActHtml += `<button type="button" class="px-btn sm mv-conquer-ready" data-mv-act="conquer" data-uid="${esc(uid)}">${uid === "univ_6" ? "👑 铸造全知翡翠奇点·通关！" : "👑 收编征服·跃迁下界"}</button>`;
      }
      quickActHtml += `<button type="button" class="px-btn sm violet" data-mv-act="openConsole">🌌 宇宙总览 (${stats.conqueredUniverseCount || 0}/6)</button>`;

      const barKey = `${uid}|${prog.cutsCur}|${prog.spCur}|${Math.floor(prog.matHave)}|${fmtCash(prog.nwCur)}|${prog.canConquer ? 1 : 0}|${prog.conquered ? 1 : 0}|${state.bank && state.bank.activeLoan ? Math.ceil(state.bank.activeLoan.remainingSec || 0) : 0}|${stats.conqueredUniverseCount || 0}`;
      if (this.lastMvBarKey === barKey) return;
      this.lastMvBarKey = barKey;

      bar.innerHTML = `
        <div class="mv-bar-left" title="${esc(u.ruleSummary)} ${esc(u.tip || "")}">
          <span class="mv-u-badge">${esc(u.badge)}</span>
          <span class="mv-u-name">${esc(u.name)}</span>
          <span class="mv-u-rule">${esc(u.subtitle)}</span>
        </div>
        <div class="mv-bar-mid">${chips.join("")}</div>
        <div class="mv-bar-right">${quickActHtml}</div>
      `;
    },

    // ----------------------------------------------------------------------
    // STATION 1: WINDOWING / X-RAY (IN-PLACE PERSISTENT DOM)
    // ----------------------------------------------------------------------

    renderStation1(state, stats) {
      const E = getEngine();
      const R = this.refs;
      const wSlots = state.windowSlots || [];
      const maxSlots = stats.activeWindowSlots || 1;
      const used = wSlots.filter(Boolean).length;

      // Sync mode (ONLY allow xray if gem_space owned)
      const canXray = hasSpaceGem(state);
      if (!canXray) this.windowMode = "window";
      else if (state.windowStationMode === "xray" || state.windowStationMode === "window") {
        this.windowMode = state.windowStationMode;
      }
      const isXrayMode = canXray && this.windowMode === "xray";

      const selStoneForChip = stoneById(state.selectedStoneId);
      const cosmicRubSelected = !isXrayMode && selStoneForChip && (selStoneForChip.tier || 1) >= 9;
      R.station1.classList.toggle("xray-mode", isXrayMode);
      R.st1Title.textContent = isXrayMode ? "X光透视台" : "开窗台";
      R.st1Count.textContent = `${used}/${maxSlots}`;
      R.st1StepChip.innerHTML = isXrayMode
        ? `透视模式 <b>直穿石壳</b>`
        : (cosmicRubSelected
            ? `单窗 <b>+${stats.windowInfoStep}%</b> · <span style="color:#fbbf24;">高维硬壳极慢</span>`
            : `单窗 <b>+${stats.windowInfoStep}%</b>`);

      // Mode switch strictly hidden until gem_space owned
      R.st1ModeSwitch.style.display = canXray ? "inline-flex" : "none";
      if (canXray) {
        R.st1ModeSwitch.querySelectorAll("button").forEach((b) => {
          const m = b.getAttribute("data-wmode");
          b.classList.toggle("active", m === this.windowMode);
          b.classList.toggle("xray-active", m === "xray" && this.windowMode === "xray");
        });
      }

      // Auto-Buy button
      const hasAutoBuy = ((state.techLevels && state.techLevels.tech_auto_buy) || 0) >= 1;
      R.btnAutoBuy.classList.toggle("hidden", !hasAutoBuy);
      if (hasAutoBuy) {
        R.btnAutoBuy.classList.toggle("on", !!state.autoBuyEnabled);
        R.btnAutoBuy.textContent = `自动进货: ${state.autoBuyEnabled ? "开" : "关"}`;
      }

      // Smart-Filter / Auto-Sell / X-Ray Rule Drawer
      const hasSmart = ((state.techLevels && state.techLevels.tech_smart_filter) || 0) >= 1;
      const hasAutoSell = ((state.techLevels && state.techLevels.tech_auto_sell) || 0) >= 1;
      const showFilterBtn = hasSmart || hasAutoSell || canXray;
      R.btnSmartFilter.classList.toggle("hidden", !showFilterBtn);

      if (showFilterBtn) {
        const ar = state.autoRules || {};
        const anyOn = (hasSmart && (!!ar.enabled || !!ar.autoPolishEnabled)) || (hasAutoSell && !!ar.autoSellShowcase) || (canXray && !!ar.autoXrayEnabled);
        R.btnSmartFilter.classList.toggle("on", anyOn);
        const btnPrefix = hasSmart ? "智能分选" : (canXray ? "X光分流" : "自动售设置");
        R.btnSmartFilter.textContent = `${btnPrefix}${anyOn ? ":开" : ""} ${this.smartFilterOpen ? "▴" : "▾"}`;

        R.sfSmartSection.style.display = hasSmart ? "flex" : "none";
        if (R.sfAutoPolishSection) {
          R.sfAutoPolishSection.style.display = hasSmart ? "flex" : "none";
        }
        if (hasSmart) {
          R.sfEnableBtn.textContent = ar.enabled ? "已开启" : "已关闭";
          R.sfEnableBtn.classList.toggle("active", !!ar.enabled);

          if (R.sfAutoPolishBtn) {
            const autoPolOn = !!ar.autoPolishEnabled;
            R.sfAutoPolishBtn.textContent = autoPolOn ? "已开启" : "已关闭";
            R.sfAutoPolishBtn.classList.toggle("active", autoPolOn);
            R.sfAutoPolishBtn.classList.toggle("jade-opt", autoPolOn);
          }

          R.smartFilterDrawer.querySelectorAll("[data-sf-win]").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.sfWin) === (ar.windowTargetCount || 2));
          });
          R.smartFilterDrawer.querySelectorAll("[data-sf-ratio]").forEach((b) => {
            b.classList.toggle("active", Math.abs(Number(b.dataset.sfRatio) - (ar.minSemiRatioToCut || 0.72)) < 0.05);
          });

          const fastRank = ar.minRankFastPolish != null ? Number(ar.minRankFastPolish) : (ar.minRankToPolish != null ? Number(ar.minRankToPolish) : 2);
          const masterRank = ar.minRankMasterPolish != null ? Number(ar.minRankMasterPolish) : 3;
          R.smartFilterDrawer.querySelectorAll("[data-sf-fast]").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.sfFast) === fastRank);
          });
          R.smartFilterDrawer.querySelectorAll("[data-sf-master]").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.sfMaster) === masterRank);
          });
        }

        R.sfAutoSellSection.style.display = hasSmart || hasAutoSell ? "flex" : "none";
        const sellRawRank = ar.autoSellRawBelowRank != null
          ? Number(ar.autoSellRawBelowRank)
          : (ar.autoSellBelowRank != null ? Number(ar.autoSellBelowRank) : 1);
        R.smartFilterDrawer.querySelectorAll("[data-sf-sellraw]").forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.sfSellraw) === sellRawRank);
        });

        R.sfShowcaseAutoSellWrap.style.display = hasAutoSell || ((state.techLevels && state.techLevels.tech_auto_order) || 0) >= 1 ? "flex" : "none";
        if (hasAutoSell) {
          const autoSellSc = !!ar.autoSellShowcase;
          const keepOrd = ar.autoSellKeepForOrders !== false;
          R.sfAutoSellBtn.textContent = autoSellSc ? "已开启" : "已关闭";
          R.sfAutoSellBtn.classList.toggle("active", autoSellSc);
          R.sfAutoSellBtn.classList.toggle("jade-opt", autoSellSc);
          R.sfKeepOrdBtn.textContent = keepOrd ? "已开启" : "已关闭";
          R.sfKeepOrdBtn.classList.toggle("active", keepOrd);
          R.sfKeepOrdBtn.classList.toggle("jade-opt", keepOrd);
        }
        const hasAutoOrder = ((state.techLevels && state.techLevels.tech_auto_order) || 0) >= 1;
        if (R.sfAutoOrderRow && R.sfAutoOrderBtn) {
          R.sfAutoOrderRow.style.display = hasAutoOrder ? "flex" : "none";
          if (hasAutoOrder) {
            const aoOn = !!ar.autoDeliverOrders;
            R.sfAutoOrderBtn.textContent = aoOn ? "已开启" : "已关闭";
            R.sfAutoOrderBtn.classList.toggle("active", aoOn);
            R.sfAutoOrderBtn.classList.toggle("jade-opt", aoOn);
          }
        }

        // X-Ray Per-Rarity Routing Table (strictly hidden until gem_space owned)
        R.sfXraySection.style.display = canXray ? "flex" : "none";
        if (canXray) {
          const hasAutoXray = ((state.techLevels && state.techLevels.tech_auto_xray) || 0) >= 1;
          R.sfXrayBtn.style.display = hasAutoXray ? "inline-block" : "none";
          if (hasAutoXray) {
            R.sfXrayBtn.textContent = ar.autoXrayEnabled ? "自动巡检:开" : "自动巡检:关";
            R.sfXrayBtn.classList.toggle("active", !!ar.autoXrayEnabled);
            R.sfXrayBtn.classList.toggle("jade-opt", !!ar.autoXrayEnabled);
          }
          const xActs = ar.xrayActions || { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
          R.sfXrayTable.querySelectorAll("button[data-xray-rank]").forEach((b) => {
            const r = Number(b.dataset.xrayRank);
            const a = b.dataset.xrayAct;
            const curAct = xActs[r] || (r <= 1 ? "sell" : "cut");
            const isActive = curAct === a;
            b.classList.toggle("active", isActive);
            b.classList.toggle("sell-act", isActive && a === "sell");
            b.classList.toggle("cut-act", isActive && a === "cut");
            b.classList.toggle("manual-act", isActive && a === "manual");
          });
        }
      } else {
        R.smartFilterDrawer.classList.remove("open");
      }

      // Update Station 1 ribbon text (2.5D slots render directly on Stage25D canvas!)
      if (R.st1Title) R.st1Title.textContent = isXrayMode ? "X光透视门" : "砂轮开窗台";
    },

    // ----------------------------------------------------------------------
    // STATION 2: WIRE CUTTER TELEMETRY + BOTTOM FREEFORM RAW JADE WOODEN TRAY
    // ----------------------------------------------------------------------

    renderStation2(state, stats) {
      const D = getData();
      const E = getEngine();
      const R = this.refs;
      const tierIdx = Math.min(
        ((D.CUTTER_TIERS || []).length || 1) - 1,
        (state.techLevels && state.techLevels.tech_cutter_tier) || 0
      );
      const cutter = (D.CUTTER_TIERS && D.CUTTER_TIERS[tierIdx]) || { tier: 1, name: "自动手锯", autoCut: true };

      const cSlots = state.cutSlots || [];
      const maxSlots = stats.activeCutSlots || 1;
      const used = cSlots.slice(0, maxSlots).filter((s) => s && s.stoneId).length;

      // Clear stale held flag if engine slot emptied
      for (let i = 0; i < 3; i++) {
        const sl = cSlots[i];
        if (!sl || !sl.stoneId) {
          this.heldCutterSlots.delete(i);
        } else if (sl.holdingBoost && !this.heldCutterSlots.has(i)) {
          if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(i, false);
        }
      }

      if (R.st2Machine) R.st2Machine.textContent = cutter.name;
      if (R.st2Count) R.st2Count.textContent = `${used}/${maxSlots}`;
      if (R.st2DpsChip) R.st2DpsChip.innerHTML = `切力 <b>${fmtNum(stats.cutDps)}/s</b>`;
      if (R.st2AutoChip) {
        R.st2AutoChip.textContent = cutter.multiCutBonus ? "按住机台 ×2.5 · 多线暴击" : "按住机台 ×2.5";
      }

      // Raw Jade Freeform Wooden Tray
      const tray = state.rawTray || [];
      const maxTray = stats.maxTray || 12;
      const getRawVal = (it) => (typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(it) : (it.baseValue || 0));
      const totalRawVal = tray.reduce((s, it) => s + getRawVal(it), 0);

      if (R.rawTrayCount) R.rawTrayCount.textContent = `${tray.length}/${maxTray}`;
      if (R.btnSellAllRaw) {
        R.btnSellAllRaw.disabled = tray.length === 0;
        R.btnSellAllRaw.textContent = tray.length ? `全卖 ${fmtCash(totalRawVal)}` : "全卖毛料";
      }

      const hasAutoSell = ((state.techLevels && state.techLevels.tech_auto_sell) || 0) >= 1;
      if (R.btnRawAutoSell) {
        R.btnRawAutoSell.classList.toggle("hidden", !hasAutoSell);
        if (hasAutoSell) {
          const ar = state.autoRules || {};
          const rawCut = ar.autoSellRawBelowRank != null
            ? Number(ar.autoSellRawBelowRank)
            : (ar.autoSellBelowRank != null ? Number(ar.autoSellBelowRank) : 1);
          const lblMap = { 1: "自动卖:关", 2: "自动卖:R1", 3: "自动卖:≤R2", 4: "自动卖:≤R3", 5: "自动卖:≤R4", 6: "自动卖:全卖" };
          R.btnRawAutoSell.textContent = lblMap[rawCut] || "自动卖:关";
          R.btnRawAutoSell.classList.toggle("on", rawCut >= 2);
        }
      }

      if (this.traysHidden25d || !R.rawTrayScatter) return;

      const selUid = this.selectedTrayItem && this.selectedTrayItem.kind === "raw" ? String(this.selectedTrayItem.uid) : "";
      const visible = tray.slice(0, 30);
      const scatterKey = `${selUid}|${tray.length}|` + visible.map((x) => `${x.uid}:${Math.round(x.baseValue || 0)}`).join(",");
      if (this.lastRawScatterKey !== scatterKey) {
        this.lastRawScatterKey = scatterKey;
        if (!visible.length) {
          R.rawTrayScatter.innerHTML = `<div class="phys-tray-empty">木盘暂空 · 切出原玉后将经传送带落入此处，点击任意原玉可查看详情、吊装加工或单卖</div>`;
        } else {
          const tokensHtml = visible
            .map((it) => {
              const col = it.color || rarityColor(it.rarityRank);
              const rx = (6 + hashUidFloat(it.uid, 17) * 86).toFixed(1);
              const ry = (12 + hashUidFloat(it.uid, 43) * 72).toFixed(1);
              const rot = ((hashUidFloat(it.uid, 79) - 0.5) * 26).toFixed(1);
              const isSel = String(it.uid) === selUid;
              const val = getRawVal(it);
              return `
                <button type="button" class="scatter-token raw-tok ${isSel ? "selected" : ""}" data-uid="${esc(it.uid)}"
                  style="left:${rx}%;top:${ry}%;--tok-rot:${rot}deg;--tok-col:${esc(col)};"
                  title="[R${it.rarityRank || 0} ${rarityName(it.rarityRank)}] ${esc(it.name)} · ${(Number(it.kg) || 0).toFixed(2)}kg · ${fmtCash(val)}（点击详情/加工）">
                  <img src="${asset(it.sprite || "Art/Jades/drop_agate")}" alt="jade" />
                  <span class="tok-rank-pill">R${it.rarityRank || 0}</span>
                </button>
              `;
            })
            .join("");
          const extraHtml = tray.length > visible.length
            ? `<div class="tray-overflow-pill">+${tray.length - visible.length} 件堆叠中</div>`
            : "";
          R.rawTrayScatter.innerHTML = tokensHtml + extraHtml;
        }
      }
    },

    // ----------------------------------------------------------------------
    // STATION 3: PROCESSING LATHE TELEMETRY + BOTTOM FREEFORM VELVET SHOWCASE
    // ----------------------------------------------------------------------

    renderStation3(state, stats) {
      const D = getData();
      const E = getEngine();
      const R = this.refs;
      const polishTierLv = (state.techLevels && state.techLevels.tech_polish_tier) || 0;

      if (polishTierLv <= 0) {
        if (R.st3Count) R.st3Count.textContent = "待装修";
        if (R.st3SubRow) R.st3SubRow.style.display = "none";
      } else {
        if (R.st3SubRow) R.st3SubRow.style.display = "inline-flex";
        const pSlots = state.polishSlots || [];
        const maxSlots = stats.activePolishSlots || 1;
        const used = pSlots.filter(Boolean).length;
        if (R.st3Count) R.st3Count.textContent = `${used}/${maxSlots}`;

        const tierObj = (D.POLISH_TIERS && D.POLISH_TIERS[Math.min(D.POLISH_TIERS.length - 1, polishTierLv - 1)]) || {
          name: "粗磨抛光",
          valueMult: 1.18,
        };
        const slotModes = Array.isArray(state.polishSlotModes) && state.polishSlotModes.length >= 3
          ? state.polishSlotModes
          : [state.polishMode || "master", state.polishMode || "master", state.polishMode || "master"];
        const activeModes = slotModes.slice(0, maxSlots);
        const allFast = activeModes.every((m) => m === "fast");
        const allMaster = activeModes.every((m) => m !== "fast");

        if (R.st3CraftChip) {
          R.st3CraftChip.innerHTML = `${esc(tierObj.name)} <b>×${(tierObj.valueMult || 1.18).toFixed(2)}</b>${!allFast && !allMaster ? " · 混编" : ""}`;
        }
        if (R.st3ModeSwitch) {
          R.st3ModeSwitch.querySelectorAll("button").forEach((b) => {
            const m = b.getAttribute("data-pmode");
            const isAct = (m === "fast" && allFast) || (m === "master" && allMaster);
            b.classList.toggle("active", isAct);
            b.classList.toggle("jade-active", isAct);
          });
        }
      }

      // Bottom Velvet Showcase Box Telemetry & Auto-Controls
      const sc = state.showcase || [];
      const maxSc = stats.maxShowcase || 12;
      let unlockedVal = 0;
      let unlockedCnt = 0;
      for (const it of sc) {
        if (!it.locked) {
          unlockedCnt++;
          unlockedVal += typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
        }
      }

      if (R.showcaseQuickCount) R.showcaseQuickCount.textContent = `${sc.length}/${maxSc}`;
      if (R.btnSellAllShowcase) {
        R.btnSellAllShowcase.disabled = unlockedCnt === 0;
        R.btnSellAllShowcase.textContent = unlockedCnt ? `卖未锁 ${fmtCash(unlockedVal)}` : "卖未锁";
      }

      if (R.traysCollapsedSummary) {
        const rawCnt = (state.rawTray || []).length;
        R.traysCollapsedSummary.textContent = `📦 桌面下方托盘已收起（毛料 ${rawCnt}/${stats.maxTray || 12} 件 · 成品 ${sc.length}/${maxSc} 件）`;
      }

      const hasAutoSell = ((state.techLevels && state.techLevels.tech_auto_sell) || 0) >= 1;
      const hasAutoOrder = ((state.techLevels && state.techLevels.tech_auto_order) || 0) >= 1;
      const ar = state.autoRules || {};
      if (R.btnScAutoOrder) {
        R.btnScAutoOrder.style.display = hasAutoOrder ? "inline-flex" : "none";
        if (hasAutoOrder) {
          const aoOn = !!ar.autoDeliverOrders;
          R.btnScAutoOrder.classList.toggle("on", aoOn);
          R.btnScAutoOrder.textContent = `交单:${aoOn ? "开" : "关"}`;
        }
      }
      if (R.btnScAutoSell) {
        R.btnScAutoSell.style.display = hasAutoSell ? "inline-flex" : "none";
        if (hasAutoSell) {
          const autoSellSc = !!ar.autoSellShowcase;
          R.btnScAutoSell.classList.toggle("on", autoSellSc);
          R.btnScAutoSell.textContent = `自卖:${autoSellSc ? "开" : "关"}`;
        }
      }
      if (R.btnScKeepOrd) {
        R.btnScKeepOrd.style.display = hasAutoSell ? "inline-flex" : "none";
        if (hasAutoSell) {
          const keepOrd = ar.autoSellKeepForOrders !== false;
          R.btnScKeepOrd.classList.toggle("on", keepOrd);
          R.btnScKeepOrd.textContent = `留单:${keepOrd ? "开" : "关"}`;
        }
      }

      if (this.traysHidden25d || !R.finTrayScatter) return;

      // Collect order-matched item UIDs so matching finished relics gleam with a gold 📜 pin!
      const orderMatchUids = new Set();
      if (stats.ordersUnlocked && Array.isArray(state.orders)) {
        for (const ord of state.orders) {
          for (const m of this.getOrderMatches(ord, state)) {
            orderMatchUids.add(String(m.uid));
          }
        }
      }

      const selUid = this.selectedTrayItem && this.selectedTrayItem.kind === "fin" ? String(this.selectedTrayItem.uid) : "";
      const visible = sc.slice(0, 30);
      const finKey = `${selUid}|${polishTierLv}|${sc.length}|${orderMatchUids.size}|` +
        visible.map((x) => `${x.uid}:${x.locked ? 1 : 0}:${x.craftTier || x.polishTier || 1}:${Math.round(x.value || 0)}`).join(",");
      if (this.lastFinScatterKey !== finKey) {
        this.lastFinScatterKey = finKey;
        if (!visible.length) {
          R.finTrayScatter.innerHTML = `<div class="phys-tray-empty">${polishTierLv <= 0 ? "在科技蓝图解锁【加工机床】后，雕琢出的平安牌、手镯与圣器将陈列于此丝绒盒中" : "丝绒展盒暂空 · 机床加工完成的成品将滑落陈列于此，点击可查详情、交悬赏或出售"}</div>`;
        } else {
          const tokensHtml = visible
            .map((it) => {
              const col = it.color || rarityColor(it.rarityRank);
              const ct = it.craftTier || it.polishTier || 1;
              const rx = (6 + hashUidFloat(it.uid, 23) * 86).toFixed(1);
              const ry = (12 + hashUidFloat(it.uid, 59) * 70).toFixed(1);
              const rot = ((hashUidFloat(it.uid, 97) - 0.5) * 22).toFixed(1);
              const isSel = String(it.uid) === selUid;
              const isOrd = orderMatchUids.has(String(it.uid));
              const lv = typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
              return `
                <button type="button" class="scatter-token fin-tok ${isSel ? "selected" : ""} ${it.isCrit ? "is-crit" : ""}" data-uid="${esc(it.uid)}"
                  style="left:${rx}%;top:${ry}%;--tok-rot:${rot}deg;--tok-col:${esc(col)};"
                  title="[R${it.rarityRank || 0} ${rarityName(it.rarityRank)}] ${esc(it.productName || it.name)} · ${(Number(it.kg) || 0).toFixed(2)}kg · ${fmtCash(lv)}（点击详情/售卖）">
                  <img src="${getProductSprite(ct, it.sprite)}" alt="artifact" />
                  <span class="tok-rank-pill">R${it.rarityRank || 0}</span>
                  ${it.locked ? `<span class="tok-pin lock-pin">🔒</span>` : ""}
                  ${isOrd ? `<span class="tok-pin ord-pin">📜</span>` : ""}
                </button>
              `;
            })
            .join("");
          const extraHtml = sc.length > visible.length
            ? `<div class="tray-overflow-pill">+${sc.length - visible.length} 件展品</div>`
            : "";
          R.finTrayScatter.innerHTML = tokensHtml + extraHtml;
        }
      }
    },

    // ----------------------------------------------------------------------
    // BOTTOM ACTION BAR
    // ----------------------------------------------------------------------

    renderBottomBar(state) {
      const R = this.refs;
      const cash = state.cash || 0;
      const wage = getJunkWage(state);
      const urgent = cash < 5;
      R.btnJunkyard.classList.toggle("urgent-pulse", urgent);
      R.junkWageTxt.textContent = `+${fmtCash(wage)} / 次${state.redEye && state.redEye.active ? " (红眼×2)" : ""}`;

      // 2-line live event feed
      const logs = state.logs || [];
      if (logs.length) {
        const l0 = logs[0];
        const l1 = logs[1];
        R.feedBox.innerHTML =
          `<div class="feed-line type-${esc(l0.type || "normal")}">▸ ${esc(l0.text)}</div>` +
          (l1 ? `<div class="feed-line older type-${esc(l1.type || "normal")}">· ${esc(l1.text)}</div>` : "");
      }

      // Dev speed pill sync
      const ts = state.timeScale || 1;
      R.devSpeedLbl.textContent = ts + "×";
      R.devPopover.querySelectorAll("[data-dev-speed]").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.devSpeed) === ts);
      });
    },

    // ----------------------------------------------------------------------
    // TAB BADGES
    // ----------------------------------------------------------------------

    renderTabBadges(state, stats) {
      const D = getData();
      const E = getEngine();
      const R = this.refs;

      // Count affordable visible techs
      const canSpace = hasSpaceGem(state);
      let affordableTechs = 0;
      for (const t of D.TECHS || []) {
        if (!isTechVisibleForUI(t, state)) continue;
        const ev = evalCanBuyTech(t, state);
        if (ev.ok) affordableTechs++;
      }
      const techTxt = affordableTechs > 9 ? "9+" : String(affordableTechs);
      if (R.badgeTech) {
        R.badgeTech.classList.toggle("show", affordableTechs > 0);
        R.badgeTech.textContent = techTxt;
      }
      if (R.sysBadgeTech) {
        R.sysBadgeTech.classList.toggle("show", affordableTechs > 0);
        R.sysBadgeTech.textContent = techTxt;
      }

      // Count deliverable orders
      let readyOrders = 0;
      if (stats.ordersUnlocked) {
        (state.orders || []).forEach((ord, idx) => {
          if (this.canDeliverOrder(ord, idx, state)) readyOrders++;
        });
      }
      if (R.badgeMarket) {
        R.badgeMarket.classList.toggle("show", readyOrders > 0);
        R.badgeMarket.textContent = String(readyOrders);
      }
      if (R.badgeMarketMini) {
        R.badgeMarketMini.classList.toggle("show", readyOrders > 0);
        R.badgeMarketMini.textContent = String(readyOrders);
      }

      // Empire badge: blinking red if loan < 30s, else green if milestone affordable or Era 2/3 ready!
      const loan = state.bank && state.bank.activeLoan;
      const loanUrgent = !!(loan && (loan.remainingSec || 0) < 30);
      let msReady = 0;
      for (const m of D.MILESTONES || []) {
        if ((m.era || 1) > (state.era || 1)) continue;
        if (evalCanBuyMilestone(m, state).ok) msReady++;
      }
      const canAscend2 = canSpace && (state.era || 1) === 1;
      const canAscend3 = (state.era || 1) === 2 && countOwnedGems(state) >= 6 && !!(state.milestones && state.milestones.ms_7);
      const canConquerNow = (state.era || 1) >= 3 && typeof E.canConquerUniverse === "function" && E.canConquerUniverse();
      const empShow = loanUrgent || msReady > 0 || canAscend2 || canAscend3 || canConquerNow;
      const empTxt = loanUrgent ? "!" : (canAscend2 || canAscend3 || canConquerNow ? "★" : String(msReady));
      if (R.badgeEmpire) {
        R.badgeEmpire.classList.toggle("show", empShow);
        R.badgeEmpire.classList.toggle("danger", loanUrgent);
        R.badgeEmpire.textContent = empTxt;
      }
      if (R.sysBadgeEmpire) {
        R.sysBadgeEmpire.classList.toggle("show", empShow);
        R.sysBadgeEmpire.classList.toggle("danger", loanUrgent);
        R.sysBadgeEmpire.textContent = empTxt;
      }
    },

    getOrderMatches(ord, state) {
      const E = getEngine();
      if (!ord) return [];
      if (typeof E.getMatchingShowcaseItems === "function") {
        return E.getMatchingShowcaseItems(ord) || [];
      }
      const sc = state.showcase || [];
      const minTier = ord.minStoneTier != null ? ord.minStoneTier : (ord.stoneTier || 1);
      return sc.filter(
        (it) =>
          (it.tier || 1) >= minTier &&
          (it.rarityRank || 0) >= (ord.minRarityRank || 0) &&
          (it.kg || 0) >= (ord.minKg || 0) &&
          (it.polishTier || 0) >= (ord.minPolishTier || 0) &&
          (!ord.requireCrit || !!it.isCrit)
      );
    },

    canDeliverOrder(ord, idx, state) {
      const E = getEngine();
      if (!ord) return false;
      if (typeof E.canDeliverOrder === "function") return !!E.canDeliverOrder(idx);
      return this.getOrderMatches(ord, state).length >= 1;
    },

    // ----------------------------------------------------------------------
    // RIGHT SIDEBAR RENDERING (5 TABS — STRICT SPOILER FOG)
    // ----------------------------------------------------------------------

    renderSidebar(state, stats, force) {
      if (this.sidebarCollapsed) return;
      const key = this.computeSidebarKey(state, stats);
      if (!force && key === this.lastSidebarKey) return;
      this.lastSidebarKey = key;

      const body = this.refs.sidebarBody;
      const prevScroll = body.scrollTop;

      if (this.activeTab === "market") {
        body.innerHTML = this.renderTabMarket(state, stats);
      } else {
        body.innerHTML = this.renderTabStones(state, stats);
      }

      body.scrollTop = prevScroll;
    },

    computeSidebarKey(state, stats) {
      const cBucket = Math.floor(state.cash || 0);
      const mats = JSON.stringify(state.materials || {});
      const era = state.era || 1;
      if (this.activeTab === "market") {
        const ar = state.autoRules || {};
        const expSig = Array.from(this.expandedShowcaseGroupsTab).sort().join(";");
        const ordSig = JSON.stringify(
          (state.orders || []).map((o) => o && `${o.uid || o.id}:${o.deliveredCount || 0}:${(o.deliveredKg || 0).toFixed(2)}`)
        );
        const scSig = (state.showcase || []).map((x) => `${x.uid}:${x.locked ? 1 : 0}:${x.value}`).join(",");
        const premLv = (state.techLevels && state.techLevels.tech_sell_premium) || 0;
        const ms1 = state.milestones && state.milestones.ms_1 ? 1 : 0;
        return `M|${stats.ordersUnlocked}|${premLv}|${ms1}|${(state.techLevels && state.techLevels.tech_auto_sell) || 0}|${(state.techLevels && state.techLevels.tech_auto_order) || 0}|${ar.autoDeliverOrders ? 1 : 0}|${ar.autoSellShowcase ? 1 : 0}|${ar.autoSellKeepForOrders !== false ? 1 : 0}|${state.ordersCompletedCount || 0}|${ordSig}|${expSig}|${scSig}`;
      }
      return `S|${era}|${cBucket}|${state.selectedStoneId}|${mats}|${JSON.stringify(state.techLevels || {})}|${(state.windowSlots || []).filter(Boolean).length}`;
    },

    // ----------------------------------------------------------------------
    // UNIFIED WIDE SYSTEM MODAL (TECH TREE BLUEPRINT / BANK EMPIRE / CODEX)
    // ----------------------------------------------------------------------

    computeSysModalKey(state, stats) {
      const cBucket = Math.floor(state.cash || 0);
      const mats = JSON.stringify(state.materials || {});
      const era = state.era || 1;
      const gems = JSON.stringify(state.gems || {});
      switch (this.activeSysModal) {
        case "tech":
          return `TT|${era}|${this.techMapView}|${cBucket}|${mats}|${gems}|${JSON.stringify(state.techLevels || {})}|${JSON.stringify(state.milestones || {})}|${(state.bank && state.bank.creditScore) || 0}`;
        case "empire": {
          const ln = state.bank && state.bank.activeLoan;
          const mv = state.multiverse || {};
          const mvSig = era >= 3
            ? `${mv.activeUniverseId}|${JSON.stringify(mv.conquered || {})}|${JSON.stringify(mv.cutsByUniverse || {})}|${mv.invertedR1Count || 0}|${mv.negLoansSettled || 0}|${mv.mirrorPieces || 0}|${mv.finaleComplete ? 1 : 0}|${mv.kingName || ""}|${Math.round(state.spaceStationPerSec || 0)}`
            : "";
          return `EMP|${era}|${cBucket}|${mats}|${gems}|${(state.bank && state.bank.creditScore) || 0}|${ln ? `${ln.totalDue}:${ln.isNegativeInterest ? 1 : 0}:${Math.floor(ln.remainingSec)}` : "no"}|${JSON.stringify(state.milestones || {})}|${Math.round(state.earthHqPerSec || 0)}|${Math.round(state.bankYieldPerSec || stats.bankYieldPerSec || 0)}|${mvSig}`;
        }
        case "codex":
          return `CDX|${era}|${Math.floor((state.playTimeSec || 0) / 2)}|${Object.keys(state.codex || {}).length}|${Math.floor(stats.netWorth || 0)}`;
        default:
          return "";
      }
    },

    renderSysModal(state, stats, force) {
      if (!this.activeSysModal || !this.refs.sysModalBody || !state) return;
      const key = this.computeSysModalKey(state, stats);
      if (!force && key === this.lastSysModalKey) return;
      this.lastSysModalKey = key;

      const body = this.refs.sysModalBody;
      const prevScrollTop = body.scrollTop;
      const prevCanvas = body.querySelector(".tt-canvas-scroll");
      const prevCanvasX = prevCanvas ? prevCanvas.scrollLeft : 0;
      const prevCanvasY = prevCanvas ? prevCanvas.scrollTop : 0;

      if (this.refs.sysModalCash) {
        this.refs.sysModalCash.textContent = fmtCash(state.cash || 0);
      }

      if (this.activeSysModal === "tech") {
        body.innerHTML = this.renderTechTreeModal(state, stats);
        const newCanvas = body.querySelector(".tt-canvas-scroll");
        if (newCanvas) {
          newCanvas.scrollLeft = prevCanvasX;
          newCanvas.scrollTop = prevCanvasY;
        }
      } else if (this.activeSysModal === "empire") {
        body.innerHTML = this.renderWideEmpireModal(state, stats);
        body.scrollTop = prevScrollTop;
      } else if (this.activeSysModal === "codex") {
        body.innerHTML = this.renderWideCodexModal(state, stats);
        body.scrollTop = prevScrollTop;
        const cCanvas = document.getElementById("sys-codex-chart-canvas");
        if (cCanvas) drawRedLineChart(cCanvas, state, stats, true);
      }
    },

    buildTechEdgesSvg(nodes, edges, state, w, h) {
      const D = getData();
      const map = new Map();
      nodes.forEach((n) => map.set(n.id, n));

      const isNodeDone = (id) => {
        if (id === "cosmic_capstone") return (state.era || 1) >= 3 || !!(state.milestones && state.milestones.ms_7);
        if (id.startsWith("gem_")) return !!(state.gems && state.gems[id]);
        return ((state.techLevels && state.techLevels[id]) || 0) >= 1;
      };

      const isNodeAffordable = (id) => {
        const t = techById(id);
        return t ? evalCanBuyTech(t, state).ok : false;
      };

      const paths = edges
        .map(([fromId, toId, isSoft]) => {
          const a = map.get(fromId);
          const b = map.get(toId);
          if (!a || !b) return "";
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          let dStr;
          if (Math.abs(dy) < 4 || Math.abs(dx) < 4) {
            dStr = `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
          } else if (Math.abs(dx) >= Math.abs(dy)) {
            const mx = a.x + dx * 0.5;
            dStr = `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
          } else {
            const my = a.y + dy * 0.5;
            dStr = `M ${a.x} ${a.y} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
          }

          const fromDone = isNodeDone(fromId);
          const toDone = isNodeDone(toId);
          const toReady = isNodeAffordable(toId);
          let cls = "tt-edge ";
          if (fromDone && toDone) cls += "done";
          else if (fromDone && toReady) cls += "ready";
          else if (fromDone) cls += "unlocked";
          else cls += "locked";
          if (isSoft) cls += " soft";

          return `<path class="${cls}" d="${dStr}" />`;
        })
        .join("");

      return `<svg class="tt-edges" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${paths}</svg>`;
    },

    renderTechTreeModal(state, stats) {
      const D = getData();
      const canSpace = hasSpaceGem(state);
      if (this.techMapView === "cosmic" && !canSpace) {
        this.techMapView = "earth";
      }
      const isCosmic = this.techMapView === "cosmic";

      // Count stats for both maps
      const allTechs = D.TECHS || [];
      let earthTotal = 0, earthDone = 0, earthReady = 0;
      let cosmicTotal = 0, cosmicDone = 0, cosmicReady = 0;
      const affordableList = [];
      for (const t of allTechs) {
        if (!isTechVisibleForUI(t, state)) continue;
        const lv = (state.techLevels && state.techLevels[t.id]) || 0;
        const maxLv = t.maxLevel || (t.levels ? t.levels.length : 1);
        const ev = evalCanBuyTech(t, state);
        if (t.branch === "cosmic") {
          cosmicTotal++;
          if (lv >= maxLv) cosmicDone++;
          if (ev.ok) {
            cosmicReady++;
            affordableList.push(t);
          }
        } else {
          earthTotal++;
          if (lv >= maxLv) earthDone++;
          if (ev.ok) {
            earthReady++;
            affordableList.push(t);
          }
        }
      }

      const nodes = isCosmic ? COSMIC_TREE_NODES : EARTH_TREE_NODES;
      const edges = isCosmic ? COSMIC_TREE_EDGES : EARTH_TREE_EDGES;
      const canvasW = isCosmic ? 1146 : 1176;
      const canvasH = isCosmic ? 530 : 528;

      // Ensure selectedTechId belongs to current map
      if (!nodes.some((n) => n.id === this.selectedTechId)) {
        const firstReady = nodes.find((n) => {
          const t = techById(n.id);
          return t && evalCanBuyTech(t, state).ok;
        });
        this.selectedTechId = firstReady ? firstReady.id : (isCosmic ? "tech_auto_xray" : "lic_t2");
      }

      const lanesHtml = !isCosmic
        ? TECH_TREE_LANES_EARTH.map(
            (ln) => `<div class="tt-lane-strip" style="top:${ln.y}px;--lane-col:${ln.color};"><span>${esc(ln.label)}</span></div>`
          ).join("")
        : `
          <div class="tt-lane-strip cosmic" style="top:78px;--lane-col:#c084fc;"><span>✦ 太初圣玉星门</span></div>
          <div class="tt-lane-strip cosmic" style="top:214px;--lane-col:#38bdf8;"><span>★ 深空矿证主链</span></div>
          <div class="tt-lane-strip cosmic" style="top:346px;--lane-col:#fbbf24;"><span>⚡ 宇宙法则增幅</span></div>
        `;

      const nodesHtml = nodes
        .map((n) => {
          const isSel = n.id === this.selectedTechId;
          if (n.isGem) {
            const gemCfg = (D.SIX_GEMS || []).find((g) => g.id === n.id) || {};
            const owned = !!(state.gems && state.gems[n.id]);
            const col = gemCfg.color || "#c084fc";
            return `
              <button type="button" class="tt-node tt-gem-node ${owned ? "is-maxed" : "is-locked"} ${isSel ? "is-selected" : ""}" data-tt-node="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px;--node-accent:${esc(col)};" title="${owned ? esc(gemCfg.name || n.short) : "尚未发现的太初圣玉"}">
                <div class="tt-node-ico ${owned ? "" : "gem-silhouette"}">
                  <img src="${asset(n.icon)}" alt="${esc(n.short)}" />
                </div>
                <div class="tt-node-info">
                  <div class="tt-node-name">${owned ? esc(n.short) : "??? 圣玉"}</div>
                  <div class="tt-node-lv">${owned ? `✦ ${esc(n.tag)}` : "待探索"}</div>
                </div>
              </button>
            `;
          }
          if (n.isCapstone) {
            const ownedCnt = countOwnedGems(state);
            const done = (state.era || 1) >= 3 || !!(state.milestones && state.milestones.ms_7);
            const ready = ownedCnt >= 6 && !done;
            return `
              <button type="button" class="tt-node tt-capstone-node ${done ? "is-maxed" : (ready ? "is-affordable" : "is-locked")} ${isSel ? "is-selected" : ""}" data-tt-node="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px;">
                <div class="tt-node-ico"><img src="${asset(n.icon)}" alt="六合共鸣" /></div>
                <div class="tt-node-info">
                  <div class="tt-node-name">六合共鸣</div>
                  <div class="tt-node-lv">${done ? "🌌 已启" : `${ownedCnt}/6 玉`}</div>
                </div>
              </button>
            `;
          }

          const t = techById(n.id);
          if (!t) return "";
          const lv = (state.techLevels && state.techLevels[t.id]) || 0;
          const maxLv = t.maxLevel || (t.levels ? t.levels.length : 1);
          const maxed = lv >= maxLv;
          const ev = evalCanBuyTech(t, state);
          const missingReq = !maxed && (t.requires || []).some((r) => !checkReqSatisfied(r, state).ok);
          const statusCls = maxed
            ? "is-maxed"
            : (ev.ok ? "is-affordable" : (missingReq ? "is-locked" : "is-available"));

          return `
            <button type="button" class="tt-node ${statusCls} ${n.backbone ? "is-backbone" : ""} ${n.core ? "is-core" : ""} ${isCosmic ? "is-cosmic" : ""} ${isSel ? "is-selected" : ""}" data-tt-node="${esc(n.id)}" style="left:${n.x}px;top:${n.y}px;" title="${esc(t.name)}（单击查看 · 双击研究）">
              <div class="tt-node-ico">
                <img src="${asset(n.icon)}" alt="${esc(n.short)}" />
              </div>
              <div class="tt-node-info">
                <div class="tt-node-name">${esc(n.short)}</div>
                <div class="tt-node-lv">${maxed ? "✓ MAX" : (missingReq ? "🔒 未解锁" : `Lv.${lv}/${maxLv}`)}</div>
              </div>
              ${n.tag ? `<span class="tt-node-tag">${esc(n.tag)}</span>` : ""}
              ${ev.ok ? `<span class="tt-ready-dot"></span>` : ""}
            </button>
          `;
        })
        .join("");

      const svgHtml = this.buildTechEdgesSvg(nodes, edges, state, canvasW, canvasH);

      return `
        <div class="tt-wrap ${isCosmic ? "cosmic-mode" : "earth-mode"}">
          <div class="tt-subbar">
            <div class="tt-map-tabs">
              <button type="button" class="tt-map-btn ${!isCosmic ? "active" : ""}" data-tt-map="earth">
                ⚒️ 工坊科技蓝图 <span class="mono">(${earthDone}/${earthTotal})</span>
                ${earthReady > 0 ? `<span class="tt-map-dot">${earthReady}</span>` : ""}
              </button>
              ${canSpace
                ? `<button type="button" class="tt-map-btn cosmic ${isCosmic ? "active" : ""}" data-tt-map="cosmic">
                     ✦ 太初星图 · 宇宙法则 <span class="mono">(${cosmicDone}/${cosmicTotal})</span>
                     ${cosmicReady > 0 ? `<span class="tt-map-dot">${cosmicReady}</span>` : ""}
                   </button>`
                : ""}
            </div>
            <div class="tt-legend">
              <span class="tt-leg-item"><i class="dot ready"></i>可立即研究</span>
              <span class="tt-leg-item"><i class="dot done"></i>已满级</span>
              <span class="tt-leg-item"><i class="dot lock"></i>前置未达</span>
              <span class="tt-leg-hint">单击看详情 · 双击直接买</span>
            </div>
          </div>

          <div class="tt-split">
            <div class="tt-canvas-scroll">
              <div class="tt-canvas" style="width:${canvasW}px;height:${canvasH}px;">
                ${lanesHtml}
                ${svgHtml}
                ${nodesHtml}
              </div>
            </div>
            <aside class="tt-inspector">
              <div id="tt-inspector-inner" class="tt-inspector-inner">
                ${this.renderTechInspectorHtml(this.selectedTechId, state, affordableList)}
              </div>
            </aside>
          </div>
        </div>
      `;
    },

    renderTechInspectorHtml(nodeId, state, affordableList) {
      const D = getData();
      const allMeta = EARTH_TREE_NODES.concat(COSMIC_TREE_NODES);
      const meta = allMeta.find((n) => n.id === nodeId) || EARTH_TREE_NODES[0];

      // Build bottom quick-jump affordable chips
      const readyList = affordableList || (D.TECHS || []).filter((t) => isTechVisibleForUI(t, state) && evalCanBuyTech(t, state).ok);
      const quickReadyHtml = readyList.length
        ? `
          <div class="tt-quick-ready">
            <div class="tt-qr-head">🔥 当前可立即研究 (${readyList.length})</div>
            <div class="tt-qr-chips">
              ${readyList
                .slice(0, 8)
                .map((t) => {
                  const m = allMeta.find((x) => x.id === t.id);
                  return `<button type="button" class="tt-qr-chip ${t.id === nodeId ? "active" : ""}" data-tt-jump="${esc(t.id)}">${esc(m ? m.short : t.name)}</button>`;
                })
                .join("")}
            </div>
          </div>
        `
        : `<div class="tt-quick-ready empty">当前暂无可立即升级项，继续开窗切石积攒资金与伴生副材料吧！</div>`;

      // Special Case 1: Primordial Gem Star-Gate Anchor
      if (meta && meta.isGem) {
        const gem = (D.SIX_GEMS || []).find((g) => g.id === meta.id) || {};
        const owned = !!(state.gems && state.gems[meta.id]);
        const col = gem.color || "#c084fc";
        return `
          <div class="tt-ins-hero" style="--node-accent:${esc(col)};">
            <div class="tt-ins-ico ${owned ? "" : "gem-silhouette"}"><img src="${asset(meta.icon)}" alt="${esc(meta.short)}" /></div>
            <div>
              <div class="tt-ins-title" style="color:${esc(col)};">${owned ? esc(gem.name || meta.short) : "未知太初圣玉"}</div>
              <div class="tt-ins-sub">${owned ? `✦ 已镶嵌 · ${esc(gem.law || meta.tag)}` : "尚未在深空奇矿中发现"}</div>
            </div>
          </div>
          <div class="tt-ins-desc">
            ${owned
              ? esc(gem.desc || "蕴含宇宙本源法则的唯一太初圣玉，已永久点亮其下方所有星轨科技。")
              : `在二周目宇宙空间站开采 T${gem.stoneTier || 9} 级以上对应星域原石时，X光透视仪将感应并自动拦截该太初圣玉信号！`}
          </div>
          <div class="tt-ins-note">点亮圣玉后，下方直接相连的矿证与法则科技即可解锁研究。</div>
          ${quickReadyHtml}
        `;
      }

      // Special Case 2: Six-Gem Resonance Capstone
      if (meta && meta.isCapstone) {
        const ownedCnt = countOwnedGems(state);
        const era = state.era || 1;
        return `
          <div class="tt-ins-hero" style="--node-accent:#fbbf24;">
            <div class="tt-ins-ico"><img src="${asset(meta.icon)}" alt="六合共鸣" /></div>
            <div>
              <div class="tt-ins-title" style="color:var(--gold-hi);">太初六合星盘 · 共鸣终境</div>
              <div class="tt-ins-sub">已归位 ${ownedCnt} / 6 颗太初圣玉</div>
            </div>
          </div>
          <div class="tt-ins-desc">
            集齐六颗太初圣玉并前往【银行帝国】完成最终里程碑工程，即可撕裂多元宇宙视界，开启三周目六大奇葩平行宇宙征服之旅！
          </div>
          <button type="button" class="px-btn ${ownedCnt >= 6 ? "gold" : "violet"}" data-sb-act="gotoEmpireTab" style="width:100%;padding:9px;">
            ${era >= 3 ? "🌌 前往多元宇宙总控台 ➔" : "🏦 前往银行帝国 / 造化星盘 ➔"}
          </button>
          ${quickReadyHtml}
        `;
      }

      // Standard Tech Node Inspector
      const t = techById(nodeId);
      if (!t) return quickReadyHtml;
      const lv = (state.techLevels && state.techLevels[t.id]) || 0;
      const maxLv = t.maxLevel || (t.levels ? t.levels.length : 1);
      const maxed = lv >= maxLv;
      const nextCfg = !maxed && t.levels ? t.levels[lv] : null;
      const ev = evalCanBuyTech(t, state);

      // Level pips
      const pipsHtml = Array.from({ length: maxLv }, (_, idx) => `<span class="tt-pip ${idx < lv ? "on" : ""}"></span>`).join("");

      // Cost chips
      let costHtml = "";
      if (!maxed && nextCfg) {
        const cashOk = (state.cash || 0) >= (nextCfg.cash || 0);
        costHtml += `<span class="cost-chip ${cashOk ? "ok" : "no"}">💰 ${fmtCash(nextCfg.cash || 0)}</span>`;
        const needMat = nextCfg.matCost != null ? nextCfg.matCost : (nextCfg.cost || nextCfg.count || 0);
        if (nextCfg.matId && needMat > 0) {
          const m = matById(nextCfg.matId);
          const have = (state.materials && state.materials[nextCfg.matId]) || 0;
          const matOk = have >= needMat;
          const mCls = cosmicClassForMat(m || nextCfg.matId);
          costHtml += `
            <span class="cost-chip ${matOk ? "ok" : "no"}">
              ${m ? `<img src="${asset(m.sprite)}" class="${mCls}" />` : ""}
              ${esc(m ? m.name : nextCfg.matId)} ${fmtNum(have)}/${fmtNum(needMat)}
            </span>
          `;
        }
      }

      // Clickable Prerequisite Chips
      const reqs = t.requires || [];
      let reqHtml = "";
      if (reqs.length) {
        const items = reqs
          .map((r) => {
            const chk = checkReqSatisfied(r, state);
            if (r.type === "tech") {
              const pt = techById(r.id);
              const pm = allMeta.find((x) => x.id === r.id);
              return `<button type="button" class="tt-req-chip ${chk.ok ? "ok" : "no"}" data-tt-jump="${esc(r.id)}">${chk.ok ? "✓" : "🔒"} ${esc(pm ? pm.short : (pt ? pt.name : r.id))}</button>`;
            }
            if (r.type === "gem") {
              const pg = (D.SIX_GEMS || []).find((g) => g.id === r.id);
              return `<button type="button" class="tt-req-chip ${chk.ok ? "ok" : "no"}" data-tt-jump="${esc(r.id)}">${chk.ok ? "✦" : "🔒"} ${esc(pg ? pg.name : r.id)}</button>`;
            }
            if (r.type === "credit") {
              return `<button type="button" class="tt-req-chip ${chk.ok ? "ok" : "no"}" data-sb-act="gotoEmpireTab">${chk.ok ? "✓" : "🏦"} 信用分 ≥ ${r.score}</button>`;
            }
            return `<span class="tt-req-chip ${chk.ok ? "ok" : "no"}">${esc(chk.reason || "已满足")}</span>`;
          })
          .join("");
        reqHtml = `
          <div class="tt-ins-sec">
            <div class="tt-ins-lbl">前置依赖（点击直达）</div>
            <div class="tt-req-row">${items}</div>
          </div>
        `;
      }

      return `
        <div class="tt-ins-hero ${maxed ? "done" : ""}">
          <div class="tt-ins-ico"><img src="${asset(meta ? meta.icon : "Art/v3/xray_scanner")}" alt="${esc(t.name)}" /></div>
          <div style="flex:1;min-width:0;">
            <div class="tt-ins-title">${esc(t.name)}</div>
            <div class="tt-ins-sub">${maxed ? "✓ 已完全掌握 (MAX)" : `当前等级 Lv.${lv} / ${maxLv}`}</div>
            <div class="tt-pips">${pipsHtml}</div>
          </div>
        </div>
        <div class="tt-ins-desc">${esc(t.desc)}</div>
        ${nextCfg && nextCfg.note
          ? `<div class="tt-ins-next"><b>下一级效果：</b>${esc(nextCfg.note)}</div>`
          : ""}
        ${reqHtml}
        ${!maxed
          ? `
            <div class="tt-ins-sec">
              <div class="tt-ins-lbl">研究消耗</div>
              <div class="cost-chips">${costHtml}</div>
              ${!ev.ok && ev.reason ? `<div class="req-reason" style="margin-top:4px;">${esc(ev.reason)}</div>` : ""}
            </div>
            <button type="button" class="px-btn tt-buy-btn ${ev.ok ? (t.branch === "cosmic" ? "violet" : "gold") : ""}" data-sb-act="buyTech" data-id="${esc(t.id)}" ${ev.ok ? "" : "disabled"}>
              ${ev.ok ? "✨ 立即研究升级" : "🔒 暂未满足研究条件"}
            </button>
          `
          : `<div class="tt-max-banner">✓ 该科技已达最高等级</div>`}
        ${quickReadyHtml}
      `;
    },

    selectTechNodeInPlace(nodeId) {
      this.selectedTechId = nodeId;
      const body = this.refs.sysModalBody;
      if (!body) return;
      body.querySelectorAll(".tt-node[data-tt-node]").forEach((el) => {
        el.classList.toggle("is-selected", el.getAttribute("data-tt-node") === nodeId);
      });
      const ins = document.getElementById("tt-inspector-inner");
      if (ins) {
        ins.innerHTML = this.renderTechInspectorHtml(nodeId, getEngine().state);
      }
    },

    handleSysModalClick(ev) {
      const mapBtn = ev.target.closest("[data-tt-map]");
      if (mapBtn) {
        this.techMapView = mapBtn.getAttribute("data-tt-map") || "earth";
        this.lastSysModalKey = "";
        SoundFX.play("click");
        this.renderSysModal(getEngine().state, getStats(), true);
        return;
      }

      const jumpBtn = ev.target.closest("[data-tt-jump]");
      if (jumpBtn) {
        const targetId = jumpBtn.getAttribute("data-tt-jump");
        if (targetId) {
          const isCosmicNode = COSMIC_TREE_NODES.some((n) => n.id === targetId);
          const nextView = isCosmicNode && hasSpaceGem(getEngine().state) ? "cosmic" : "earth";
          this.selectedTechId = targetId;
          if (this.techMapView !== nextView) {
            this.techMapView = nextView;
            this.lastSysModalKey = "";
            this.renderSysModal(getEngine().state, getStats(), true);
          } else {
            this.selectTechNodeInPlace(targetId);
          }
          SoundFX.play("click");
        }
        return;
      }

      const nodeBtn = ev.target.closest(".tt-node[data-tt-node]");
      if (nodeBtn) {
        const nid = nodeBtn.getAttribute("data-tt-node");
        if (nid) {
          this.selectTechNodeInPlace(nid);
          SoundFX.play("click");
        }
        return;
      }

      // Delegate all standard [data-sb-act] buttons (buyTech, bank loans, milestones, multiverse, codex actions)
      this.handleSidebarClick(ev);
    },

    handleSysModalDblClick(ev) {
      const nodeBtn = ev.target.closest(".tt-node[data-tt-node]");
      if (!nodeBtn) return;
      const nid = nodeBtn.getAttribute("data-tt-node");
      if (!nid) return;
      const E = getEngine();
      const st = E.state;
      if (!st) return;

      if (nid === "cosmic_capstone") {
        this.openSysModal("empire");
        SoundFX.play("click");
        return;
      }

      const t = techById(nid);
      if (!t) return;
      this.selectedTechId = nid;
      const lv = (st.techLevels && st.techLevels[t.id]) || 0;
      const maxLv = t.maxLevel || (t.levels ? t.levels.length : 1);
      if (lv >= maxLv) {
        this.showToast(`✓ 【${t.name}】已达满级`, false);
        return;
      }
      const evChk = evalCanBuyTech(t, st);
      if (evChk.ok) {
        const ok = typeof E.buyTech === "function" && E.buyTech(t.id);
        SoundFX.play(ok ? "rare" : "click");
        if (ok) {
          this.showToast(`✨ 研究升级成功：【${t.name}】Lv.${lv + 1}/${maxLv}`, false);
          this.lastSysModalKey = "";
          this.requestRender();
          this.renderSysModal(st, getStats(), true);
        }
      } else {
        SoundFX.play("click");
        this.showToast(evChk.reason || "暂未满足研究条件", true);
      }
    },

    renderWideEmpireModal(state, stats) {
      const parts = this.renderTabEmpireParts(state, stats);
      const era = state.era || 1;
      if (era >= 3) {
        return `
          <div class="emp-wide-grid">
            <div class="emp-col">${parts.multiverseHtml}${parts.starDiskHtml}</div>
            <div class="emp-col">${parts.bankHtml}${parts.msHtml}</div>
          </div>
        `;
      }
      if (hasSpaceGem(state)) {
        return `
          <div class="emp-wide-grid">
            <div class="emp-col">${parts.bankHtml}${parts.msHtml}</div>
            <div class="emp-col">${parts.starDiskHtml}</div>
          </div>
        `;
      }
      return `
        <div class="emp-wide-grid">
          <div class="emp-col">${parts.bankHtml}</div>
          <div class="emp-col">${parts.msHtml}</div>
        </div>
      `;
    },

    renderWideCodexModal(state, stats) {
      const D = getData();
      const era = state.era || 1;
      const visibleStones = (D.STONES || []).filter((s) => (s.era || 1) <= era);
      const codex = state.codex || {};
      let totalItems = 0;
      let foundItems = 0;

      const groupsHtml = visibleStones
        .map((s) => {
          const drops = s.drops || [];
          const cells = drops
            .map((d) => {
              totalItems++;
              const rec = codex[d.id];
              if (rec) foundItems++;
              const col = d.color || rarityColor(d.rarityRank);
              return `
                <div class="codex-item ${rec ? "" : "unknown"}">
                  <img src="${asset(d.sprite || "Art/Jades/drop_empty")}" alt="${rec ? esc(d.name) : "unknown"}" />
                  <div class="codex-meta">
                    <div class="codex-name" style="color:${rec ? esc(col) : "var(--muted)"};"><span class="codex-r-tag" style="color:${esc(col)};">R${d.rarityRank || 0}</span> ${rec ? esc(d.name) : "???"}</div>
                    <div class="codex-sub">
                      ${rec
                        ? `×${fmtNum(rec.count || 1)} · ${(rec.bestKg || 0).toFixed(1)}kg · ${fmtCash(rec.bestVal || 0)}`
                        : `R${d.rarityRank || 0} ${rarityName(d.rarityRank)} · 未收录`}
                    </div>
                  </div>
                </div>
              `;
            })
            .join("");

          return `
            <div class="codex-tier-group">
              <div class="codex-tier-title">T${s.tier} ${esc(s.name)}</div>
              <div class="codex-grid wide">${cells}</div>
            </div>
          `;
        })
        .join("");

      const pct = totalItems ? Math.round((foundItems / totalItems) * 100) : 0;

      return `
        <div class="codex-wide-wrap">
          <div class="codex-chart-card">
            <div class="sb-row chart-head-row">
              <span style="font-size:13px;font-weight:900;color:#fca5a5;">📈 资产成长红线曲线 · 全程节奏档案</span>
              <div class="chart-head-acts">
                <button type="button" class="px-btn sm jade" data-sb-act="exportAnalytics" title="复制游玩分析数据到剪贴板">📋 复制分析</button>
                <button type="button" class="px-btn sm cyan" data-sb-act="submitGithubIssue" title="一键打开 GitHub Issues 提交游玩报告">📤 提交到 GitHub</button>
                <button type="button" class="px-btn sm gold" data-sb-act="openChartModal">🔍 放大全屏 / 尊名</button>
              </div>
            </div>
            <div class="codex-kpi-strip">
              <div class="summary-cell"><span>当前净资产</span><b>${fmtCash(stats.netWorth || 0)}</b></div>
              <div class="summary-cell"><span>累计收益</span><b>${fmtCash(state.totalEarned || 0)}</b></div>
              <div class="summary-cell"><span>有效游玩时长</span><b>${fmtTime(stats.activePlayTimeSec || 0)}</b></div>
              <div class="summary-cell"><span>图鉴收录进度</span><b>${foundItems} / ${totalItems} (${pct}%)</b></div>
            </div>
            <canvas id="sys-codex-chart-canvas" class="sys-codex-chart-canvas"></canvas>
          </div>
          <div class="sec-heading" style="margin-top:4px;">
            <span>📖 灵玉珍品图鉴墙</span>
            <span class="mono" style="color:var(--gold-hi);">已收录 ${foundItems} / ${totalItems} (${pct}%)</span>
          </div>
          <div class="codex-groups-list">${groupsHtml}</div>
        </div>
      `;
    },

    // ---- TAB 1: 进货 (STONES + MATERIAL INVENTORY + DOWN-CONVERSION) ----
    renderTabStones(state, stats) {
      const D = getData();
      const E = getEngine();
      const era = state.era || 1;

      // Material Inventory Strip (STRICT SPOILER FOG: strictly era <= state.era!)
      const mats = (D.MATERIALS || []).filter((m) => (m.era || 1) <= era);
      const matByTier = new Map();
      mats.forEach((m) => matByTier.set(m.tier || 1, m));

      const matStripHtml = `
        <div class="sec-heading"><span>伴生副材料仓库</span><span class="mono" style="color:var(--muted);">切石必掉 · 跨阶研发</span></div>
        <div class="mat-strip">
          ${mats
            .map((m) => {
              const cnt = (state.materials && state.materials[m.id]) || 0;
              const cCls = cosmicClassForMat(m);
              return `
                <div class="mat-pill ${cnt <= 0 ? "zero" : ""}" title="${esc(m.name)} (T${m.tier || 1})：${esc(m.desc || "")}">
                  <img src="${asset(m.sprite)}" class="${cCls}" alt="${esc(m.name)}" />
                  <span>${esc(m.name)}</span>
                  <b>${fmtNum(cnt)}</b>
                </div>
              `;
            })
            .join("")}
        </div>
      `;

      // Material Down-Conversion Strip (1 High-T -> 5 Low-T) for any held T2+ material
      const convertibleMats = mats.filter((m) => {
        const tier = m.tier || 1;
        const cnt = (state.materials && state.materials[m.id]) || 0;
        return tier >= 2 && cnt > 0 && matByTier.has(tier - 1);
      });

      let convertHtml = "";
      if (convertibleMats.length > 0) {
        const rows = convertibleMats
          .map((m) => {
            const cnt = (state.materials && state.materials[m.id]) || 0;
            const lower = matByTier.get((m.tier || 1) - 1);
            const fromCls = cosmicClassForMat(m);
            const toCls = cosmicClassForMat(lower);
            return `
              <div class="mat-convert-row">
                <div class="mat-convert-info" title="消耗 1 个 ${esc(m.name)} 转化为 5 个 ${esc(lower.name)}">
                  <img src="${asset(m.sprite)}" class="${fromCls}" alt="${esc(m.name)}" />
                  <span style="color:var(--text);font-weight:700;">${esc(m.name)}</span>
                  <span class="mono" style="color:var(--muted);">(${fmtNum(cnt)})</span>
                  <span style="color:var(--cyan);">➔</span>
                  <img src="${asset(lower.sprite)}" class="${toCls}" alt="${esc(lower.name)}" />
                  <span style="color:var(--jade);">${esc(lower.name)}</span>
                </div>
                <div class="mat-convert-acts">
                  <button type="button" class="px-btn sm cyan" data-sb-act="convertMatDown" data-id="${esc(m.id)}" data-n="1" title="消耗 1 个 ${esc(m.name)} → 获得 5 个 ${esc(lower.name)}">转5个低阶</button>
                  ${cnt >= 10
                    ? `<button type="button" class="px-btn sm gold" data-sb-act="convertMatDown" data-id="${esc(m.id)}" data-n="10" title="消耗 10 个 ${esc(m.name)} → 获得 50 个 ${esc(lower.name)}">×10</button>`
                    : ""}
                </div>
              </div>
            `;
          })
          .join("");
        convertHtml = `
          <div class="mat-convert-box">
            <div class="mat-convert-head">
              <span>🔄 副材料向下转化 (1 高阶 → 5 低阶)</span>
              <span class="mono" style="font-size:9px;color:var(--muted);">免回刷低阶石</span>
            </div>
            ${rows}
          </div>
        `;
      }

      // Stones list (STRICT SPOILER FOG: T9~T13 ONLY visible in Era 2!)
      const stones = (D.STONES || []).filter((s) => (s.era || 1) <= era);
      const winFull = (state.windowSlots || []).filter(Boolean).length >= (stats.activeWindowSlots || 1);

      const cardsHtml = stones
        .map((s) => {
          const unlocked = typeof E.isStoneUnlocked === "function" ? E.isStoneUnlocked(s.id) : !s.licenseTechId;
          const selected = state.selectedStoneId === s.id;
          const price = typeof E.getStoneDiscountedPrice === "function" ? E.getStoneDiscountedPrice(s.id) : s.price;
          const discounted = price < s.price;
          const canAfford = (state.cash || 0) >= price;
          const mat = matById(s.materialId);
          const licTech = s.licenseTechId ? techById(s.licenseTechId) : null;
          const topDrop = (s.drops || []).reduce((best, d) => (!best || (d.rarityRank || 0) > (best.rarityRank || 0) ? d : best), null);
          const cosmic = isCosmicStone(s);
          const stoneCls = hasCustomStoneSprite(s) ? "stone-cosmic-glow" : "";
          const stoneAuraStyle = stoneCls && s.debrisColor ? `style="--stone-aura:${esc(s.debrisColor)}"` : "";
          const matCls = cosmicClassForMat(mat);

          return `
            <div class="sb-card ${s.isAlien || cosmic ? "alien" : ""} ${selected ? "selected" : ""} ${!unlocked ? "locked" : ""}" data-sb-act="${unlocked ? "selectStone" : ""}" data-id="${esc(s.id)}" style="${unlocked ? "cursor:pointer;" : ""}">
              <div class="stone-card-head">
                <img src="${stoneSprite(s, 0)}" class="${stoneCls}" ${stoneAuraStyle} alt="${esc(s.name)}" />
                <div style="flex:1;min-width:0;">
                  <div class="sb-row">
                    <div style="font-weight:900;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      <span class="stone-tier-tag ${s.isAlien || cosmic ? "alien-tag" : ""}">T${s.tier}</span>${esc(s.name)}
                    </div>
                    <div class="mono" style="font-weight:800;color:${canAfford ? "var(--gold-hi)" : "var(--crimson-hi)"};white-space:nowrap;">
                      ${discounted ? `<span class="price-strike">${fmtCash(s.price)}</span>` : ""}${fmtCash(price)}
                    </div>
                  </div>
                  <div class="stone-stats-line" style="margin-top:3px;">
                    <span>硬度 ${fmtNum(s.cutWork)}</span>
                    <span>开窗 ${s.windowSec}s</span>
                    ${mat ? `<span><img src="${asset(mat.sprite)}" class="${matCls}" /> ${esc(mat.name)} ${s.matMin}~${s.matMax}</span>` : ""}
                  </div>
                  ${topDrop ? `<div style="font-size:10px;color:${esc(topDrop.color || rarityColor(topDrop.rarityRank))};margin-top:2px;">最高可出：R${topDrop.rarityRank || 0} ${esc(topDrop.name)}</div>` : ""}
                </div>
              </div>
              ${unlocked
                ? `<div class="sb-row">
                     <span style="font-size:10px;color:${selected ? "var(--gold-hi)" : "var(--muted)"};">${selected ? "★ 当前选定进货目标" : "点击卡片设为默认进货"}</span>
                     <button type="button" class="px-btn sm ${canAfford && !winFull ? "gold" : ""}" data-sb-act="buyStone" data-id="${esc(s.id)}" ${!canAfford || winFull ? "disabled" : ""}>
                       ${winFull ? "开窗台已满" : (canAfford ? "买1块 ➔ 开窗台" : "现金不足")}
                     </button>
                   </div>`
                : `<div class="sb-row">
                     <span style="font-size:10px;color:#fca5a5;">${s.universeId ? "🔒 需先征服前置平行宇宙解锁" : `🔒 需先研究【${esc(licTech ? licTech.name : (s.licenseTechId || "采石许可"))}】`}</span>
                     <button type="button" class="px-btn sm" data-sb-act="${s.universeId ? "gotoEmpireTab" : "gotoTechBranch"}" data-id="${esc(licTech ? licTech.branch : "market")}" data-tech-id="${esc(s.licenseTechId || "")}">${s.universeId ? "看宇宙" : "去解锁"}</button>
                   </div>`}
            </div>
          `;
        })
        .join("");

      return (
        matStripHtml +
        convertHtml +
        `<div class="sec-heading" style="margin-top:4px;"><span>原石进货阶梯</span><span class="mono" style="color:var(--muted);">点选或直接上台</span></div>` +
        cardsHtml
      );
    },

    // ---- TAB 2: 科技 (STICKY BRANCH TABS + UPGRADABLE DOTS + STRICT SPOILER FOG) ----
    renderTabTech(state) {
      const D = getData();
      const canSpace = hasSpaceGem(state);

      if (this.activeTechBranch === "cosmic" && !canSpace) {
        this.activeTechBranch = "windowing";
      }

      const visibleBranches = TECH_BRANCHES.filter((b) => !b.cosmic || canSpace);
      const allTechs = D.TECHS || [];

      // Compute affordable count per branch for glowing upgradable dots
      const branchReady = {};
      for (let i = 0; i < allTechs.length; i++) {
        const t = allTechs[i];
        if (!isTechVisibleForUI(t, state)) continue;
        if (evalCanBuyTech(t, state).ok) {
          branchReady[t.branch] = (branchReady[t.branch] || 0) + 1;
        }
      }

      const pillsHtml = `
        <div class="tech-branch-bar">
          <div class="sub-pills">
            ${visibleBranches
              .map((b) => {
                const readyCnt = branchReady[b.id] || 0;
                return `
                  <button type="button" class="sub-pill ${b.cosmic ? "cosmic-pill" : ""} ${this.activeTechBranch === b.id ? "active" : ""}" data-sb-act="setTechBranch" data-id="${esc(b.id)}" title="${readyCnt > 0 ? `该分支有 ${readyCnt} 项可立即升级` : esc(b.label)}">
                    ${b.cosmic ? "✦ " : ""}${esc(b.label)}
                    ${readyCnt > 0 ? `<span class="branch-dot"></span>` : ""}
                  </button>`;
              })
              .join("")}
          </div>
        </div>
      `;

      const techs = allTechs.filter((t) => t.branch === this.activeTechBranch && isTechVisibleForUI(t, state));

      const listHtml = techs.length
        ? techs
            .map((t) => {
              const lv = (state.techLevels && state.techLevels[t.id]) || 0;
              const maxLv = t.maxLevel || (t.levels ? t.levels.length : 1);
              const maxed = lv >= maxLv;
              const nextCfg = !maxed && t.levels ? t.levels[lv] : null;
              const ev = evalCanBuyTech(t, state);

              let costHtml = "";
              if (!maxed && nextCfg) {
                const cashOk = (state.cash || 0) >= (nextCfg.cash || 0);
                costHtml += `<span class="cost-chip ${cashOk ? "ok" : "no"}">💰 ${fmtCash(nextCfg.cash || 0)}</span>`;
                const needMat = nextCfg.matCost != null ? nextCfg.matCost : (nextCfg.cost || nextCfg.count || 0);
                if (nextCfg.matId && needMat > 0) {
                  const m = matById(nextCfg.matId);
                  const have = (state.materials && state.materials[nextCfg.matId]) || 0;
                  const matOk = have >= needMat;
                  const mCls = cosmicClassForMat(m || nextCfg.matId);
                  costHtml += `
                    <span class="cost-chip ${matOk ? "ok" : "no"}">
                      ${m ? `<img src="${asset(m.sprite)}" class="${mCls}" />` : ""}
                      ${esc(m ? m.name : nextCfg.matId)} ${fmtNum(have)}/${fmtNum(needMat)}
                    </span>
                  `;
                }
              }

              return `
                <div class="sb-card ${t.branch === "cosmic" ? "alien" : ""} ${maxed ? "done" : ""}">
                  <div class="sb-row">
                    <span style="font-weight:900;font-size:13px;color:${maxed ? "var(--jade-hi)" : "var(--text)"};">${esc(t.name)}</span>
                    <span class="slot-counter" style="${maxed ? "color:var(--jade);border-color:var(--jade-dark);" : ""}">${maxed ? "MAX" : `Lv.${lv}/${maxLv}`}</span>
                  </div>
                  <div style="font-size:11px;color:var(--text-dim);">${esc(t.desc)}</div>
                  ${nextCfg && nextCfg.note ? `<div style="font-size:10px;color:var(--gold-hi);">下一级：${esc(nextCfg.note)}</div>` : ""}
                  ${!maxed ? `<div class="cost-chips">${costHtml}</div>` : ""}
                  ${!maxed && !ev.ok && ev.reason ? `<div class="req-reason">${esc(ev.reason)}</div>` : ""}
                  ${!maxed
                    ? `<button type="button" class="px-btn ${ev.ok ? (t.branch === "cosmic" ? "violet" : "gold") : ""}" data-sb-act="buyTech" data-id="${esc(t.id)}" ${ev.ok ? "" : "disabled"}>
                         ${ev.ok ? "研究升级" : "暂未满足条件"}
                       </button>`
                    : `<div style="font-size:11px;font-weight:800;color:var(--jade);">✓ 已完全掌握</div>`}
                </div>
              `;
            })
            .join("")
        : `<div class="sb-card locked" style="text-align:center;color:var(--muted);">当前分支暂无可研科技</div>`;

      return pillsHtml + listHtml;
    },

    // ---- TAB 3: 悬赏展柜 (UPWARD-COMPATIBLE ORDERS + GROUPED FULL SHOWCASE) ----
    renderTabMarket(state, stats) {
      const E = getEngine();

      // Section 1: Rich Upward-Compatible Collector Orders + Order Reputation Bonus
      const repBonusPct = Math.round(((typeof E.getOrderReputationBonus === "function" ? E.getOrderReputationBonus() : Math.min(1.5, (state.ordersCompletedCount || 0) * 0.005)) || 0) * 1000) / 10;
      const hasAutoOrder = ((state.techLevels && state.techLevels.tech_auto_order) || 0) >= 1;
      const autoOrderOn = !!(state.autoRules && state.autoRules.autoDeliverOrders);
      let ordersHtml = `<div class="sec-heading"><span>📜 收藏家悬赏订单</span><span class="mono" style="color:var(--muted);">已完成 ${state.ordersCompletedCount || 0} 单</span></div>`;
      if (!stats.ordersUnlocked) {
        ordersHtml += `
          <div class="sb-card locked">
            <div style="font-weight:800;color:var(--gold-hi);">🔒 第二幕解锁 · 收藏家悬赏</div>
            <div style="font-size:11px;color:var(--muted);">解锁【加工抛光台】后开放高倍悬赏收购，交付精雕成品可赚取丰厚溢价并积累银行信用分！</div>
          </div>
        `;
      } else {
        const ordList = (state.orders || []).filter(Boolean);
        ordersHtml += `
          <div class="sb-card" style="background:rgba(16, 65, 58, 0.28);border-color:var(--jade-dark);padding:6px 8px;">
            <div class="sb-row" style="font-size:11px;">
              <span style="color:#a7f3d0;font-weight:800;">🏅 悬赏商誉加成（永久）</span>
              <span class="mono" style="color:var(--gold-hi);font-weight:900;">成品 +${repBonusPct.toFixed(1)}%</span>
            </div>
            <div style="font-size:10px;color:#cbd5e1;">每完 1 单永久 +0.5% 成品售价（封顶 +150%），并持续助推信用分与央行放贷秒产！${(state.era || 1) >= 3 ? "三周目单直奖当前宇宙征服材料！" : ""}</div>
          </div>
          <div class="sb-row">
            <span style="font-size:10px;color:var(--muted);">${hasAutoOrder ? "自动先交悬赏，非悬赏成品再自动卖" : "银行 A 级(400信用)可解锁自动交悬赏科技"}</span>
            <div style="display:flex;gap:4px;">
              ${hasAutoOrder ? `<button type="button" class="chip-toggle ${autoOrderOn ? "on" : ""}" data-sb-act="toggleAutoDeliverOrders">自动交单: ${autoOrderOn ? "开" : "关"}</button>` : ""}
              <button type="button" class="px-btn sm" data-sb-act="refreshOrders">🔄 刷新</button>
            </div>
          </div>
        `;
        ordersHtml += ordList
          .map((ord, idx) => {
            const minTier = ord.minStoneTier != null ? ord.minStoneTier : (ord.stoneTier || 1);
            const badge = getOrderArchetypeBadge(ord);
            const reqTotalKg = Number(ord.requiredTotalKg || ord.minTotalKg || ord.requiredKg || 0);
            const isHeavy = ord.archetype === "heavy_kg" || ord.type === "heavy_kg" || reqTotalKg > 0;
            const matched = this.getOrderMatches(ord, state);
            const matchedKg = matched.reduce((s, it) => s + (Number(it.kg) || 0), 0);
            const canDeliver = this.canDeliverOrder(ord, idx, state);
            const delivered = ord.deliveredCount || 0;
            const reqCnt = ord.requiredCount || 1;
            const needMore = Math.max(1, reqCnt - delivered);
            const deliverNow = Math.min(matched.length, needMore);
            const mat = ord.matId ? matById(ord.matId) : null;

            const reqParts = [
              `<b style="color:var(--gold-hi);">T${minTier}+</b> 成品`,
              `R${ord.minRarityRank || 1}+ ${rarityName(ord.minRarityRank || 1)}`,
              `加工Lv.${ord.minPolishTier || 1}+`,
            ];
            if ((ord.minKg || 0) > 0) reqParts.push(`单件≥${Number(ord.minKg).toFixed(2)}kg`);
            if (ord.requireCrit) reqParts.push(`<span style="color:#fde047;">✨大师暴击</span>`);

            const progTxt = isHeavy
              ? `已交 ${(Number(ord.deliveredKg) || 0).toFixed(2)} / ${reqTotalKg.toFixed(2)} kg · 可交 ${matched.length} 件 (${matchedKg.toFixed(2)}kg)`
              : `已交 ${delivered}/${reqCnt} 件 · 可交 ${matched.length} 件`;

            const btnTxt = canDeliver
              ? (isHeavy ? `✓ 交付成品冲克重（展柜可交 ${matched.length} 件）` : `✓ 交付 ${deliverNow} 件成品领赏`)
              : "展柜暂无达标成品";

            return `
              <div class="sb-card ${canDeliver ? "selected" : ""}">
                <div class="sb-row">
                  <span style="font-weight:900;color:var(--gold-hi);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                    <span class="ord-badge ${badge.cls}">${esc(badge.label)}</span>${esc(ord.title || `T${minTier}+ 成品收购`)}
                  </span>
                  <span class="slot-counter" style="color:var(--jade);">×${(ord.rewardMult || 1.5).toFixed(2)}</span>
                </div>
                <div style="font-size:11px;color:var(--text-dim);">
                  要求：${reqParts.join(" · ")}
                </div>
                <div class="sb-row" style="font-size:10px;color:var(--muted);">
                  <span>完单赏：<b style="color:var(--cyan);">+${ord.creditReward || 10} 信用</b>${mat && ord.matReward ? ` · ${esc(mat.name)}×${ord.matReward}` : ""}</span>
                  <span class="mono" style="color:${canDeliver ? "var(--jade)" : "var(--muted)"};">${progTxt}</span>
                </div>
                <button type="button" class="px-btn ${canDeliver ? "jade" : ""}" data-sb-act="deliverOrder" data-idx="${idx}" ${canDeliver ? "" : "disabled"}>
                  ${btnTxt}
                </button>
              </div>
            `;
          })
          .join("");
      }

      // Section 2: Full Grouped Showcase + Early Auto-Sell Quick Controls
      const sc = state.showcase || [];
      let totalVal = 0;
      let unlockedCnt = 0;
      for (const it of sc) {
        if (!it.locked) {
          unlockedCnt++;
          totalVal += typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
        }
      }

      const hasAutoSell = ((state.techLevels && state.techLevels.tech_auto_sell) || 0) >= 1;
      const ar = state.autoRules || {};
      const autoSellSc = !!ar.autoSellShowcase;
      const keepOrd = ar.autoSellKeepForOrders !== false;

      const autoSellStrip = hasAutoSell
        ? `
          <div class="sb-row" style="padding:5px 6px;background:#101621;border:1px solid #2b384d;">
            <button type="button" class="chip-toggle ${autoSellSc ? "on" : ""}" data-sb-act="toggleAutoSellShowcase" title="开启后自动售出展柜中未锁定的成品">自动售成品: ${autoSellSc ? "开" : "关"}</button>
            <button type="button" class="chip-toggle ${keepOrd ? "on" : ""}" data-sb-act="toggleAutoSellKeepOrders" title="开启后自动跳过满足当前悬赏订单条件的成品">保留悬赏所需: ${keepOrd ? "开" : "关"}</button>
          </div>
        `
        : "";

      const showcaseHtml = `
        <div class="sec-heading" style="margin-top:4px;">
          <span>💎 成品展柜全览 (${sc.length}/${stats.maxShowcase})</span>
          <button type="button" class="px-btn sm jade" data-sb-act="sellAllShowcase" ${unlockedCnt ? "" : "disabled"}>
            卖未锁 ${unlockedCnt ? fmtCash(totalVal) : ""}
          </button>
        </div>
        ${autoSellStrip}
        ${this.renderGroupedShowcaseHtml(sc, E, this.expandedShowcaseGroupsTab, "tab")}
      `;

      return ordersHtml + showcaseHtml;
    },

    // ---- TAB 4: 银行帝国 (PARTS FOR WIDE 2-COLUMN MODAL) ----
    renderTabEmpireParts(state, stats) {
      const D = getData();
      const E = getEngine();
      const bank = state.bank || { creditScore: 0, activeLoan: null };
      const credit = Math.floor(bank.creditScore || 0);
      const grades = D.CREDIT_GRADES || [];
      const bankOwned = !!(state.milestones && state.milestones.ms_bank);
      const bankYield = Number(state.bankYieldPerSec != null ? state.bankYieldPerSec : (stats.bankYieldPerSec || 0)) || 0;
      const negBank = !!stats.negativeBankActive;

      // Section 1: Bank Credit / Central Bank Acquisition HQ / Era 3 Negative-Interest Bank
      let bankHtml = negBank
        ? `<div class="sec-heading bank-hq-heading"><span>💸 负息量子央行（-80% 倒贴模式）</span><span class="bank-hq-pill">免还本金 +50% 红利</span></div>`
        : (bankOwned
            ? `<div class="sec-heading bank-hq-heading"><span>🏦 中央银行财团总部（已控股）</span><span class="bank-hq-pill">0% 控股紧急周转</span></div>`
            : `<div class="sec-heading"><span>🏦 玉石商业银行</span><span class="mono" style="color:var(--cyan);">信用分 ${credit}</span></div>`);

      if (negBank) {
        const maxNeg = stats.effectiveBankLimit || 5e18;
        if (bank.activeLoan && bank.activeLoan.isNegativeInterest) {
          const ln = bank.activeLoan;
          const rem = Math.max(0, ln.remainingSec || 0);
          const dur = Math.max(1, ln.durationSec || 45);
          const pct = Math.min(100, (1 - rem / dur) * 100);
          const canEarly = rem <= 15;
          bankHtml += `
            <div class="sb-card bank-hq-card">
              <div class="sb-row">
                <div>
                  <div style="font-weight:900;color:var(--gold-hi);">💸 负息量化合约生效中</div>
                  <div style="font-size:10px;color:#a7f3d0;">已到账本金 ${fmtCash(ln.principal)}（全免不还）· 即将倒贴 <b style="color:var(--jade-hi);">+${fmtCash(ln.subsidyBonus || 0)}</b></div>
                </div>
                <span class="mono" style="font-weight:900;color:var(--jade-hi);">${fmtTime(rem)}</span>
              </div>
              <div class="px-bar">
                <div class="px-bar-fill jade" style="width:${pct.toFixed(1)}%"></div>
                <div class="px-bar-label"><span>负息红利结算进度</span><span>${Math.ceil(rem)}s</span></div>
              </div>
              <button type="button" class="px-btn ${canEarly ? "jade" : ""}" data-sb-act="repayLoan" ${canEarly ? "" : "disabled"}>
                ${canEarly ? `💰 立即领取 +${fmtCash(ln.subsidyBonus || 0)} 负息红利` : `锁定期 ${Math.ceil(rem - 15)}s 后可提前领红利（到期自动发放）`}
              </button>
            </div>
          `;
        } else {
          bankHtml += `
            <div class="sb-card bank-hq-card">
              <div class="sb-row">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="grade-badge">∞</span>
                  <div>
                    <div style="font-weight:900;color:var(--gold-hi);">负息无限授信 ${fmtCash(maxNeg)}</div>
                    <div style="font-size:10px;color:#a7f3d0;">利率 -80% · 借钱立刻到账，45s 免还本金再送 +50% 倒贴红利！</div>
                  </div>
                </div>
              </div>
              ${bankOwned ? `<div style="font-size:10px;color:#fde68a;">🏦 央行放贷秒产已享 ×25 暴涨：+${fmtCash(bankYield)}/s</div>` : ""}
              <button type="button" class="px-btn gold" data-sb-act="takeMaxNegLoan">💸 立即满额负息印钞（+${fmtCash(maxNeg)}）</button>
            </div>
          `;
        }
      } else if (!stats.bankUnlocked && !bankOwned) {
        const pct = Math.min(100, Math.round((credit / 50) * 100));
        bankHtml += `
          <div class="sb-card locked">
            <div style="font-weight:800;color:var(--gold-hi);">🔒 信用分满 50 开放借贷杠杆</div>
            <div class="px-bar">
              <div class="px-bar-fill xray" style="width:${pct}%"></div>
              <div class="px-bar-label"><span>信用积累</span><span>${credit} / 50</span></div>
            </div>
            <div style="font-size:11px;color:var(--muted);">完成【悬赏展柜】中的收藏家订单即可快速提升信用分，最高可借 ¥3亿！</div>
          </div>
        `;
      } else {
        const curGrade = (typeof E.getCreditGrade === "function" && E.getCreditGrade()) ||
          grades.slice().reverse().find((g) => credit >= g.minScore) ||
          grades[0] || { grade: "D", maxLoan: 250000, interestRate: 0.15, durationSec: 180 };
        const nextGrade = grades.find((g) => g.minScore > credit);
        const pct = nextGrade
          ? Math.min(100, Math.round(((credit - (curGrade.minScore || 0)) / Math.max(1, nextGrade.minScore - (curGrade.minScore || 0))) * 100))
          : 100;
        const effRate = bankOwned ? 0 : (curGrade.interestRate || 0.15);

        const hqBannerHtml = bankOwned
          ? `
            <div class="bank-hq-yield-row">
              <div>
                <div style="font-weight:900;color:var(--gold-hi);font-size:12px;">🏦 中央银行财团总部（已控股）</div>
                <div style="font-size:10px;color:#a7f3d0;">对外放贷被动收益 · 信用分 ${credit}</div>
              </div>
              <div style="text-align:right;">
                <div class="mono" style="font-size:14px;font-weight:900;color:var(--jade-hi);text-shadow:0 0 8px rgba(52,211,153,0.45);">+${fmtCash(bankYield)}/s</div>
                <div style="font-size:9px;color:#fde68a;">实时放贷利润</div>
              </div>
            </div>
            <div class="bank-hq-divider"></div>
          `
          : "";

        if (bank.activeLoan) {
          const ln = bank.activeLoan;
          const rem = Math.max(0, ln.remainingSec || 0);
          const dur = Math.max(1, ln.durationSec || 180);
          const remPct = Math.min(100, (rem / dur) * 100);
          const canRepay = (state.cash || 0) >= (ln.totalDue || 0);

          bankHtml += `
            <div class="sb-card ${bankOwned ? "bank-hq-card" : ""}" style="border-color:${rem < 30 ? "var(--crimson)" : "var(--gold)"};">
              ${hqBannerHtml}
              <div class="sb-row">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="grade-badge">${esc(curGrade.grade)}</span>
                  <div>
                    <div style="font-weight:900;">${bankOwned ? "0% 控股紧急周转" : "进行中贷款"}（${esc(ln.grade || curGrade.grade)}级）</div>
                    <div style="font-size:10px;color:var(--muted);">本金 ${fmtCash(ln.principal)} · 应还 <b style="color:var(--gold-hi);">${fmtCash(ln.totalDue)}</b></div>
                  </div>
                </div>
                <span class="mono" style="font-weight:900;color:${rem < 30 ? "var(--crimson-hi)" : "var(--gold-hi)"};">${fmtTime(rem)}</span>
              </div>
              <div class="px-bar">
                <div class="px-bar-fill ${rem < 30 ? "dur low" : "info"}" style="width:${remPct.toFixed(1)}%"></div>
                <div class="px-bar-label"><span>还款倒计时</span><span>${Math.ceil(rem)}s</span></div>
              </div>
              ${ln.qualifiesForCredit ? `<div style="font-size:10px;color:var(--jade);">✓ 本笔周转按期还清将奖励信用分！</div>` : ""}
              <button type="button" class="px-btn ${canRepay ? "jade" : ""}" data-sb-act="repayLoan" ${canRepay ? "" : "disabled"}>
                ${canRepay ? `立即还清 ${fmtCash(ln.totalDue)}` : `现金不足（还差 ${fmtCash((ln.totalDue || 0) - (state.cash || 0))}）`}
              </button>
            </div>
          `;
        } else {
          const inDebt = (state.cash || 0) < 0;
          const maxLoan = curGrade.maxLoan || 250000;
          const minLoan = Math.max(1000, Math.round(maxLoan * 0.1));
          const selAmt = Math.max(minLoan, Math.round(maxLoan * this.loanRatio));
          const dueAmt = Math.round(selAmt * (1 + effRate));
          const qualifies = selAmt >= maxLoan * 0.39;

          bankHtml += `
            <div class="sb-card ${bankOwned ? "bank-hq-card" : ""}">
              ${hqBannerHtml}
              <div class="sb-row">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="grade-badge">${esc(curGrade.grade)}</span>
                  <div>
                    <div style="font-weight:900;">${esc(curGrade.grade)} 级授信额度 ${fmtCash(maxLoan)}</div>
                    <div style="font-size:10px;color:${bankOwned ? "#a7f3d0" : "var(--muted)"};">利率 ${(effRate * 100).toFixed(0)}%${bankOwned ? "（控股免息）" : ""} · 限期 ${fmtTime(curGrade.durationSec)}</div>
                  </div>
                </div>
                ${bankOwned ? `<span class="bank-hq-pill">0% 控股紧急周转</span>` : ""}
              </div>
              <div class="px-bar thin">
                <div class="px-bar-fill xray" style="width:${pct}%"></div>
                <div class="px-bar-label"><span>${nextGrade ? `距 ${nextGrade.grade} 级 (${credit}/${nextGrade.minScore})` : "已达最高 S 级信用"}</span></div>
              </div>
              ${inDebt
                ? `<div class="req-reason">⚠️ 当前背负违约债务 ${fmtCash(state.cash)}，请先赚回正现金还清债务后方可再借！</div>`
                : `
                  <div style="display:flex;flex-direction:column;gap:5px;margin-top:2px;">
                    <div class="sb-row" style="font-size:11px;">
                      <span>${bankOwned ? "免息周转金额" : "借款金额"}：<b id="loan-preview-amt" class="mono" style="color:var(--gold-hi);">${fmtCash(selAmt)}</b></span>
                      <div style="display:flex;gap:4px;">
                        <button type="button" class="px-btn sm ${Math.abs(this.loanRatio - 0.4) < 0.05 ? "gold" : ""}" data-sb-act="loanPreset" data-val="0.4">40%</button>
                        <button type="button" class="px-btn sm ${Math.abs(this.loanRatio - 1.0) < 0.05 ? "gold" : ""}" data-sb-act="loanPreset" data-val="1">100%</button>
                      </div>
                    </div>
                    <input id="loan-amt-slider" class="loan-slider" type="range" min="10" max="100" step="2" value="${Math.round(this.loanRatio * 100)}" />
                    <div class="sb-row" style="font-size:10px;color:var(--muted);">
                      <span>到期应还 <b id="loan-preview-due" class="mono" style="color:${bankOwned ? "var(--jade-hi)" : "var(--crimson-hi)"};">${fmtCash(dueAmt)}</b></span>
                      <span id="loan-qual-hint" style="color:${qualifies ? "var(--jade)" : "var(--muted)"};">${qualifies ? "✓ 达40%还清涨信用" : "借≥40%可涨信用"}</span>
                    </div>
                    <button type="button" class="px-btn ${bankOwned ? "jade" : "gold"}" data-sb-act="takeLoan">${bankOwned ? "0% 控股免息调款" : "签字放款"}</button>
                  </div>
                `}
            </div>
          `;
        }
      }

      // Section 2: Permanent Milestones (STRICT SPOILER FOG: filter m.era <= state.era!)
      const era = state.era || 1;
      const visibleMs = (D.MILESTONES || []).filter((m) => (m.era || 1) <= era);
      const msHtml = `
        <div class="sec-heading" style="margin-top:4px;"><span>🏆 永久里程碑工程</span><span class="mono" style="color:var(--muted);">永久增益</span></div>
        ${visibleMs
          .map((m) => {
            const ev = evalCanBuyMilestone(m, state);
            const costs = getMsCostInfo(m);
            const cashOk = (state.cash || 0) >= costs.cash;
            const effectTxt = m.id === "ms_3" && hasSpaceGem(state) && m.revealedEffectDesc
              ? m.revealedEffectDesc
              : m.effectDesc;

            const matChipsHtml = costs.mats
              .map((mc) => {
                const need = mc.cost != null ? mc.cost : (mc.count || 0);
                const mat = matById(mc.matId);
                const have = (state.materials && state.materials[mc.matId]) || 0;
                const matOk = have >= need;
                const mCls = cosmicClassForMat(mat || mc.matId);
                return `<span class="cost-chip ${matOk ? "ok" : "no"}">${mat ? `<img src="${asset(mat.sprite)}" class="${mCls}" />` : ""} ${esc(mat ? mat.name : mc.matId)} ${fmtNum(have)}/${fmtNum(need)}</span>`;
              })
              .join("");

            const isOrnamentMs = m.id === "ms_3";
            const isBankMs = m.id === "ms_bank";
            const ornamentAwake = isOrnamentMs && hasSpaceGem(state);
            const ornamentSpr = isOrnamentMs
              ? asset(ornamentAwake ? "Art/v3/stardisk_awake" : "Art/v3/stardisk_dormant")
              : "";

            return `
              <div class="sb-card ${ev.done ? "done" : ""} ${isBankMs ? "ms-bank-card" : ""}">
                ${isOrnamentMs && ornamentSpr
                  ? `
                    <div class="ms-ornament-row">
                      <div class="ms-ornament-frame ${ornamentAwake ? "awakened" : ""}">
                        <img src="${ornamentSpr}" alt="${esc(m.name)}" />
                      </div>
                      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
                        <div class="sb-row">
                          <span style="font-weight:900;color:${ev.done ? "var(--jade-hi)" : "var(--gold-hi)"};">${esc(m.name)}</span>
                          ${ev.done ? `<span class="slot-counter" style="color:var(--jade);border-color:var(--jade-dark);">已建成</span>` : ""}
                        </div>
                        <div style="font-size:11px;color:var(--text-dim);">${esc(m.desc)}</div>
                      </div>
                    </div>
                  `
                  : `
                    <div class="sb-row">
                      <span style="font-weight:900;color:${ev.done ? "var(--jade-hi)" : "var(--gold-hi)"};">${isBankMs ? "🏦 " : ""}${esc(m.name)}</span>
                      <div style="display:flex;align-items:center;gap:4px;">
                        ${isBankMs ? `<span class="ms-bank-badge">${ev.done ? "🏦 财团控股" : "🏦 金融收购"}</span>` : ""}
                        ${ev.done ? `<span class="slot-counter" style="color:var(--jade);border-color:var(--jade-dark);">已建成</span>` : ""}
                      </div>
                    </div>
                    <div style="font-size:11px;color:var(--text-dim);">${esc(m.desc)}</div>
                  `}
                ${effectTxt ? `<div style="font-size:10px;color:${ev.done ? "var(--jade)" : "var(--gold-hi)"};">${esc(effectTxt)}</div>` : ""}
                ${!ev.done
                  ? `
                    <div class="cost-chips">
                      ${costs.cash > 0 ? `<span class="cost-chip ${cashOk ? "ok" : "no"}">💰 ${fmtCash(costs.cash)}</span>` : ""}
                      ${matChipsHtml}
                    </div>
                    ${!ev.ok && ev.reason ? `<div class="req-reason">${esc(ev.reason)}</div>` : ""}
                    <button type="button" class="px-btn ${ev.ok ? "gold" : ""}" data-sb-act="buyMilestone" data-id="${esc(m.id)}" ${ev.ok ? "" : "disabled"}>建造工程</button>
                  `
                  : ""}
              </div>
            `;
          })
          .join("")}
      `;

      // Section 3: 【造化六合星盘】 — STRICTLY ONLY RENDERED ONCE gems.gem_space IS OWNED!
      let starDiskHtml = "";
      if (hasSpaceGem(state)) {
        const gems = D.SIX_GEMS || [];
        const ownedCount = gems.filter((g) => state.gems && state.gems[g.id]).length;
        const all6Gems = ownedCount >= 6 && (gems.length === 0 || ownedCount >= gems.length);
        const ms7Done = !!(state.milestones && state.milestones.ms_7);
        const starDiskAwakeSpr = asset("Art/v3/stardisk_awake");

        const socketsHtml = gems
          .map((g, idx) => {
            const owned = !!(state.gems && state.gems[g.id]);
            const gSpr = owned && g.sprite ? asset(g.sprite) : "";
            return `
              <div class="gem-socket ${owned ? "owned" : ""}" style="--gem-color:${esc(g.color || "#c084fc")}" title="${owned ? esc(g.desc || "") : "尚未发现的太初圣玉"}">
                ${owned && gSpr
                  ? `<div class="gem-medallion-slot filled-socket"><img class="gem-medallion-img" src="${gSpr}" alt="${esc(g.name)}" /></div>`
                  : `<div class="gem-medallion-slot empty-socket"><span>?</span></div>`}
                <div class="gem-name">${owned ? esc(g.name) : `空槽 #${idx + 1}`}</div>
                <div class="gem-law">${owned ? esc(g.law) : (era >= 2 ? `T${g.stoneTier || (8 + idx)} 奇石感应` : "未知法则")}</div>
              </div>
            `;
          })
          .join("");

        let era2StatusHtml = "";
        if (era === 1) {
          era2StatusHtml = `
            <div style="font-size:11px;color:#e9d5ff;line-height:1.45;">
              地球产线将升格为<b>【地球控股总部】</b>退居后台持续产生巨额每秒分红，开启二周目宇宙赌石纪元！
            </div>
            <button type="button" class="px-btn violet" style="padding:8px;font-size:12px;" data-sb-act="ascendEra2">
              🚀 迁升宇宙空间站（开启二周目）
            </button>
          `;
        } else {
          era2StatusHtml = `
            <div class="sb-card" style="background:rgba(16, 65, 58, 0.45);border-color:var(--jade);">
              <div class="sb-row">
                <span style="font-weight:800;color:#a7f3d0;">🌍 地球控股总部（后台自动分红）</span>
                <span class="mono" style="font-weight:900;color:var(--jade-hi);">+${fmtCash(state.earthHqPerSec || 0)}/s</span>
              </div>
              <div style="font-size:10px;color:#cbd5e1;">二周目宇宙空间站 · 逐步解锁 T9~T13 宇宙奇石，集齐六颗太初圣玉！</div>
            </div>
          `;
          if (era === 2 && all6Gems && ms7Done) {
            era2StatusHtml += `
              <div class="era3-celebration-card">
                <div class="era3-cel-title">🌌 太初六合星盘 · 满槽共鸣达成！</div>
                <div class="era3-cel-sub">六大原初法则合一 · 三周目【征服多元宇宙】裂隙已撕开</div>
                <div class="era3-cel-desc">
                  宇宙空间站即将升格为后台总署持续供能！六座奇葩规则的平行宇宙公盘正向你敞开——赤红狂赌、0.2s 光阴、倒置估值、负息央行、镜像裂变与太初奇点终庭！
                </div>
                <button type="button" class="px-btn gold mv-conquer-ready" style="padding:9px;font-size:12px;width:100%;" data-sb-act="ascendEra3">
                  🌌 撕裂视界 · 开启三周目【征服多元宇宙】
                </button>
              </div>
            `;
          } else if (era === 2 && all6Gems && !ms7Done) {
            era2StatusHtml += `
              <div class="sb-card alien" style="text-align:center;font-size:11px;color:#fef08a;">
                ✨ 六颗太初圣玉已全数归位！前往上方里程碑建成【太初六合星盘·满槽共鸣】唤醒多元宇宙裂隙！
              </div>
            `;
          }
        }

        starDiskHtml = `
          <div class="stardisk-panel" style="margin-top:6px;">
            <div class="stardisk-hero">
              <div class="stardisk-halo-wrap">
                <div class="stardisk-halo-ring"></div>
                ${starDiskAwakeSpr ? `<img class="stardisk-emblem-img" src="${starDiskAwakeSpr}" alt="造化六合星盘" />` : ""}
              </div>
              <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">
                <div class="sb-row">
                  <span style="font-weight:900;font-size:13px;color:#f5d0fe;">✦ 造化六合星盘</span>
                  <span class="slot-counter" style="border-color:var(--violet);color:#f5d0fe;">${ownedCount} / ${gems.length || 6} 归位</span>
                </div>
                <div style="font-size:10px;color:#d8b4fe;line-height:1.4;">
                  ${ownedCount >= 6
                    ? "六合太初原玉全数归位，星盘核心正在与多元宇宙剧烈共鸣！"
                    : "以星盘感应深空奇矿中的太初原玉，每归位一枚即觉醒一项宇宙法则。"}
                </div>
              </div>
            </div>
            <div class="stardisk-grid">${socketsHtml}</div>
            ${era2StatusHtml}
          </div>
        `;
      }

      // Section 4: Era 3 【征服多元宇宙】控制台 — STRICTLY ONLY RENDERED IN ERA 3!
      let multiverseHtml = "";
      if (era >= 3) {
        const universes = D.MULTIVERSE_UNIVERSES || [];
        const activeUid = (state.multiverse && state.multiverse.activeUniverseId) || "univ_1";
        const conqueredCnt = stats.conqueredUniverseCount || 0;
        const finaleDone = !!(state.multiverse && state.multiverse.finaleComplete);
        const kingNameDisplay = (state.multiverse && state.multiverse.kingName) || "";

        const finaleBanner = finaleDone
          ? `
            <div class="mv-king-banner">
              <div class="mv-king-title">👑 传奇赌石之王${kingNameDisplay ? `「${esc(kingNameDisplay)}」` : ""} · 称霸多元宇宙</div>
              <div style="font-size:11px;color:#fef3c7;line-height:1.5;">
                恭喜征服全部 6 座奇葩平行宇宙并铸就【全知翡翠奇点】！你已从街边 ¥0.5 捡破烂一路逆袭买断多元宇宙！
              </div>
              <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:2px;">
                <button type="button" class="px-btn sm gold" data-sb-act="openFinaleChart">📈 史诗红线 & 尊名</button>
                <button type="button" class="px-btn sm jade" data-sb-act="exportAnalytics">📋 复制通关分析</button>
                <button type="button" class="px-btn sm cyan" data-sb-act="submitGithubIssue">📤 提交到 GitHub</button>
              </div>
            </div>
          `
          : "";

        const uCardsHtml = universes
          .map((u) => {
            const p = typeof E.getUniverseProgress === "function" ? E.getUniverseProgress(u.id) : null;
            if (!p) return "";
            const isAct = activeUid === u.id;
            const matCfg = p.matId ? matById(p.matId) : null;
            const goalLines = [];
            if (p.cutsReq > 0) goalLines.push(`切石 ${p.cutsCur}/${p.cutsReq}`);
            if (p.spReq > 0) goalLines.push(`${p.specialLabel} ${p.spCur}/${p.spReq}`);
            if (p.nwReq > 0) goalLines.push(`${u.id === "univ_6" ? "现金" : "净资产"} ${fmtCash(u.id === "univ_6" ? (state.cash || 0) : p.nwCur)}/${fmtCash(p.nwReq)}`);
            if (p.matReq > 0) goalLines.push(`${matCfg ? matCfg.name : p.matId} ${fmtNum(p.matHave)}/${fmtNum(p.matReq)}`);

            return `
              <div class="mv-u-card ${isAct ? "active" : ""} ${p.conquered ? "conquered" : ""} ${!p.unlocked ? "locked" : ""}" style="--mv-col:${esc(u.color)}">
                <div class="sb-row">
                  <span style="font-weight:900;color:${esc(u.accentColor || "#f5d0fe")};">${esc(u.badge)} · ${esc(u.name)}</span>
                  ${p.conquered
                    ? `<span class="mv-monument-tag">👑 ${esc(u.monumentName)}</span>`
                    : (isAct ? `<span class="slot-counter" style="color:${esc(u.accentColor)};border-color:${esc(u.color)};">当前所在</span>` : (!p.unlocked ? `<span class="slot-counter">未解锁</span>` : ""))}
                </div>
                <div style="font-size:10px;color:#e2e8f0;line-height:1.45;">${esc(u.ruleSummary)}</div>
                <div style="font-size:10px;color:var(--jade);line-height:1.35;">🏛️ ${esc(u.rewardDesc)}</div>
                ${p.unlocked && !p.conquered
                  ? `
                    <div class="px-bar thin">
                      <div class="px-bar-fill info" style="width:${p.overallPct}%;background:${esc(u.color)};"></div>
                      <div class="px-bar-label"><span>征服进度</span><span>${p.overallPct}%</span></div>
                    </div>
                    <div style="font-size:10px;color:#cbd5e1;font-family:var(--font-mono);">${esc(goalLines.join(" · "))}</div>
                    ${u.tip ? `<div style="font-size:10px;color:#fde68a;">💡 ${esc(u.tip)}</div>` : ""}
                  `
                  : ""}
                <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">
                  ${p.unlocked && !isAct ? `<button type="button" class="px-btn sm violet" data-sb-act="switchUniverse" data-id="${esc(u.id)}">🌀 跃迁此宇宙</button>` : ""}
                  ${isAct && u.id === "univ_3" && !p.conquered ? `<button type="button" class="px-btn sm jade" data-sb-act="applyInvertedPreset">🔄 一键适配倒置策略</button>` : ""}
                  ${p.canConquer ? `<button type="button" class="px-btn sm mv-conquer-ready" data-sb-act="conquerUniverse" data-id="${esc(u.id)}">${u.id === "univ_6" ? "👑 铸造全知翡翠奇点·通关" : `👑 征服并点亮【${esc(u.monumentName)}】`}</button>` : ""}
                </div>
              </div>
            `;
          })
          .join("");

        multiverseHtml = `
          <div class="mv-console-panel" style="margin-top:6px;">
            <div class="sb-row">
              <span style="font-weight:900;font-size:13px;color:#f5d0fe;">🌌 三周目 · 征服多元宇宙</span>
              <span class="slot-counter" style="border-color:#f472b6;color:#fbcfe8;">${conqueredCnt} / 6 已征服</span>
            </div>
            <div class="sb-card" style="background:rgba(88, 28, 135, 0.35);border-color:#a855f7;">
              <div class="sb-row">
                <span style="font-weight:800;color:#e9d5ff;">🛰️ 宇宙空间站总署（后台秒产）</span>
                <span class="mono" style="font-weight:900;color:#f5d0fe;">+${fmtCash(state.spaceStationPerSec || stats.spaceStationPerSec || 0)}/s</span>
              </div>
              <div style="font-size:10px;color:#cbd5e1;">与地球总部、中央银行三线叠加产金！每征服一座平行宇宙即永久暴涨！</div>
            </div>
            ${finaleBanner}
            ${uCardsHtml}
          </div>
        `;
      }

      return { bankHtml, msHtml, starDiskHtml, multiverseHtml };
    },

    renderTabEmpire(state, stats) {
      const p = this.renderTabEmpireParts(state, stats);
      return p.multiverseHtml + p.bankHtml + p.msHtml + p.starDiskHtml;
    },

    // ---- TAB 5: 图鉴曲线 (LIVE RED-LINE CHART + ANALYTICS EXPORT + JADE CODEX) ----
    renderTabCodex(state) {
      const D = getData();
      const era = state.era || 1;
      const visibleStones = (D.STONES || []).filter((s) => (s.era || 1) <= era);
      const codex = state.codex || {};

      let totalItems = 0;
      let foundItems = 0;

      const groupsHtml = visibleStones
        .map((s) => {
          const drops = s.drops || [];
          const cells = drops
            .map((d) => {
              totalItems++;
              const rec = codex[d.id];
              if (rec) foundItems++;
              const col = d.color || rarityColor(d.rarityRank);
              return `
                <div class="codex-item ${rec ? "" : "unknown"}">
                  <img src="${asset(d.sprite || "Art/Jades/drop_empty")}" alt="${rec ? esc(d.name) : "unknown"}" />
                  <div class="codex-meta">
                    <div class="codex-name" style="color:${rec ? esc(col) : "var(--muted)"};"><span class="codex-r-tag" style="color:${esc(col)};">R${d.rarityRank || 0}</span> ${rec ? esc(d.name) : "???"}</div>
                    <div class="codex-sub">
                      ${rec
                        ? `×${fmtNum(rec.count || 1)} · ${(rec.bestKg || 0).toFixed(1)}kg · ${fmtCash(rec.bestVal || 0)}`
                        : `R${d.rarityRank || 0} ${rarityName(d.rarityRank)} · 未收录`}
                    </div>
                  </div>
                </div>
              `;
            })
            .join("");

          return `
            <div class="codex-tier-group">
              <div class="codex-tier-title">T${s.tier} ${esc(s.name)}</div>
              <div class="codex-grid">${cells}</div>
            </div>
          `;
        })
        .join("");

      const pct = totalItems ? Math.round((foundItems / totalItems) * 100) : 0;

      return `
        <div class="chart-box">
          <div class="sb-row chart-head-row">
            <span style="font-size:12px;font-weight:900;color:#fca5a5;">📈 实时资产红线曲线</span>
            <div class="chart-head-acts">
              <button type="button" class="px-btn sm jade" data-sb-act="exportAnalytics" title="复制游玩分析数据到剪贴板，发给开发者分析数值节奏">📋 复制分析</button>
              <button type="button" class="px-btn sm cyan" data-sb-act="submitGithubIssue" title="一键打开 GitHub Issues 自动填入本次游玩路径报告">📤 提交到 GitHub</button>
              <button type="button" class="px-btn sm" data-sb-act="openChartModal">放大全屏</button>
            </div>
          </div>
          <canvas id="sidebar-chart-canvas" class="chart-canvas"></canvas>
        </div>
        <div class="sec-heading" style="margin-top:2px;">
          <span>📖 灵玉图鉴</span>
          <span class="mono" style="color:var(--gold-hi);">已收录 ${foundItems} / ${totalItems} (${pct}%)</span>
        </div>
        ${groupsHtml}
      `;
    },

    // ----------------------------------------------------------------------
    // SIDEBAR DELEGATED INTERACTIONS
    // ----------------------------------------------------------------------

    handleSidebarClick(ev) {
      const E = getEngine();
      const st = E.state;
      if (!st) return;

      const el = ev.target.closest("[data-sb-act]");
      if (!el) return;
      const act = el.getAttribute("data-sb-act");
      if (!act) return;
      const id = el.getAttribute("data-id");

      switch (act) {
        case "selectStone":
          if (typeof E.setSelectedStone === "function") E.setSelectedStone(id);
          else st.selectedStoneId = id;
          if (typeof E.save === "function") E.save();
          SoundFX.play("click");
          break;

        case "buyStone": {
          ev.stopPropagation();
          if (typeof E.setSelectedStone === "function") E.setSelectedStone(id);
          else st.selectedStoneId = id;
          const ok = typeof E.buyStoneToWindow === "function" && E.buyStoneToWindow(id);
          if (ok) SoundFX.play("click");
          break;
        }

        case "convertMatDown": {
          const times = Math.max(1, Number(el.getAttribute("data-n")) || 1);
          let converted = 0;
          if (typeof E.convertMaterialDown === "function") {
            converted = Number(E.convertMaterialDown(id, times)) || 0;
          }
          if (converted > 0) {
            const mFrom = matById(id);
            const mTo = (getData().MATERIALS || []).find((x) => mFrom && x.tier === mFrom.tier - 1);
            SoundFX.play("jade");
            this.showToast(
              `🔄 已转化 ${mFrom ? mFrom.name : id} → ${mTo ? mTo.name : "低阶材料"} +${fmtNum(converted)}`,
              false
            );
          } else {
            SoundFX.play("click");
          }
          break;
        }

        case "gotoTechBranch": {
          ev.stopPropagation();
          const techId = el.getAttribute("data-tech-id");
          if (techId) {
            this.selectedTechId = techId;
            this.techMapView = COSMIC_TREE_NODES.some((n) => n.id === techId) && hasSpaceGem(st) ? "cosmic" : "earth";
          } else {
            this.techMapView = id === "cosmic" && hasSpaceGem(st) ? "cosmic" : "earth";
          }
          this.openSysModal("tech");
          SoundFX.play("click");
          return;
        }

        case "gotoEmpireTab":
          ev.stopPropagation();
          this.openSysModal("empire");
          SoundFX.play("click");
          return;

        case "setTechBranch":
          this.activeTechBranch = id;
          this.lastSidebarKey = "";
          SoundFX.play("click");
          break;

        case "buyTech": {
          const ok = typeof E.buyTech === "function" && E.buyTech(id);
          SoundFX.play(ok ? "rare" : "click");
          if (ok && this.activeSysModal === "tech") {
            this.lastSysModalKey = "";
            this.renderSysModal(st, getStats(), true);
          }
          break;
        }

        case "deliverOrder": {
          const idx = Number(el.getAttribute("data-idx"));
          if (typeof E.deliverOrder === "function") E.deliverOrder(idx);
          break;
        }

        case "refreshOrders":
          if (typeof E.refreshOrders === "function") E.refreshOrders();
          SoundFX.play("click");
          break;

        case "toggleAutoSellShowcase": {
          const cur = !!(st.autoRules && st.autoRules.autoSellShowcase);
          this.setRuleSafe("autoSellShowcase", !cur);
          SoundFX.play("click");
          break;
        }

        case "toggleAutoSellKeepOrders": {
          const cur = !st.autoRules || st.autoRules.autoSellKeepForOrders !== false;
          this.setRuleSafe("autoSellKeepForOrders", !cur);
          SoundFX.play("click");
          break;
        }

        case "toggleAutoDeliverOrders": {
          const cur = !!(st.autoRules && st.autoRules.autoDeliverOrders);
          this.setRuleSafe("autoDeliverOrders", !cur);
          SoundFX.play("click");
          break;
        }

        case "sellAllShowcase":
          if (typeof E.sellAllUnlockedShowcase === "function") E.sellAllUnlockedShowcase();
          SoundFX.play("cash");
          break;

        case "toggleShowcaseGroup": {
          const gkey = el.getAttribute("data-gkey");
          if (this.expandedShowcaseGroupsTab.has(gkey)) this.expandedShowcaseGroupsTab.delete(gkey);
          else this.expandedShowcaseGroupsTab.add(gkey);
          this.lastSidebarKey = "";
          SoundFX.play("click");
          break;
        }

        case "lockShowcaseGroup": {
          const gkey = el.getAttribute("data-gkey");
          this.lockShowcaseGroupSafe(gkey);
          SoundFX.play("click");
          break;
        }

        case "sellShowcaseGroup": {
          const gkey = el.getAttribute("data-gkey");
          const earned = this.sellShowcaseGroupSafe(gkey);
          if (earned > 0) SoundFX.play("cash");
          break;
        }

        case "lockShowcase": {
          const it = (st.showcase || []).find((x) => String(x.uid) === id);
          if (it && typeof E.toggleLockShowcase === "function") E.toggleLockShowcase(it.uid);
          SoundFX.play("click");
          break;
        }

        case "sellShowcase": {
          const it = (st.showcase || []).find((x) => String(x.uid) === id);
          if (it && typeof E.sellShowcaseItem === "function") E.sellShowcaseItem(it.uid);
          SoundFX.play("cash");
          break;
        }

        case "exportAnalytics":
          this.copyAnalyticsReport();
          return;

        case "submitGithubIssue":
          this.submitGithubIssueReport();
          return;

        case "loanPreset":
          this.loanRatio = Math.max(0.1, Math.min(1, Number(el.getAttribute("data-val")) || 0.4));
          this.lastSidebarKey = "";
          SoundFX.play("click");
          break;

        case "takeLoan": {
          const grade = typeof E.getCreditGrade === "function" && E.getCreditGrade();
          const maxLoan = (grade && grade.maxLoan) || 250000;
          const amt = Math.max(1000, Math.round(maxLoan * this.loanRatio));
          if (typeof E.takeLoan === "function") E.takeLoan(amt);
          SoundFX.play("cash");
          break;
        }

        case "repayLoan":
          if (typeof E.repayLoan === "function") E.repayLoan();
          SoundFX.play("jade");
          break;

        case "buyMilestone":
          if (typeof E.buyMilestone === "function") E.buyMilestone(id);
          break;

        case "ascendEra2":
          if (typeof E.ascendToEra2 === "function") E.ascendToEra2();
          SoundFX.play("rare");
          FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.45);
          this.lastSidebarKey = "";
          break;

        case "ascendEra3":
          if (typeof E.ascendToEra3 === "function" && E.ascendToEra3()) {
            SoundFX.play("rare");
            FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.45);
            this.lastSidebarKey = "";
          }
          break;

        case "switchUniverse":
          if (typeof E.switchUniverse === "function" && E.switchUniverse(id)) {
            this.lastSidebarKey = "";
          }
          break;

        case "conquerUniverse":
          if (typeof E.conquerUniverse === "function" && E.conquerUniverse(id)) {
            SoundFX.play("rare");
            FX.spawnRainbowNova(FX.w * 0.5, FX.h * 0.42);
            this.lastSidebarKey = "";
          }
          break;

        case "applyInvertedPreset":
          if (typeof E.applyInvertedAutoPreset === "function") {
            E.applyInvertedAutoPreset();
            SoundFX.play("jade");
            this.showToast("🔄 已切换倒置策略：R1~R3 送切精雕，R4~R5 半明止损！", false);
            this.lastSidebarKey = "";
          }
          break;

        case "takeMaxNegLoan":
          if (typeof E.takeMaxNegativeLoan === "function" && E.takeMaxNegativeLoan()) {
            SoundFX.play("cash");
            this.showToast("💸 负息量子印钞已放款！45秒后免还本金再送 +50% 红利！", false);
            this.lastSidebarKey = "";
          }
          break;

        case "openChartModal":
          this.openChartModal(true, false);
          return;

        case "openFinaleChart":
          this.openChartModal(true, true);
          return;
      }

      if (this.activeSysModal) {
        this.lastSysModalKey = "";
        this.renderSysModal(st, getStats(), true);
      }
      this.requestRender();
    },

    handleSidebarInput(ev) {
      const target = ev.target;
      if (!target || target.id !== "loan-amt-slider") return;
      this.isDraggingLoanSlider = true;
      this.loanRatio = Math.max(0.1, Math.min(1, Number(target.value) / 100));

      const E = getEngine();
      const grade = typeof E.getCreditGrade === "function" && E.getCreditGrade();
      const bankOwned = !!(E.state && E.state.milestones && E.state.milestones.ms_bank);
      const maxLoan = (grade && grade.maxLoan) || 250000;
      const rate = bankOwned ? 0 : ((grade && grade.interestRate) || 0.15);
      const amt = Math.max(1000, Math.round(maxLoan * this.loanRatio));
      const due = Math.round(amt * (1 + rate));
      const qualifies = amt >= maxLoan * 0.39;

      const amtEl = document.getElementById("loan-preview-amt");
      const dueEl = document.getElementById("loan-preview-due");
      const qualEl = document.getElementById("loan-qual-hint");
      if (amtEl) amtEl.textContent = fmtCash(amt);
      if (dueEl) dueEl.textContent = fmtCash(due);
      if (qualEl) {
        qualEl.textContent = qualifies ? "✓ 达40%还清涨信用" : "借≥40%可涨信用";
        qualEl.style.color = qualifies ? "var(--jade)" : "var(--muted)";
      }
    },
  };

  window.V3_UI = UI;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => UI.boot());
  } else {
    UI.boot();
  }
})();
