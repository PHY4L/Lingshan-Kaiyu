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
    return `${it.tier || 1}|${it.dropId || it.name || ""}|${it.polishTier || 1}|${it.isCrit ? 1 : 0}`;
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

      // Continuous tier-specific cutting sparks for active cutters
      const cutterTier = Math.min(5, 1 + ((state && state.techLevels && state.techLevels.tech_cutter_tier) || 0));
      const cutterAutoCut = cutterTier >= 2;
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
          if (sl && sl.stoneId && sl.hpCur > 0 && sl.durability > 0 && !sl.repairing) {
            const holding = !!sl.holdingBoost || UI.heldCutterSlots.has(i);
            if (!cutterAutoCut && !holding) continue;
            const vp = cutViewportEls[i];
            if (vp) {
              const pos = this.centerOf(vp);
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
      if (this.winSparkAccum >= 0.11 && Array.isArray(winViewportEls)) {
        this.winSparkAccum = 0;
        const wSlots = (state && state.windowSlots) || [];
        const canXray = hasSpaceGem(state);
        for (let i = 0; i < wSlots.length; i++) {
          const sl = wSlots[i];
          if (sl && sl.working) {
            const slotXray = canXray && (sl.mode === "xray" || UI.windowMode === "xray");
            const vp = winViewportEls[i];
            if (vp) {
              const pos = this.centerOf(vp);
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

    pulseConveyor(which) {
      const el = which === 1 ? this.refs.conveyor12 : this.refs.conveyor23;
      if (!el) return;
      el.classList.add("surge");
      if (which === 1) {
        if (this._convTimer1) clearTimeout(this._convTimer1);
        this._convTimer1 = setTimeout(() => el.classList.remove("surge"), 950);
      } else {
        if (this._convTimer2) clearTimeout(this._convTimer2);
        this._convTimer2 = setTimeout(() => el.classList.remove("surge"), 950);
      }
    },

    flashRawTray() {
      const drawer = this.refs.rawTrayDrawer;
      if (!drawer) return;
      drawer.classList.add("tray-flash");
      if (this._trayFlashTimer) clearTimeout(this._trayFlashTimer);
      this._trayFlashTimer = setTimeout(() => drawer.classList.remove("tray-flash"), 420);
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
                  <img src="${getProductSprite(it.polishTier, it.sprite)}" alt="finished" />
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
      } catch (_) {
        this.rawDrawerCollapsed = false;
        this.scDrawerCollapsed = false;
      }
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

          <!-- TOP HUD BAR -->
          <header id="top-hud">
            <div class="hud-left">
              <div class="brand-pill">
                <span id="brand-title-trigger" class="brand-title">灵玉开山 v3.5</span>
                <span id="hud-era-badge" class="era-badge">第一幕 · 街边解石摊</span>
              </div>
              <div id="hud-cash-pill" class="cash-pill">
                <img src="${cashIcon}" alt="cash" />
                <span id="hud-cash-val" class="cash-val">¥0</span>
                <span class="debt-tag">背债中</span>
              </div>
              <div id="hud-earth-hq" class="hud-badge earth-hq hidden">
                🌍 地球总部 <span id="hud-earth-hq-val" class="mono">+¥0/s</span>
              </div>
              <div id="hud-space-hq" class="hud-badge space-hq hidden" title="三周目宇宙空间站总署：后台持续产金">
                🌌 宇宙总署 <span id="hud-space-hq-val" class="mono">+¥0/s</span>
              </div>
              <div id="hud-bank-yield" class="hud-badge bank-yield hidden" title="已控股中央银行：对外放贷持续产生被动利息分红，点击前往银行财团总部">
                🏦 银行放贷 <span id="hud-bank-yield-val" class="mono">+¥0/s</span>
              </div>
            </div>
            <div class="hud-right">
              <div id="hud-loan-badge" class="hud-badge loan-badge hidden" title="点击前往银行还款"></div>
              <div id="hud-redeye-badge" class="hud-badge redeye-idle" title="${RED_EYE_TOOLTIP}">🔥 红眼 0/3</div>
              <button id="btn-mute" class="hud-icon-btn" title="音效开关">🔊 音效</button>
              <button id="btn-boss-key" class="hud-boss-btn" title="一键伪装为协同周报表格（自动静音并冻结银行还款倒计时；支持 Esc / F2 秒切）"><span class="kbd">Esc</span> 老板键</button>
              <div id="hud-king-welcome" class="hud-king-welcome hidden" title="点击打开通关曲线并修改您的传奇赌石之王尊名">👑 恭迎 <span id="hud-king-name" class="king-name-hl">王者</span> 王者归来</div>
            </div>
          </header>

          <!-- ERA 3 ACTIVE PARALLEL UNIVERSE BANNER (STRICTLY HIDDEN IN ERA 1 & 2) -->
          <div id="mv-universe-bar" aria-live="polite"></div>

          <!-- 3 HORIZONTAL PIPELINE STATIONS -->
          <main id="pipeline-wrap">
            <div id="pipeline-grid">
              <!-- STATION 1: WINDOWING / X-RAY -->
              <section id="station-1" class="station-col station-1">
                <div class="station-header">
                  <div class="station-title-row">
                    <div class="station-title">
                      <span class="st-num">1</span>
                      <span id="st1-xray-badge" class="machine-badge xray-badge-icon" title="量子X光透视扫描仪"><img src="${xrayIcon}" alt="X-Ray Scanner" /></span>
                      <span id="st1-title">开窗台</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;">
                      <div id="st1-mode-switch" class="mode-switch" style="display:none;">
                        <button type="button" data-wmode="window" class="active">擦窗</button>
                        <button type="button" data-wmode="xray">X光透视</button>
                      </div>
                      <span id="st1-count" class="slot-counter">0/1</span>
                    </div>
                  </div>
                  <div class="station-sub-row">
                    <span id="st1-step-chip" class="station-meta-chip">单窗 <b>+10%</b></span>
                    <div style="display:flex;gap:4px;align-items:center;">
                      <button id="btn-auto-buy" type="button" class="chip-toggle hidden" title="开窗台有空位且现金充足时自动购入选定原石">自动进货: 关</button>
                      <button id="btn-smart-filter" type="button" class="chip-toggle hidden" title="展开配置自动开窗、送切、快抛/精雕与自动售卖分流规则">智能分选 ▾</button>
                    </div>
                  </div>
                  <div id="smart-filter-drawer" class="smart-filter-drawer">
                    <div id="sf-smart-section" style="display:flex;flex-direction:column;gap:5px;">
                      <div class="sf-section-title">
                        <span>⚙️ 智能擦窗与送切</span>
                        <button id="sf-enable-btn" type="button" class="sf-opt" title="总开关：自动执行擦窗、半明止损与送切（手动🔒锁单不受影响）">关</button>
                      </div>
                      <div class="sf-row" title="擦窗模式下，自动擦开几扇窗后再决定卖半明料或送切（第5窗起伤肉减重）">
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
                      <div class="sf-row" title="开窗后【半明报价 ÷ 原石进价】达到该比例才自动送切，低于则直接卖半明料止损">
                        <div class="sf-label-wrap">
                          <span class="sf-lbl">送切半明比</span>
                          <span class="sf-help">半明报价/进价 ≥ 此阈值才送切，否则止损</span>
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
                        <button id="sf-autopolish-btn" type="button" class="sf-opt" title="独立开关：开启后自动按品阶动态分配【快抛 / 精雕】送入任意空闲加工槽（无需槽位预先匹配模式）">已关闭</button>
                      </div>
                      <div class="sf-help" style="color:#94a3b8;padding:0 1px;">
                        开启后自动按品阶动态分配【快抛 / 精雕】送入任意空闲加工槽（无需槽位预先匹配模式）
                      </div>
                      <div class="sf-row" title="切出达到该品阶（且低于精雕阈值）的毛料，自动以【快抛】模式送入任意空闲加工槽">
                        <div class="sf-label-wrap">
                          <span class="sf-lbl">快抛品阶</span>
                          <span class="sf-help">达到此品阶自动【快抛】走量</span>
                        </div>
                        <div class="sf-btn-group" id="sf-fast-rank">
                          <button type="button" class="sf-opt" data-sf-fast="0">关</button>
                          <button type="button" class="sf-opt" data-sf-fast="1">R1+</button>
                          <button type="button" class="sf-opt" data-sf-fast="2">R2+</button>
                          <button type="button" class="sf-opt" data-sf-fast="3">R3+</button>
                          <button type="button" class="sf-opt" data-sf-fast="4">R4+</button>
                        </div>
                      </div>
                      <div class="sf-row" title="切出达到该品阶的高价值毛料，优先自动以【精雕】模式送入任意空闲加工槽赚取高倍率">
                        <div class="sf-label-wrap">
                          <span class="sf-lbl">精雕品阶</span>
                          <span class="sf-help">达到此品阶优先【精雕】冲高价</span>
                        </div>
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
                      <div class="sf-row" title="切出低于指定品阶的毛料直接变现，省去手动清托盘">
                        <div class="sf-label-wrap">
                          <span class="sf-lbl">自动卖毛料</span>
                          <span class="sf-help">低于阈值的低阶毛料切出后直接卖掉</span>
                        </div>
                        <div class="sf-btn-group" id="sf-sell-raw">
                          <button type="button" class="sf-opt" data-sf-sellraw="1" title="不自动卖任何毛料">不卖</button>
                          <button type="button" class="sf-opt" data-sf-sellraw="2" title="自动卖掉 R1 废料">R1</button>
                          <button type="button" class="sf-opt" data-sf-sellraw="3" title="自动卖掉 R1~R2">≤R2</button>
                          <button type="button" class="sf-opt" data-sf-sellraw="4" title="自动卖掉 R1~R3">≤R3</button>
                          <button type="button" class="sf-opt" data-sf-sellraw="5" title="自动卖掉 R1~R4">≤R4</button>
                        </div>
                      </div>
                      <div id="sf-showcase-autosell-wrap" style="display:none;flex-direction:column;gap:4px;">
                        <div class="sf-row" title="开启后，展柜中所有未锁定成品将自动出售变现">
                          <div class="sf-label-wrap">
                            <span class="sf-lbl">自动售成品</span>
                            <span class="sf-help">自动清仓未锁定展柜成品</span>
                          </div>
                          <button id="sf-autosell-btn" type="button" class="sf-opt">关</button>
                        </div>
                        <div class="sf-row" title="开启后，满足当前悬赏订单条件的成品不会被自动售出">
                          <div class="sf-label-wrap">
                            <span class="sf-lbl">保留悬赏所需</span>
                            <span class="sf-help">自动保护符合悬赏要求的成品</span>
                          </div>
                          <button id="sf-keepord-btn" type="button" class="sf-opt">开</button>
                        </div>
                        <div id="sf-autoorder-row" class="sf-row" style="display:none;" title="银行A级科技解锁：展柜成品优先自动交付悬赏订单，其余再交由自动售卖">
                          <div class="sf-label-wrap">
                            <span class="sf-lbl">自动先交悬赏</span>
                            <span class="sf-help">优先自动交单赚溢价、信用与材料</span>
                          </div>
                          <button id="sf-autoorder-btn" type="button" class="sf-opt">开</button>
                        </div>
                      </div>
                    </div>

                    <div id="sf-xray-section" style="display:none;flex-direction:column;gap:4px;">
                      <div class="sf-section-title xray-sec">
                        <span>📡 X光逐档分流表</span>
                        <button id="sf-xray-btn" type="button" class="sf-opt" style="display:none;" title="开启后自动扫描并按下方品阶表分流">自动巡检:关</button>
                      </div>
                      <div class="sf-xray-table" id="sf-xray-table">
                        ${[1, 2, 3, 4, 5]
                          .map(
                            (r) => `
                            <div class="sf-xray-row">
                              <span class="sf-xray-rank" style="color:${rarityColor(r)};">R${r} ${rarityName(r)}</span>
                              <div class="sf-btn-group">
                                <button type="button" class="sf-opt" data-xray-rank="${r}" data-xray-act="sell" title="透视出 R${r} 后自动卖半明料">卖半明</button>
                                <button type="button" class="sf-opt" data-xray-rank="${r}" data-xray-act="cut" title="透视出 R${r} 后自动送入线切">送切</button>
                                <button type="button" class="sf-opt" data-xray-rank="${r}" data-xray-act="manual" title="透视出 R${r} 后留在台面等手动决策">手操</button>
                              </div>
                            </div>`
                          )
                          .join("")}
                      </div>
                      <div class="sf-gem-note">✨ 圣玉信号永远强制报警拦截，留给玩家亲手开箱！</div>
                    </div>
                  </div>
                </div>
                <div id="st1-slots" class="station-slots"></div>
              </section>

              <div id="conveyor-1-2" class="conveyor-rail" aria-hidden="true">${conveyorInner}</div>

              <!-- STATION 2: WIRE CUTTER + RAW TRAY -->
              <section id="station-2" class="station-col station-2">
                <div class="station-header">
                  <div class="station-title-row">
                    <div class="station-title">
                      <span class="st-num">2</span>
                      <span id="st2-machine-badge" class="machine-badge cutter-badge tier-1" title="当前线切机设备"><img id="st2-machine-img" src="${cutter1Icon}" alt="cutter" /></span>
                      <span id="st2-machine">手工手锯</span>
                    </div>
                    <span id="st2-count" class="slot-counter">0/1</span>
                  </div>
                  <div class="station-sub-row">
                    <span id="st2-dps-chip" class="station-meta-chip">切力 <b>2.0/s</b></span>
                    <span id="st2-auto-chip" class="station-meta-chip">按住石块/按钮加速</span>
                  </div>
                </div>
                <div id="st2-slots" class="station-slots"></div>
                <div id="raw-tray-drawer" class="station-drawer ${this.rawDrawerCollapsed ? "collapsed" : ""}">
                  <div class="drawer-header">
                    <span id="raw-tray-title" class="drawer-title collapsible" title="点击收起或展开毛料托盘（自动流转时收起可避免列表闪烁）">毛料暂存托盘 <span id="raw-tray-count" class="mono">0/12</span></span>
                    <div style="display:flex;align-items:center;gap:4px;">
                      <button id="btn-raw-autosell" type="button" class="chip-toggle hidden" title="点击切换自动卖低阶毛料阈值（由自动出货科技提供）">自动卖:关</button>
                      <button id="btn-sell-all-raw" type="button" class="px-btn sm gold">一键全卖毛料</button>
                      <button id="btn-toggle-raw-drawer" type="button" class="drawer-collapse-btn" title="收起或展开毛料列表">${this.rawDrawerCollapsed ? "展开▾" : "收起▴"}</button>
                    </div>
                  </div>
                  <div id="raw-tray-list" class="drawer-list"></div>
                </div>
              </section>

              <div id="conveyor-2-3" class="conveyor-rail" aria-hidden="true">${conveyorInner}</div>

              <!-- STATION 3: POLISH STATION + QUICK SHOWCASE -->
              <section id="station-3" class="station-col station-3">
                <div class="station-header">
                  <div class="station-title-row">
                    <div class="station-title">
                      <span class="st-num">3</span>
                      <span id="st3-title">加工抛光台</span>
                    </div>
                    <span id="st3-count" class="slot-counter">未解锁</span>
                  </div>
                  <div id="st3-sub-row" class="station-sub-row" style="display:none;">
                    <span id="st3-craft-chip" class="station-meta-chip">粗磨 ×1.18</span>
                    <div id="st3-mode-switch" class="mode-switch" title="一键批量切换所有加工槽位模式（也可在每个槽位独立切换）">
                      <button type="button" data-pmode="fast">全槽快抛</button>
                      <button type="button" data-pmode="master" class="active jade-active">全槽精雕</button>
                    </div>
                  </div>
                </div>

                <!-- Locked Blueprint View (tech_polish_tier === 0) -->
                <div id="st3-locked-view" class="polish-locked-card">
                  <div class="polish-locked-icon">🛠️</div>
                  <div class="polish-locked-title">待装修工位 · 加工抛光台</div>
                  <div class="polish-locked-desc">
                    突破瓶颈①解锁加工台（毛料精雕增值多件出货），同时开放收藏家高倍悬赏订单！
                  </div>
                  <button id="btn-goto-polish-tech" type="button" class="px-btn gold">前往科技解锁 ➔</button>
                </div>

                <!-- Unlocked Active Polish Slots + Quick Showcase -->
                <div id="st3-slots" class="station-slots" style="display:none;"></div>
                <div id="st3-showcase-drawer" class="station-drawer ${this.scDrawerCollapsed ? "collapsed" : ""}" style="display:none;">
                  <div class="drawer-header">
                    <span id="showcase-quick-title" class="drawer-title collapsible" title="点击收起或展开成品展柜（开启自动交单/售卖时收起可避免列表闪烁）">成品展柜 <span id="showcase-quick-count" class="mono">0/12</span></span>
                    <div style="display:flex;align-items:center;gap:4px;">
                      <button id="btn-sell-all-showcase" type="button" class="px-btn sm jade">一键卖未锁</button>
                      <button id="btn-toggle-sc-drawer" type="button" class="drawer-collapse-btn" title="收起或展开成品列表">${this.scDrawerCollapsed ? "展开▾" : "收起▴"}</button>
                    </div>
                  </div>
                  <div id="st3-autosell-bar" class="showcase-auto-bar" style="display:none;">
                    <button id="btn-sc-autoorder" type="button" class="chip-toggle on" style="display:none;" title="优先将展柜成品自动交付给收藏家悬赏，非悬赏品再自动售卖">自动交悬赏: 开</button>
                    <button id="btn-sc-autosell" type="button" class="chip-toggle" title="开启后自动售出未锁定的成品">自动售成品: 关</button>
                    <button id="btn-sc-keepord" type="button" class="chip-toggle on" title="开启后自动跳过满足当前悬赏订单条件的成品">保留悬赏所需: 开</button>
                  </div>
                  <div id="showcase-quick-list" class="drawer-list"></div>
                </div>
              </section>
            </div>
          </main>

          <!-- BOTTOM ACTION STRIP -->
          <footer id="bottom-bar">
            <div class="bottom-left">
              <button id="btn-junkyard" type="button" class="junkyard-btn">
                <img src="${junkIcon}" alt="junkyard" />
                <span class="junk-txt">
                  <span class="junk-title">垃圾场打工</span>
                  <span id="junk-wage-txt" class="junk-sub">+¥0.5 / 次</span>
                </span>
              </button>
              <button id="btn-open-chart" type="button" class="chart-open-btn">📈 红线曲线</button>
            </div>

            <div id="feed-box" class="feed-box">
              <div class="feed-line">欢迎来到《灵玉开山》v3.5 —— 选原石 ➔ 开窗博弈 ➔ 线切暴富！（按 Esc 秒切老板键）</div>
              <div class="feed-line older">提示：破产或背债时可随时点击左侧垃圾场打工翻盘。</div>
            </div>

            <div id="dev-wrap" class="dev-wrap ${this.devModeUnlocked ? "" : "dev-hidden"}">
              <button id="btn-dev-toggle" type="button" class="dev-pill-btn">
                ⚙️ 开发测速 <span id="dev-speed-lbl" class="mono">1×</span>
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
          </footer>
        </div>

        <!-- RIGHT DOCKED SIDEBAR (380px, 5 TABS) -->
        <aside id="sidebar">
          <nav class="side-tabs" id="side-tabs">
            <button type="button" class="side-tab-btn active" data-tab="stones">进货</button>
            <button type="button" class="side-tab-btn" data-tab="tech">科技<span id="badge-tech" class="tab-badge"></span></button>
            <button type="button" class="side-tab-btn" data-tab="market">悬赏展柜<span id="badge-market" class="tab-badge"></span></button>
            <button type="button" class="side-tab-btn" data-tab="empire">银行帝国<span id="badge-empire" class="tab-badge"></span></button>
            <button type="button" class="side-tab-btn" data-tab="codex">图鉴曲线</button>
          </nav>
          <div id="sidebar-body"></div>
        </aside>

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
        toast: $("ui-toast"),
        eraBadge: $("hud-era-badge"),
        cashPill: $("hud-cash-pill"),
        cashVal: $("hud-cash-val"),
        earthHq: $("hud-earth-hq"),
        earthHqVal: $("hud-earth-hq-val"),
        spaceHq: $("hud-space-hq"),
        spaceHqVal: $("hud-space-hq-val"),
        bankYield: $("hud-bank-yield"),
        bankYieldVal: $("hud-bank-yield-val"),
        loanBadge: $("hud-loan-badge"),
        redeyeBadge: $("hud-redeye-badge"),
        btnMute: $("btn-mute"),
        btnBossKey: $("btn-boss-key"),
        hudKingWelcome: $("hud-king-welcome"),
        hudKingName: $("hud-king-name"),
        mvUniverseBar: $("mv-universe-bar"),

        conveyor12: $("conveyor-1-2"),
        conveyor23: $("conveyor-2-3"),

        station1: $("station-1"),
        st1XrayBadge: $("st1-xray-badge"),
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
        st1Slots: $("st1-slots"),

        st2MachineBadge: $("st2-machine-badge"),
        st2MachineImg: $("st2-machine-img"),
        st2Machine: $("st2-machine"),
        st2Count: $("st2-count"),
        st2DpsChip: $("st2-dps-chip"),
        st2AutoChip: $("st2-auto-chip"),
        st2Slots: $("st2-slots"),
        rawTrayDrawer: $("raw-tray-drawer"),
        rawTrayTitle: $("raw-tray-title"),
        rawTrayCount: $("raw-tray-count"),
        btnRawAutoSell: $("btn-raw-autosell"),
        btnSellAllRaw: $("btn-sell-all-raw"),
        btnToggleRawDrawer: $("btn-toggle-raw-drawer"),
        rawTrayList: $("raw-tray-list"),

        st3Count: $("st3-count"),
        st3SubRow: $("st3-sub-row"),
        st3CraftChip: $("st3-craft-chip"),
        st3ModeSwitch: $("st3-mode-switch"),
        st3LockedView: $("st3-locked-view"),
        st3Slots: $("st3-slots"),
        st3ShowcaseDrawer: $("st3-showcase-drawer"),
        showcaseQuickTitle: $("showcase-quick-title"),
        st3AutoSellBar: $("st3-autosell-bar"),
        btnScAutoOrder: $("btn-sc-autoorder"),
        btnScAutoSell: $("btn-sc-autosell"),
        btnScKeepOrd: $("btn-sc-keepord"),
        showcaseQuickCount: $("showcase-quick-count"),
        btnSellAllShowcase: $("btn-sell-all-showcase"),
        btnToggleScDrawer: $("btn-toggle-sc-drawer"),
        showcaseQuickList: $("showcase-quick-list"),

        btnJunkyard: $("btn-junkyard"),
        junkWageTxt: $("junk-wage-txt"),
        feedBox: $("feed-box"),
        devWrap: $("dev-wrap"),
        btnDevToggle: $("btn-dev-toggle"),
        devSpeedLbl: $("dev-speed-lbl"),
        devPopover: $("dev-popover"),

        sideTabs: $("side-tabs"),
        sidebarBody: $("sidebar-body"),
        badgeTech: $("badge-tech"),
        badgeMarket: $("badge-market"),
        badgeEmpire: $("badge-empire"),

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

        winSlotNodes: [],
        winViewports: [],
        cutSlotNodes: [],
        cutViewports: [],
        polSlotNodes: [],
      };

      this.buildPersistentStationSlots();
      this.syncDevWrapVisibility();
      FX.attach(this.refs.fxCanvas, this.refs.mainStage);
      this.updateMuteBtn();
    },

    // Create persistent slot DOM elements ONCE so buttons & holds NEVER flicker or drop!
    buildPersistentStationSlots() {
      const E = getEngine();
      const pedestalSrc = asset("Art/v3/station_pedestal");

      // ---- 3 Persistent Station 1 Slots ----
      for (let i = 0; i < 3; i++) {
        const card = document.createElement("div");
        card.className = "slot-card";
        card.innerHTML = `
          <div class="st1-locked-face" style="display:none;width:100%;display:flex;justify-content:space-between;align-items:center;">
            <span>🔒 工位 #${i + 1} 未扩建</span>
            <span class="mono">需科技【扩建开窗台】</span>
          </div>
          <div class="st1-empty-face" style="display:none;width:100%;">
            <div class="empty-hint-title">+ 点击进货至开窗台 #${i + 1}</div>
            <div class="empty-hint-sub"></div>
          </div>
          <div class="st1-occ-face" style="display:none;flex-direction:column;gap:5px;">
            <button type="button" class="gem-intercept-btn" style="display:none;">✨ 捕获疑似太初圣玉！亲手切开！</button>
            <div class="slot-top">
              <div class="stone-viewport">
                <img class="pedestal-img" src="${pedestalSrc}" alt="" aria-hidden="true" />
                <div class="pedestal-shadow"></div>
                <img class="stone-img" alt="stone" />
                <div class="crust-grid">
                  ${Array.from({ length: 10 }, (_, c) => `<div class="crust-cell" data-cell="${c}"></div>`).join("")}
                </div>
                <div class="xray-overlay">
                  <div class="xray-singularity-aura"></div>
                  <div class="xray-scanline"></div>
                  <div class="xray-badge"></div>
                </div>
                <button type="button" class="slot-lock-btn" title="锁定防止自动规则处理">🔓</button>
              </div>
              <div class="slot-info">
                <div class="slot-name-row">
                  <span class="slot-name"></span>
                  <span class="slot-cost"></span>
                </div>
                <div class="px-bar">
                  <div class="px-bar-fill info"></div>
                  <div class="px-bar-label">
                    <span class="bar-left-lbl">探明度</span>
                    <span class="bar-right-lbl">0%</span>
                  </div>
                </div>
                <div class="px-bar thin work-bar" style="display:none;">
                  <div class="px-bar-fill work"></div>
                  <div class="px-bar-label"><span>处理中...</span><span class="work-pct">0%</span></div>
                </div>
                <div class="clue-row"></div>
                <div class="est-row">
                  <span class="est-range">估价 --</span>
                  <span class="dmg-warn">⚠️伤肉</span>
                </div>
              </div>
            </div>
            <div class="slot-actions">
              <button type="button" class="px-btn gold btn-rub">擦窗 +10%</button>
              <button type="button" class="px-btn btn-semi">卖半明料</button>
              <button type="button" class="px-btn jade btn-send-cut">送入线切 ➔</button>
            </div>
          </div>
        `;
        this.refs.st1Slots.appendChild(card);

        const node = {
          card,
          lockedFace: card.querySelector(".st1-locked-face"),
          emptyFace: card.querySelector(".st1-empty-face"),
          emptySub: card.querySelector(".empty-hint-sub"),
          occFace: card.querySelector(".st1-occ-face"),
          gemBtn: card.querySelector(".gem-intercept-btn"),
          viewport: card.querySelector(".stone-viewport"),
          stoneImg: card.querySelector(".stone-img"),
          crustGrid: card.querySelector(".crust-grid"),
          crustCells: Array.from(card.querySelectorAll(".crust-cell")),
          xrayOverlay: card.querySelector(".xray-overlay"),
          xrayBadge: card.querySelector(".xray-badge"),
          lockBtn: card.querySelector(".slot-lock-btn"),
          nameEl: card.querySelector(".slot-name"),
          costEl: card.querySelector(".slot-cost"),
          infoFill: card.querySelector(".px-bar-fill.info"),
          barLeftLbl: card.querySelector(".bar-left-lbl"),
          barRightLbl: card.querySelector(".bar-right-lbl"),
          workBar: card.querySelector(".work-bar"),
          workFill: card.querySelector(".px-bar-fill.work"),
          workPct: card.querySelector(".work-pct"),
          clueRow: card.querySelector(".clue-row"),
          estRange: card.querySelector(".est-range"),
          dmgWarn: card.querySelector(".dmg-warn"),
          btnRub: card.querySelector(".btn-rub"),
          btnSemi: card.querySelector(".btn-semi"),
          btnCut: card.querySelector(".btn-send-cut"),
          lastClueSig: "",
        };

        card.addEventListener("click", (ev) => {
          if (card.classList.contains("empty") && card.classList.contains("buyable")) {
            const st = E.state;
            if (!st) return;
            const ok = typeof E.buyStoneToWindow === "function" && E.buyStoneToWindow(st.selectedStoneId);
            if (ok) {
              SoundFX.play("click");
              this.requestRender();
            }
          }
        });

        node.lockBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof E.toggleLockWindowSlot === "function") E.toggleLockWindowSlot(i);
          SoundFX.play("click");
          this.requestRender();
        });

        node.btnRub.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof E.startWindowOpen === "function") E.startWindowOpen(i);
          SoundFX.play("window");
          const p = FX.centerOf(node.viewport);
          FX.spawnSparks(p.x, p.y, 6, false);
          this.requestRender();
        });

        node.btnSemi.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const sl = E.state && E.state.windowSlots && E.state.windowSlots[i];
          const offer = sl ? sl.semiOffer || 0 : 0;
          if (typeof E.sellSemiOpen === "function") E.sellSemiOpen(i);
          SoundFX.play("cash");
          const p = FX.centerOf(node.viewport);
          FX.spawnFloat(p.x, p.y - 8, "+" + fmtCash(offer), "#34d399", false);
          this.requestRender();
        });

        node.btnCut.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof E.sendWindowToCutter === "function") E.sendWindowToCutter(i);
          this.pulseConveyor(1);
          SoundFX.play("click");
          this.requestRender();
        });

        node.gemBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof E.sendWindowToCutter === "function") E.sendWindowToCutter(i);
          this.pulseConveyor(1);
          SoundFX.play("rare");
          const p = FX.centerOf(node.viewport);
          FX.spawnRainbowNova(p.x, p.y);
          this.requestRender();
        });

        this.refs.winSlotNodes.push(node);
        this.refs.winViewports.push(node.viewport);
      }

      // ---- 3 Persistent Station 2 Cutter Slots ----
      for (let i = 0; i < 3; i++) {
        const card = document.createElement("div");
        card.className = "slot-card";
        card.innerHTML = `
          <div class="st2-locked-face" style="display:none;width:100%;justify-content:space-between;align-items:center;">
            <span>🔒 切台 #${i + 1} 未扩建</span>
            <span class="mono">需科技【扩建线切机】</span>
          </div>
          <div class="st2-empty-face" style="display:none;width:100%;">
            <div class="empty-hint-title" style="color:var(--muted);">线切机 #${i + 1} 空闲</div>
            <div class="empty-hint-sub st2-empty-sub">从开窗台点击【送入线切】开始切割</div>
            <button type="button" class="px-btn crimson btn-empty-repair" style="display:none;margin-top:6px;">🔧 锯丝耗尽 · 免费手修</button>
          </div>
          <div class="st2-occ-face" style="display:none;flex-direction:column;gap:5px;">
            <div class="slot-top">
              <div class="stone-viewport cut-viewport" title="按住此处也可加速切割">
                <img class="pedestal-img" src="${pedestalSrc}" alt="" aria-hidden="true" />
                <div class="pedestal-shadow"></div>
                <img class="stone-img" alt="cutting stone" />
                <div class="stone-crack-overlay" data-dmg="0"></div>
                <div class="cut-fx-layer">
                  <div class="cut-beam beam-steel"></div>
                  <div class="cut-beam beam-diamond"></div>
                  <div class="cut-beam beam-multi">
                    <span class="mw-wire"></span>
                    <span class="mw-wire"></span>
                    <span class="mw-wire"></span>
                  </div>
                  <div class="cut-beam beam-plasma"></div>
                  <div class="cut-beam beam-plasma-core"></div>
                </div>
              </div>
              <div class="slot-info">
                <div class="slot-name-row">
                  <span class="slot-name"></span>
                  <span class="slot-cost cut-state-tag"></span>
                </div>
                <div class="px-bar">
                  <div class="px-bar-fill hp"></div>
                  <div class="px-bar-label">
                    <span>剩余硬度</span>
                    <span class="hp-txt">0 / 0</span>
                  </div>
                </div>
                <div class="px-bar thin">
                  <div class="px-bar-fill dur"></div>
                  <div class="px-bar-label">
                    <span>锯丝/水冷</span>
                    <span class="dur-txt">100%</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="cut-action-row">
              <button type="button" class="px-btn gold btn-hold-boost">⚡ 按住加速切</button>
              <button type="button" class="px-btn crimson btn-repair-glow" style="display:none;">🔧 免费手修锯丝</button>
            </div>
          </div>
        `;
        this.refs.st2Slots.appendChild(card);

        const node = {
          card,
          lockedFace: card.querySelector(".st2-locked-face"),
          emptyFace: card.querySelector(".st2-empty-face"),
          emptySub: card.querySelector(".st2-empty-sub"),
          btnEmptyRepair: card.querySelector(".btn-empty-repair"),
          occFace: card.querySelector(".st2-occ-face"),
          viewport: card.querySelector(".cut-viewport"),
          stoneImg: card.querySelector(".stone-img"),
          crackOverlay: card.querySelector(".stone-crack-overlay"),
          nameEl: card.querySelector(".slot-name"),
          stateTag: card.querySelector(".cut-state-tag"),
          hpFill: card.querySelector(".px-bar-fill.hp"),
          hpTxt: card.querySelector(".hp-txt"),
          durFill: card.querySelector(".px-bar-fill.dur"),
          durTxt: card.querySelector(".dur-txt"),
          btnHold: card.querySelector(".btn-hold-boost"),
          btnRepair: card.querySelector(".btn-repair-glow"),
          lastDmgKey: "",
        };

        const bindHold = (el) => {
          const startHold = (ev) => {
            ev.preventDefault();
            if (el.setPointerCapture && ev.pointerId != null) {
              try { el.setPointerCapture(ev.pointerId); } catch (_) {}
            }
            this.heldCutterSlots.add(i);
            if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(i, true);
            SoundFX.play("cut");
            const p = FX.centerOf(node.viewport);
            FX.spawnSparks(p.x, p.y, 7, true);
            node.card.classList.add("is-holding");
            if (!node.card.classList.contains("jammed")) node.card.classList.add("cutting");
            node.btnHold.classList.add("holding");
          };
          const stopHold = () => {
            if (!this.heldCutterSlots.has(i)) return;
            this.heldCutterSlots.delete(i);
            if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(i, false);
            node.card.classList.remove("is-holding");
            node.btnHold.classList.remove("holding");
            this.requestRender();
          };
          el.addEventListener("pointerdown", startHold);
          el.addEventListener("pointerup", stopHold);
          el.addEventListener("pointercancel", stopHold);
          el.addEventListener("lostpointercapture", stopHold);
        };

        bindHold(node.btnHold);
        bindHold(node.viewport);

        node.btnRepair.addEventListener("click", () => {
          if (typeof E.manualRepairCutter === "function") E.manualRepairCutter(i);
          SoundFX.play("repair");
          this.requestRender();
        });

        node.btnEmptyRepair.addEventListener("click", () => {
          if (typeof E.manualRepairCutter === "function") E.manualRepairCutter(i);
          SoundFX.play("repair");
          this.requestRender();
        });

        this.refs.cutSlotNodes.push(node);
        this.refs.cutViewports.push(node.viewport);
      }

      // ---- 3 Persistent Station 3 Polish Slots ----
      for (let i = 0; i < 3; i++) {
        const card = document.createElement("div");
        card.className = "slot-card";
        card.innerHTML = `
          <div class="st3-locked-face" style="display:none;width:100%;justify-content:space-between;align-items:center;">
            <span>🔒 抛光台 #${i + 1} 未扩建</span>
            <span class="mono">需科技【扩建加工台】</span>
          </div>
          <div class="st3-slot-bar" style="display:none;">
            <span class="st3-slot-label">加工槽 #${i + 1}</span>
            <div class="mode-switch mini st3-slot-mode-switch">
              <button type="button" data-slot-pmode="fast" title="快抛：工时短、适合走量（单料出1~2件）">快抛</button>
              <button type="button" data-slot-pmode="master" class="active jade-active" title="精雕：更高倍率与暴击、大料多出（单料出1~4件）">精雕</button>
            </div>
          </div>
          <div class="st3-empty-face" style="display:none;width:100%;">
            <div class="empty-hint-title" style="color:var(--muted);">加工槽 #${i + 1} 空闲</div>
            <div class="empty-hint-sub">从毛料托盘点击【快抛】或【精雕】开始雕琢增值</div>
          </div>
          <div class="st3-occ-face" style="display:none;flex-direction:column;gap:5px;">
            <div class="slot-top">
              <div class="stone-viewport polish-viewport">
                <img class="pedestal-img" src="${pedestalSrc}" alt="" aria-hidden="true" />
                <div class="pedestal-shadow"></div>
                <div class="polish-aura"></div>
                <img class="jade-raw-img" alt="polishing jade" />
                <img class="craft-preview-img" alt="craft preview" />
                <span class="rarity-pip"></span>
                <div class="polish-shimmer"></div>
              </div>
              <div class="slot-info">
                <div class="slot-name-row">
                  <span class="slot-name"></span>
                  <span class="slot-cost pol-mode-tag"></span>
                </div>
                <div class="px-bar">
                  <div class="px-bar-fill polish"></div>
                  <div class="px-bar-label">
                    <span class="pol-tier-lbl">雕琢中</span>
                    <span class="pol-pct-lbl">0%</span>
                  </div>
                </div>
                <div class="est-row" style="font-size:10px;color:var(--jade);">
                  <span class="pol-est-val"></span>
                  <span class="pol-rem-sec"></span>
                </div>
              </div>
            </div>
          </div>
        `;
        this.refs.st3Slots.appendChild(card);

        const slotModeSwitch = card.querySelector(".st3-slot-mode-switch");
        slotModeSwitch.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-slot-pmode]");
          if (!btn) return;
          ev.stopPropagation();
          const mode = btn.getAttribute("data-slot-pmode");
          this.setPolishSlotModeSafe(i, mode);
          SoundFX.play("click");
          this.requestRender();
        });

        this.refs.polSlotNodes.push({
          card,
          lockedFace: card.querySelector(".st3-locked-face"),
          slotBar: card.querySelector(".st3-slot-bar"),
          slotModeSwitch,
          emptyFace: card.querySelector(".st3-empty-face"),
          occFace: card.querySelector(".st3-occ-face"),
          viewport: card.querySelector(".polish-viewport"),
          jadeRawImg: card.querySelector(".jade-raw-img"),
          craftPreviewImg: card.querySelector(".craft-preview-img"),
          rarityPip: card.querySelector(".rarity-pip"),
          nameEl: card.querySelector(".slot-name"),
          modeTag: card.querySelector(".pol-mode-tag"),
          polFill: card.querySelector(".px-bar-fill.polish"),
          tierLbl: card.querySelector(".pol-tier-lbl"),
          pctLbl: card.querySelector(".pol-pct-lbl"),
          estVal: card.querySelector(".pol-est-val"),
          remSec: card.querySelector(".pol-rem-sec"),
          lastSpriteKey: "",
          lastCraftKey: "",
        });
      }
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

      // Global release helper so holding a cutter can NEVER get stuck after a stone finishes or pointer leaves!
      this.releaseAllCutterHolds = () => {
        if (!this.heldCutterSlots.size) return;
        for (const idx of Array.from(this.heldCutterSlots)) {
          this.heldCutterSlots.delete(idx);
          if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(idx, false);
          const n = R.cutSlotNodes[idx];
          if (n) {
            n.card.classList.remove("is-holding");
            n.btnHold.classList.remove("holding");
          }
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
      if (R.bankYield) {
        R.bankYield.addEventListener("click", () => {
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

      // Collapsible Raw Tray & Quick Showcase drawer toggles
      const toggleRawDrawer = () => {
        this.rawDrawerCollapsed = !this.rawDrawerCollapsed;
        try { localStorage.setItem("lyks_v3_raw_collapsed", this.rawDrawerCollapsed ? "1" : "0"); } catch (_) {}
        if (R.rawTrayDrawer) R.rawTrayDrawer.classList.toggle("collapsed", this.rawDrawerCollapsed);
        if (R.btnToggleRawDrawer) R.btnToggleRawDrawer.textContent = this.rawDrawerCollapsed ? "展开▾" : "收起▴";
        if (!this.rawDrawerCollapsed) this.lastRawTrayKey = "";
        SoundFX.play("click");
        this.requestRender();
      };
      if (R.btnToggleRawDrawer) R.btnToggleRawDrawer.addEventListener("click", toggleRawDrawer);
      if (R.rawTrayTitle) R.rawTrayTitle.addEventListener("click", toggleRawDrawer);

      const toggleScDrawer = () => {
        this.scDrawerCollapsed = !this.scDrawerCollapsed;
        try { localStorage.setItem("lyks_v3_sc_collapsed", this.scDrawerCollapsed ? "1" : "0"); } catch (_) {}
        if (R.st3ShowcaseDrawer) R.st3ShowcaseDrawer.classList.toggle("collapsed", this.scDrawerCollapsed);
        if (R.btnToggleScDrawer) R.btnToggleScDrawer.textContent = this.scDrawerCollapsed ? "展开▾" : "收起▴";
        if (!this.scDrawerCollapsed) this.lastShowcaseQuickKey = "";
        SoundFX.play("click");
        this.requestRender();
      };
      if (R.btnToggleScDrawer) R.btnToggleScDrawer.addEventListener("click", toggleScDrawer);
      if (R.showcaseQuickTitle) R.showcaseQuickTitle.addEventListener("click", toggleScDrawer);

      // Station 2: Raw Tray delegation + Early Auto-Sell quick toggle
      R.btnRawAutoSell.addEventListener("click", () => {
        const st = E.state;
        if (!st || !st.autoRules) return;
        const cur = st.autoRules.autoSellRawBelowRank != null
          ? Number(st.autoRules.autoSellRawBelowRank)
          : (st.autoRules.autoSellBelowRank != null ? Number(st.autoRules.autoSellBelowRank) : 1);
        const cycle = [1, 2, 3, 4];
        const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        this.setRuleSafe("autoSellRawBelowRank", next);
        if ("autoSellBelowRank" in st.autoRules) {
          this.setRuleSafe("autoSellBelowRank", next);
        }
        SoundFX.play("click");
        this.requestRender();
      });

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
        this.requestRender();
      });

      R.rawTrayList.addEventListener("click", (ev) => {
        const btn = ev.target.closest("button[data-raw-act]");
        if (!btn) return;
        const act = btn.getAttribute("data-raw-act");
        const uid = btn.getAttribute("data-uid");
        if (act === "sell") {
          const it = (E.state.rawTray || []).find((x) => String(x.uid) === uid);
          const val = it ? (typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(it) : (it.baseValue || 0)) : 0;
          if (typeof E.sellRawTrayItem === "function") E.sellRawTrayItem(it ? it.uid : uid);
          SoundFX.play("cash");
          if (it) {
            const p = FX.centerOf(btn);
            FX.spawnFloat(p.x, p.y - 8, "+" + fmtCash(val), "#34d399", false);
          }
        } else if (act === "polishFast" || act === "polishMaster" || act === "polish") {
          const it = (E.state.rawTray || []).find((x) => String(x.uid) === uid);
          const targetUid = it ? it.uid : uid;
          if (typeof E.sendRawToPolish === "function") {
            if (act === "polishFast") E.sendRawToPolish(targetUid, "fast");
            else if (act === "polishMaster") E.sendRawToPolish(targetUid, "master");
            else E.sendRawToPolish(targetUid);
          }
          this.pulseConveyor(2);
          SoundFX.play("click");
        }
        this.requestRender();
      });

      // Station 3: Locked jump + All-Slots Polish shortcut + Showcase Auto-Sell + Grouped Showcase delegation
      document.getElementById("btn-goto-polish-tech").addEventListener("click", () => {
        this.activeTechBranch = "processing";
        this.switchTab("tech");
        SoundFX.play("click");
      });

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

      R.btnScAutoSell.addEventListener("click", () => {
        const st = E.state;
        if (!st) return;
        const cur = !!(st.autoRules && st.autoRules.autoSellShowcase);
        this.setRuleSafe("autoSellShowcase", !cur);
        SoundFX.play("click");
        this.requestRender();
      });

      R.btnScKeepOrd.addEventListener("click", () => {
        const st = E.state;
        if (!st) return;
        const cur = !st.autoRules || st.autoRules.autoSellKeepForOrders !== false;
        this.setRuleSafe("autoSellKeepForOrders", !cur);
        SoundFX.play("click");
        this.requestRender();
      });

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
        this.requestRender();
      });

      R.showcaseQuickList.addEventListener("click", (ev) => {
        const grpBtn = ev.target.closest("button[data-sc-grp-act]");
        if (grpBtn) {
          const act = grpBtn.getAttribute("data-sc-grp-act");
          const gkey = grpBtn.getAttribute("data-gkey");
          if (act === "toggle") {
            if (this.expandedShowcaseGroupsQuick.has(gkey)) this.expandedShowcaseGroupsQuick.delete(gkey);
            else this.expandedShowcaseGroupsQuick.add(gkey);
            this.lastShowcaseQuickKey = "";
            SoundFX.play("click");
          } else if (act === "lock") {
            this.lockShowcaseGroupSafe(gkey);
            SoundFX.play("click");
          } else if (act === "sell") {
            const earned = this.sellShowcaseGroupSafe(gkey);
            if (earned > 0) {
              SoundFX.play("cash");
              const p = FX.centerOf(grpBtn);
              FX.spawnFloat(p.x, p.y - 8, "+" + fmtCash(earned), "#34d399", false);
            }
          }
          this.requestRender();
          return;
        }

        const btn = ev.target.closest("button[data-sc-act]");
        if (!btn) return;
        const act = btn.getAttribute("data-sc-act");
        const uid = btn.getAttribute("data-uid");
        const it = (E.state.showcase || []).find((x) => String(x.uid) === uid);
        if (!it) return;
        if (act === "sell") {
          const val = typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
          if (typeof E.sellShowcaseItem === "function") E.sellShowcaseItem(it.uid);
          SoundFX.play("cash");
          const p = FX.centerOf(btn);
          FX.spawnFloat(p.x, p.y - 8, "+" + fmtCash(val), "#34d399", false);
        } else if (act === "lock") {
          if (typeof E.toggleLockShowcase === "function") E.toggleLockShowcase(it.uid);
          SoundFX.play("click");
        }
        this.requestRender();
      });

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

      // Bottom bar: Chart Modal open/close & Analytics Export / GitHub Issue Submit
      document.getElementById("btn-open-chart").addEventListener("click", () => this.openChartModal(true));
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
          this.expandedShowcaseGroupsQuick.clear();
          this.expandedShowcaseGroupsTab.clear();
          this.lastSidebarKey = "";
          this.lastRawTrayKey = "";
          this.lastShowcaseQuickKey = "";
        } else if (btn.dataset.devAct === "redeye") {
          if (typeof E.devTriggerRedEye === "function") E.devTriggerRedEye();
          else this.triggerRedEyeVisual("开发测试：红眼狂怒模式！");
        } else if (btn.dataset.devAct === "funds") {
          if (typeof E.devGrantTestFunds === "function") E.devGrantTestFunds();
          SoundFX.play("cash");
        } else if (btn.dataset.devAct === "reset") {
          if (window.confirm("确定清空存档并重新开始《灵玉开山》v3.5？")) {
            if (typeof E.resetSave === "function") E.resetSave();
            this.windowMode = "window";
            this.activeTechBranch = "windowing";
            this.expandedShowcaseGroupsQuick.clear();
            this.expandedShowcaseGroupsTab.clear();
            this.lastSidebarKey = "";
            this.lastRawTrayKey = "";
            this.lastShowcaseQuickKey = "";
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
        if (this.isDraggingLoanSlider) {
          this.isDraggingLoanSlider = false;
          this.requestRender();
        }
      });

      // Right Sidebar Delegated Click & Input Handler
      R.sidebarBody.addEventListener("click", (ev) => this.handleSidebarClick(ev));
      R.sidebarBody.addEventListener("input", (ev) => this.handleSidebarInput(ev));

      // Keyboard shortcuts (Esc / F2 instantly toggle Boss Key everywhere!)
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" || ev.key === "F2") {
          ev.preventDefault();
          this.toggleBossMode();
          return;
        }
        if (this.bossActive) return;
        if (ev.key === "1" || ev.key === "2" || ev.key === "3") {
          if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA")) return;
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
        setDis(r.repair, !cs || !!cs.repairing || durPct >= 100);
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

      E.on("windowDone", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        const node = this.refs.winSlotNodes[idx];
        if (node) {
          const p = FX.centerOf(node.viewport);
          const color = (payload && payload.clue && payload.clue.color) || "#fbbf24";
          FX.spawnBurst(p.x, p.y, color, 10);
          if (payload && payload.clue && payload.clue.label) {
            FX.spawnFloat(p.x, p.y - 12, payload.clue.label, color, false);
          }
        }
        SoundFX.play("window");
        this.requestRender();
      });

      E.on("stoneCut", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        if (this.heldCutterSlots.has(idx)) {
          this.heldCutterSlots.delete(idx);
          if (typeof E.setCutterHoldBoost === "function") E.setCutterHoldBoost(idx, false);
          const cn = this.refs.cutSlotNodes[idx];
          if (cn) {
            cn.card.classList.remove("is-holding");
            cn.btnHold.classList.remove("holding");
          }
        }
        if (!payload || payload.isGem) return;
        const node = this.refs.cutSlotNodes[idx];
        const p = node ? FX.centerOf(node.viewport) : { x: FX.w * 0.5, y: FX.h * 0.4 };
        const items = Array.isArray(payload.items) ? payload.items : [];
        const first = items[0] || payload.item || null;
        const rank = first ? (first.rarityRank || 0) : (payload.rarityRank || 0);
        const name = first ? first.name : (payload.name || "空无一物");
        const val = payload.totalVal != null ? payload.totalVal : (first ? first.baseValue || 0 : 0);
        const color = (first && first.color) || payload.color || rarityColor(rank);

        FX.spawnBurst(p.x, p.y, color, rank >= 4 ? 32 : (rank >= 2 ? 18 : 10));
        if (!payload.isEmpty && (items.length > 0 || val > 0)) {
          const trayTarget = FX.centerOf(this.refs.rawTrayList || this.refs.rawTrayDrawer);
          FX.spawnJadeOrb(p.x, p.y, trayTarget.x, trayTarget.y, color, Math.min(4, Math.max(1, items.length)));
          this.pulseConveyor(2);
        }
        const multiTag = items.length > 1 ? `×${items.length} ` : "";
        const burstTag = (payload.crimsonBurstMult || 1) >= 2 ? `🎲×${payload.crimsonBurstMult} ` : "";
        const txt = val > 0 ? `${burstTag}${multiTag}${name} ${fmtCash(val)}` : name;
        FX.spawnFloat(p.x, p.y - 14, txt, (payload.crimsonBurstMult || 1) >= 6 ? "#fde047" : color, rank >= 3 || items.length > 1 || (payload.crimsonBurstMult || 1) >= 3);
        SoundFX.play(rank >= 4 || (payload.crimsonBurstMult || 1) >= 6 ? "rare" : (rank >= 2 ? "jade" : "cut"));
        this.requestRender();
      });

      E.on("polishDone", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        const node = this.refs.polSlotNodes[idx];
        const p = node ? FX.centerOf(node.viewport) : { x: FX.w * 0.8, y: FX.h * 0.4 };
        const items = Array.isArray(payload && payload.items) && payload.items.length
          ? payload.items
          : ((payload && payload.item) ? [payload.item] : (payload ? [payload] : []));
        const isCrit = !!(payload && payload.isCrit) || items.some((x) => x && x.isCrit);
        const totalVal = items.reduce((s, x) => s + (Number(x && x.value) || 0), 0);
        const multiTag = items.length > 1 ? `×${items.length} ` : "";
        FX.spawnBurst(p.x, p.y, isCrit ? "#fde047" : "#34d399", isCrit ? 28 : 14);
        FX.spawnFloat(
          p.x,
          p.y - 14,
          (isCrit ? "✨完美雕工 " : "成品 ") + multiTag + fmtCash(totalVal),
          isCrit ? "#fde047" : "#34d399",
          isCrit || items.length > 1
        );
        SoundFX.play(isCrit ? "rare" : "polish");
        this.requestRender();
      });

      E.on("gemIntercept", (payload) => {
        const idx = payload && payload.slotIdx != null ? payload.slotIdx : 0;
        const node = this.refs.winSlotNodes[idx];
        const p = node ? FX.centerOf(node.viewport) : { x: FX.w * 0.2, y: FX.h * 0.4 };
        FX.spawnRainbowNova(p.x, p.y);
        FX.spawnFloat(p.x, p.y - 18, "✨ 捕获疑似太初圣玉！", "#fde047", true);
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

      // Station 1 working progress bars (X-Ray drives main bar cleanly without duplicate overlapping bar!)
      const wSlots = state.windowSlots || [];
      for (let i = 0; i < 3; i++) {
        const sl = wSlots[i];
        const node = R.winSlotNodes[i];
        if (!sl || !node) continue;
        if (sl.working) {
          const pct = Math.max(0, Math.min(100, Math.round((sl.progress || 0) * 100)));
          if (sl.mode === "xray") {
            node.workBar.style.display = "none";
            node.infoFill.style.width = pct + "%";
            node.barRightLbl.textContent = `扫描中 ${pct}%`;
          } else {
            node.workBar.style.display = "block";
            node.workFill.style.width = pct + "%";
            node.workPct.textContent = pct + "%";
          }
        } else {
          node.workBar.style.display = "none";
        }
      }

      // Station 2 HP, durability, damage stage sprite _dmg0..4
      const cSlots = state.cutSlots || [];
      for (let i = 0; i < 3; i++) {
        const sl = cSlots[i];
        const node = R.cutSlotNodes[i];
        if (!sl || !node || !sl.stoneId) continue;
        const hpMax = Math.max(1, sl.hpMax || 1);
        const hpCur = Math.max(0, sl.hpCur || 0);
        const hpPct = (hpCur / hpMax) * 100;
        node.hpFill.style.width = hpPct.toFixed(1) + "%";
        node.hpTxt.textContent = `${fmtNum(hpCur)} / ${fmtNum(hpMax)}`;

        const durMax = Math.max(1, sl.maxDurability || 100);
        const durCur = Math.max(0, sl.durability || 0);
        const durPct = (durCur / durMax) * 100;
        node.durFill.style.width = durPct.toFixed(1) + "%";
        node.durFill.classList.toggle("low", durPct <= 25);
        node.durTxt.textContent = sl.repairing
          ? `维修 ${Math.round((sl.repairProg || 0) * 100)}%`
          : `${Math.round(durPct)}%`;

        // Update stone sprite (customSprite for T9..T13 + CSS crack overlay, or _dmg0..4 for T1..T8)
        const dmgStage = Math.min(4, Math.max(0, Math.floor((1 - hpCur / hpMax) * 5)));
        const stone = stoneById(sl.stoneId);
        const isCustom = hasCustomStoneSprite(stone);
        const key = isCustom
          ? `custom:${stone.customSprite}`
          : `${(stone && stone.spritePrefix) || "Art/Stones/stone_t1"}_dmg${dmgStage}`;
        if (node.lastDmgKey !== key) {
          node.lastDmgKey = key;
          node.stoneImg.src = stoneSprite(stone, dmgStage);
        }
        if (node.crackOverlay) {
          if (isCustom) {
            node.crackOverlay.setAttribute("data-dmg", String(dmgStage));
            node.crackOverlay.style.setProperty("--crack-glow", (stone && stone.debrisColor) || "#e9d5ff");
          } else {
            node.crackOverlay.setAttribute("data-dmg", "0");
          }
        }
      }

      // Station 3 polish progress bars + smooth raw-to-craft icon morph
      const pSlots = state.polishSlots || [];
      for (let i = 0; i < 3; i++) {
        const sl = pSlots[i];
        const node = R.polSlotNodes[i];
        if (!sl || !node) continue;
        const prog = Math.max(0, Math.min(1, sl.progress || 0));
        const pct = prog * 100;
        node.polFill.style.width = pct.toFixed(1) + "%";
        node.pctLbl.textContent = Math.round(pct) + "%";
        const rem = Math.max(0, (1 - prog) * (sl.durationSec || 0));
        node.remSec.textContent = rem.toFixed(1) + "s";
        if (node.jadeRawImg && node.craftPreviewImg) {
          const craftAlpha = Math.max(0, Math.min(1, (prog - 0.06) / 0.52));
          const rawAlpha = Math.max(0.05, 1 - craftAlpha * 0.95);
          node.jadeRawImg.style.opacity = rawAlpha.toFixed(2);
          node.craftPreviewImg.style.opacity = craftAlpha.toFixed(2);
        }
      }

      // Live Red-Eye countdown in HUD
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
      this.refs.btnMute.textContent = m ? "🔇 静音" : "🔊 音效";
      this.refs.btnMute.classList.toggle("muted", m);
    },

    switchTab(tabId) {
      this.activeTab = tabId;
      this.lastSidebarKey = "";
      const btns = this.refs.sideTabs.querySelectorAll(".side-tab-btn");
      btns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === tabId));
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

      // Detect automatic or manual downstream transitions to pulse conveyor rails
      const cutOccSig = (state.cutSlots || []).map((s) => (s && s.stoneId ? `${s.stoneId}:${s.hpMax}` : "")).join("|");
      if (this.prevCutOccSig && cutOccSig !== this.prevCutOccSig) {
        const prevCnt = this.prevCutOccSig.split("|").filter(Boolean).length;
        const curCnt = cutOccSig.split("|").filter(Boolean).length;
        if (curCnt >= prevCnt && curCnt > 0) this.pulseConveyor(1);
      }
      this.prevCutOccSig = cutOccSig;

      const polOccSig = (state.polishSlots || []).map((s) => (s && s.rawItem ? String(s.rawItem.uid || s.rawItem.name) : "")).join("|");
      if (this.prevPolOccSig && polOccSig !== this.prevPolOccSig) {
        const prevCnt = this.prevPolOccSig.split("|").filter(Boolean).length;
        const curCnt = polOccSig.split("|").filter(Boolean).length;
        if (curCnt >= prevCnt && curCnt > 0) this.pulseConveyor(2);
      }
      this.prevPolOccSig = polOccSig;

      if (this.refs.conveyor12) {
        const st1Active = (state.windowSlots || []).some((s) => !!s) || (state.cutSlots || []).some((s) => s && s.stoneId);
        this.refs.conveyor12.classList.toggle("active-flow", st1Active);
      }
      if (this.refs.conveyor23) {
        const st2Active = (state.rawTray || []).length > 0 || (state.polishSlots || []).some((s) => !!s);
        this.refs.conveyor23.classList.toggle("active-flow", st2Active);
      }

      this.renderTopHud(state, stats);
      this.renderMultiverseBar(state, stats);
      this.renderStation1(state, stats);
      this.renderStation2(state, stats);
      this.renderStation3(state, stats);
      this.renderBottomBar(state);
      this.renderTabBadges(state, stats);

      if (force || (!this.isPointerInSidebar && !this.isDraggingLoanSlider)) {
        this.renderSidebar(state, stats, force);
      }

      if (this.chartModalOpen) {
        drawRedLineChart(this.refs.modalChartCanvas, state, stats, true);
      }
    },

    // ----------------------------------------------------------------------
    // TOP HUD
    // ----------------------------------------------------------------------

    renderTopHud(state, stats) {
      const R = this.refs;
      R.eraBadge.textContent = getEraActLabel(state, stats);

      const cash = state.cash || 0;
      R.cashVal.textContent = fmtCash(cash);
      R.cashPill.classList.toggle("in-debt", cash < 0);

      // STRICT SPOILER FOG: Earth HQ passive ¥/s ONLY shown in Era 2+!
      const isEra2 = (state.era || 1) >= 2;
      const isEra3 = (state.era || 1) >= 3;
      R.earthHq.classList.toggle("hidden", !isEra2);
      if (isEra2) {
        R.earthHqVal.textContent = `+${fmtCash(state.earthHqPerSec || 0)}/s`;
      }

      // STRICT SPOILER FOG: Space Station passive ¥/s ONLY shown in Era 3!
      if (R.spaceHq) {
        R.spaceHq.classList.toggle("hidden", !isEra3);
        if (isEra3 && R.spaceHqVal) {
          R.spaceHqVal.textContent = `+${fmtCash(state.spaceStationPerSec || stats.spaceStationPerSec || 0)}/s`;
        }
      }

      // Central Bank Acquisition passive lending yield badge (hidden unless stats.bankOwned)
      const bankOwned = !!stats.bankOwned;
      const bankYield = Number(stats.bankYieldPerSec != null ? stats.bankYieldPerSec : (state.bankYieldPerSec || 0)) || 0;
      if (R.bankYield) {
        R.bankYield.classList.toggle("hidden", !bankOwned);
        if (bankOwned && R.bankYieldVal) {
          R.bankYieldVal.textContent = `+${fmtCash(bankYield)}/s`;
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

      // Update each of the 3 persistent window slots
      const selStone = stoneById(state.selectedStoneId);
      const selPrice = selStone && typeof E.getStoneDiscountedPrice === "function"
        ? E.getStoneDiscountedPrice(selStone.id)
        : (selStone ? selStone.price : 0);
      const cutMax = stats.activeCutSlots || 1;
      const cutFull = (state.cutSlots || []).slice(0, cutMax).filter((s) => s && s.stoneId).length >= cutMax;

      for (let i = 0; i < 3; i++) {
        const node = R.winSlotNodes[i];
        const unlocked = i < maxSlots;
        const sl = wSlots[i];

        node.card.classList.toggle("locked-slot", !unlocked);
        node.card.classList.toggle("empty", unlocked && !sl);
        node.card.classList.toggle("buyable", unlocked && !sl && !!selStone && (state.cash || 0) >= selPrice);
        node.card.classList.toggle("gem-intercept", !!(sl && sl.gemIntercepted));

        if (!unlocked) {
          node.lockedFace.style.display = "flex";
          node.emptyFace.style.display = "none";
          node.occFace.style.display = "none";
          node.card.classList.remove("working-window", "xray-slot");
          continue;
        }
        node.lockedFace.style.display = "none";

        if (!sl) {
          node.emptyFace.style.display = "block";
          node.occFace.style.display = "none";
          node.card.classList.remove("working-window", "xray-slot");
          if (selStone) {
            const canAfford = (state.cash || 0) >= selPrice;
            node.emptySub.innerHTML = canAfford
              ? `T${selStone.tier} ${esc(selStone.name)} · <b style="color:var(--jade)">${fmtCash(selPrice)}</b>`
              : `T${selStone.tier} ${esc(selStone.name)} · <span style="color:var(--crimson-hi)">需 ${fmtCash(selPrice)}（现金不足）</span>`;
          } else {
            node.emptySub.textContent = "在右侧【进货】选择原石";
          }
          continue;
        }

        node.emptyFace.style.display = "none";
        node.occFace.style.display = "flex";

        const stone = stoneById(sl.stoneId);
        const slotXray = canXray && sl.mode === "xray";
        const isHighCosmicRub = !slotXray && (sl.tier || (stone && stone.tier) || 1) >= 9;
        const spriteSrc = stoneSprite(stone, 0);
        if (node.stoneImg.getAttribute("data-src") !== spriteSrc) {
          node.stoneImg.setAttribute("data-src", spriteSrc);
          node.stoneImg.src = spriteSrc;
        }
        node.stoneImg.className = stoneImgClass(stone);
        if (stone && stone.debrisColor && hasCustomStoneSprite(stone)) {
          node.stoneImg.style.setProperty("--stone-aura", stone.debrisColor);
        } else {
          node.stoneImg.style.removeProperty("--stone-aura");
        }
        node.card.classList.toggle("working-window", !slotXray && !!sl.working);
        node.card.classList.toggle("xray-slot", !!slotXray);

        // Gem intercept rainbow banner button!
        node.gemBtn.style.display = sl.gemIntercepted ? "block" : "none";

        // Lock button
        node.lockBtn.classList.toggle("locked", !!sl.lockedManual);
        node.lockBtn.textContent = sl.lockedManual ? "🔒" : "🔓";
        node.lockBtn.title = sl.lockedManual ? "已锁单（不受自动分选影响）" : "点击锁单";

        // 10-cell stone crust overlay vs X-Ray overlay
        const infoPct = Math.max(0, Math.min(100, Math.round(sl.infoPct || 0)));
        if (slotXray) {
          node.crustGrid.style.display = "none";
          node.xrayOverlay.classList.add("active");
          node.xrayOverlay.classList.toggle("scanning", !!sl.working);
          node.xrayOverlay.classList.toggle("singularity", !!(sl.gemIntercepted || sl.xrayResult === "gem_alert"));
          if (sl.xrayDone) {
            node.xrayBadge.className = "xray-badge show";
            if (sl.xrayResult === "gem_alert" || sl.gemIntercepted) {
              node.xrayBadge.classList.add("res-gem");
              node.xrayBadge.textContent = "🌈 太初异常!";
            } else if (sl.xrayResult === "junk") {
              node.xrayBadge.classList.add("res-junk");
              node.xrayBadge.textContent = "废渣空壳";
            } else {
              node.xrayBadge.classList.add("res-jade");
              node.xrayBadge.textContent = "💎 内部有玉";
            }
          } else {
            node.xrayBadge.className = "xray-badge";
          }
        } else {
          node.crustGrid.style.display = "grid";
          node.xrayOverlay.classList.remove("active", "scanning");
          const clearedCount = Math.min(10, Math.floor(infoPct / 10));
          const latestClueColor = (sl.clues && sl.clues.length)
            ? sl.clues[sl.clues.length - 1].color
            : "rgba(52, 211, 153, 0.45)";
          for (let k = 0; k < 10; k++) {
            const cellIdx = CRUST_REVEAL_ORDER[k];
            const cellEl = node.crustCells[cellIdx];
            const isCleared = k < clearedCount;
            const isRubbing = !!sl.working && k === clearedCount;
            cellEl.classList.toggle("cleared", isCleared);
            cellEl.classList.toggle("rubbing", isRubbing);
            if (isCleared) {
              const clue = sl.clues && sl.clues[Math.min(sl.clues.length - 1, Math.floor(k / 2))];
              cellEl.style.setProperty("--clue-tint", (clue && clue.color) || latestClueColor);
            }
          }
        }

        // Name & buyPrice
        node.nameEl.textContent = `T${sl.tier || (stone && stone.tier) || 1} ${stone ? stone.name : sl.stoneId}`;
        node.costEl.textContent = `进价 ${fmtCash(sl.buyPrice || 0)}`;

        // Info bar (in X-ray mode while working, updateFastBars drives exact 0..100% smoothly!)
        node.infoFill.className = `px-bar-fill ${slotXray ? "xray" : "info"}`;
        if (slotXray && sl.working) {
          const scanPct = Math.max(0, Math.min(100, Math.round((sl.progress || 0) * 100)));
          node.infoFill.style.width = scanPct + "%";
          node.barLeftLbl.textContent = "X光透视";
          node.barRightLbl.textContent = `扫描中 ${scanPct}%`;
        } else {
          node.infoFill.style.width = (slotXray ? (sl.xrayDone ? 100 : 0) : infoPct) + "%";
          node.barLeftLbl.textContent = slotXray ? "X光透视" : "探明度";
          node.barRightLbl.textContent = slotXray ? (sl.xrayDone ? "已透视" : "待扫描") : `${infoPct}%`;
        }

        // Clues chips (only re-render when clues change)
        const clueSig = JSON.stringify(sl.clues || []);
        if (node.lastClueSig !== clueSig) {
          node.lastClueSig = clueSig;
          if (sl.clues && sl.clues.length) {
            node.clueRow.innerHTML = sl.clues
              .map(
                (c) => `<span class="clue-chip"><span class="clue-dot" style="background:${esc(c.color || "#94a3b8")}"></span>${esc(c.label || "未知")}</span>`
              )
              .join("");
          } else {
            node.clueRow.innerHTML = `<span style="font-size:10px;color:var(--muted);">全蒙头料 · 尚未开窗</span>`;
          }
        }

        // Estimate & weight damage / cosmic crust rubbing warning
        node.estRange.textContent = `估 ${fmtCash(sl.estMin || 0)}~${fmtCash(sl.estMax || 0)}`;
        const showDmgWarn = (sl.windowsOpened || 0) >= 5 && (sl.weightPenalty || 1) < 0.999;
        node.dmgWarn.classList.toggle("show", showDmgWarn || isHighCosmicRub);
        if (showDmgWarn) {
          node.dmgWarn.textContent = `⚠️伤肉 ×${(sl.weightPenalty || 1).toFixed(2)}`;
        } else if (isHighCosmicRub) {
          node.dmgWarn.textContent = "⚠️高维硬壳·擦窗极慢(建议切X光)";
        }

        // Action 1: Rub Window / X-Ray
        if (slotXray) {
          node.btnRub.className = "px-btn cyan btn-rub";
          node.btnRub.disabled = !!sl.working || !!sl.xrayDone;
          node.btnRub.textContent = sl.xrayDone ? "透视完成" : (sl.working ? "扫描中..." : "X光透视");
        } else {
          node.btnRub.className = "px-btn gold btn-rub";
          node.btnRub.disabled = !!sl.working || infoPct >= 100;
          node.btnRub.textContent = sl.working
            ? "擦窗中..."
            : (infoPct >= 100 ? "已全探明" : `擦窗 +${stats.windowInfoStep}%`);
        }

        // Action 2: Sell Semi-Open (green if profit > buyPrice, amber/slate if stop-loss)
        const offer = sl.semiOffer || 0;
        const profit = offer > (sl.buyPrice || 0);
        node.btnSemi.className = `px-btn btn-semi ${profit ? "jade" : "amber-muted"}`;
        node.btnSemi.textContent = `卖半明 ${fmtCash(offer)}`;
        node.btnSemi.title = profit ? "擦涨溢价！立即高位落袋为安" : "止损离场腾出开窗工位";

        // Action 3: Send to Cutter
        node.btnCut.disabled = cutFull;
        node.btnCut.textContent = cutFull ? "线切已满" : "送入线切 ➔";
      }
    },

    // ----------------------------------------------------------------------
    // STATION 2: WIRE CUTTER + RAW TRAY
    // ----------------------------------------------------------------------

    renderStation2(state, stats) {
      const D = getData();
      const R = this.refs;
      const tierIdx = Math.min(
        ((D.CUTTER_TIERS || []).length || 1) - 1,
        (state.techLevels && state.techLevels.tech_cutter_tier) || 0
      );
      const cutter = (D.CUTTER_TIERS && D.CUTTER_TIERS[tierIdx]) || { tier: 1, name: "手工手锯", sprite: "Art/v3/cutter_1", autoCut: false };
      const cutterTierNum = Math.max(1, Math.min(5, cutter.tier || (tierIdx + 1)));

      const cSlots = state.cutSlots || [];
      const maxSlots = stats.activeCutSlots || 1;
      const used = cSlots.slice(0, maxSlots).filter((s) => s && s.stoneId).length;

      R.st2Machine.textContent = cutter.name;
      if (R.st2MachineImg) {
        const cutterSpr = asset(cutter.sprite || ("Art/v3/cutter_" + cutterTierNum));
        if (cutterSpr && R.st2MachineImg.getAttribute("data-src") !== cutterSpr) {
          R.st2MachineImg.setAttribute("data-src", cutterSpr);
          R.st2MachineImg.src = cutterSpr;
        }
      }
      if (R.st2MachineBadge) {
        R.st2MachineBadge.className = `machine-badge cutter-badge tier-${cutterTierNum}`;
        R.st2MachineBadge.title = `${cutter.name} · 切力 ${fmtNum(stats.cutDps)}/s`;
      }
      R.st2Count.textContent = `${used}/${maxSlots}`;
      R.st2DpsChip.innerHTML = `总切力 <b>${fmtNum(stats.cutDps)}/s</b>`;
      R.st2AutoChip.textContent = cutter.autoCut
        ? (cutter.multiCutBonus ? `自动切割 · 多线暴击` : `自动切割已启用`)
        : `手锯需按住加速`;

      const redEyeOn = !!(state.redEye && state.redEye.active);

      for (let i = 0; i < 3; i++) {
        const node = R.cutSlotNodes[i];
        const unlocked = i < maxSlots;
        const sl = cSlots[i];
        const occupied = !!(sl && sl.stoneId);

        node.card.classList.toggle("locked-slot", !unlocked);
        node.card.classList.toggle("empty", unlocked && !occupied);
        for (let t = 1; t <= 5; t++) {
          node.card.classList.toggle(`cutter-t${t}`, occupied && t === cutterTierNum);
        }

        if (!unlocked) {
          node.lockedFace.style.display = "flex";
          node.emptyFace.style.display = "none";
          node.occFace.style.display = "none";
          node.card.classList.remove("cutting", "jammed", "is-holding");
          continue;
        }
        node.lockedFace.style.display = "none";

        if (!occupied) {
          node.emptyFace.style.display = "block";
          node.occFace.style.display = "none";
          node.card.classList.remove("cutting", "is-holding");
          if (node.crackOverlay) node.crackOverlay.setAttribute("data-dmg", "0");
          this.heldCutterSlots.delete(i);
          const needRep = !!(sl && ((sl.durability || 0) <= 0 || sl.repairing));
          node.card.classList.toggle("jammed", needRep);
          node.btnEmptyRepair.style.display = needRep ? "inline-flex" : "none";
          if (needRep) {
            node.btnEmptyRepair.disabled = !!sl.repairing;
            node.btnEmptyRepair.textContent = sl.repairing
              ? `🔧 维修中 ${Math.round((sl.repairProg || 0) * 100)}%`
              : "🔧 锯丝耗尽 · 免费手修";
            node.emptySub.textContent = "请先手修锯丝再送入下一块原石";
          } else {
            const durTxt = sl ? `（锯丝 ${Math.round(sl.durability || 0)}/${Math.round(sl.maxDurability || 25)}）` : "";
            node.emptySub.textContent = "从开窗台点击【送入线切】开始切割" + durTxt;
          }
          continue;
        }

        node.emptyFace.style.display = "none";
        node.occFace.style.display = "flex";

        const stone = stoneById(sl.stoneId);
        node.stoneImg.className = stoneImgClass(stone);
        if (stone && stone.debrisColor && hasCustomStoneSprite(stone)) {
          node.stoneImg.style.setProperty("--stone-aura", stone.debrisColor);
        } else {
          node.stoneImg.style.removeProperty("--stone-aura");
        }
        node.nameEl.textContent = `T${sl.tier || (stone && stone.tier) || 1} ${stone ? stone.name : sl.stoneId}`;

        const jammed = (sl.durability || 0) <= 0 || !!sl.repairing;
        const E2 = getEngine();
        if (sl.holdingBoost && !this.heldCutterSlots.has(i)) {
          if (typeof E2.setCutterHoldBoost === "function") E2.setCutterHoldBoost(i, false);
        }
        const holding = this.heldCutterSlots.has(i) || (sl.manualBoostPulseSec || 0) > 0;
        const isRunning = !jammed && (sl.hpCur || 0) > 0 && (cutter.autoCut || holding);
        node.card.classList.toggle("jammed", jammed);
        node.card.classList.toggle("cutting", isRunning);
        node.card.classList.toggle("is-holding", holding && !jammed);

        node.stateTag.textContent = sl.repairing
          ? "🔧 维修中"
          : (jammed ? "⚠️ 锯丝耗尽" : (holding ? (redEyeOn ? "🔥红眼狂切!" : "⚡手动加速!") : (cutter.autoCut ? "自动切割中" : "待按住切割")));

        // Toggle hold vs repair button without destroying either element!
        node.btnHold.style.display = jammed ? "none" : "inline-flex";
        node.btnRepair.style.display = jammed ? "inline-flex" : "none";
        node.btnRepair.disabled = !!sl.repairing;
        node.btnRepair.textContent = sl.repairing ? "🔧 正在换丝加水..." : "🔧 免费手修";
        node.btnHold.classList.toggle("holding", holding);
        node.btnHold.textContent = holding
          ? (redEyeOn ? "🔥 红眼狂切加速中!" : "⚡ 正在加速切...")
          : (redEyeOn ? "🔥 按住红眼狂切 (×2)" : "⚡ 按住加速切");
      }

      // Raw Jade Tray
      const E = getEngine();
      const tray = state.rawTray || [];
      const maxTray = stats.maxTray || 12;
      const activePolSlots = stats.activePolishSlots || 0;
      const polishUnlocked = (stats.maxPolishTier || 0) >= 1;
      const polishFull = activePolSlots <= 0 || (state.polishSlots || []).slice(0, activePolSlots).filter(Boolean).length >= activePolSlots;
      const getRawVal = (it) => (typeof E.getRawItemLiveValue === "function" ? E.getRawItemLiveValue(it) : (it.baseValue || 0));
      const totalRawVal = tray.reduce((s, it) => s + getRawVal(it), 0);

      R.rawTrayCount.textContent = `${tray.length}/${maxTray}`;
      R.btnSellAllRaw.disabled = tray.length === 0;
      R.btnSellAllRaw.textContent = tray.length ? `全卖 ${fmtCash(totalRawVal)}` : "一键全卖毛料";

      // Early Auto-Sell quick pill on Raw Tray
      const hasAutoSell = ((state.techLevels && state.techLevels.tech_auto_sell) || 0) >= 1;
      R.btnRawAutoSell.classList.toggle("hidden", !hasAutoSell);
      if (hasAutoSell) {
        const ar = state.autoRules || {};
        const rawCut = ar.autoSellRawBelowRank != null
          ? Number(ar.autoSellRawBelowRank)
          : (ar.autoSellBelowRank != null ? Number(ar.autoSellBelowRank) : 1);
        const lblMap = { 1: "自动卖:关", 2: "自动卖:R1", 3: "自动卖:≤R2", 4: "自动卖:≤R3", 5: "自动卖:≤R4" };
        R.btnRawAutoSell.textContent = lblMap[rawCut] || "自动卖:关";
        R.btnRawAutoSell.classList.toggle("on", rawCut >= 2);
      }

      // Skip DOM rebuild when Raw Tray is collapsed (zero flicker + higher FPS)
      if (this.rawDrawerCollapsed) return;

      const trayKey = `${polishUnlocked}|${polishFull}|${Math.round(totalRawVal)}|` + tray.map((x) => `${x.uid}:${x.baseValue}`).join(",");
      if (this.lastRawTrayKey !== trayKey) {
        this.lastRawTrayKey = trayKey;
        if (!tray.length) {
          R.rawTrayList.innerHTML = `<div class="drawer-empty">暂存托盘为空 · 切出原玉将自动落入此处</div>`;
        } else {
          R.rawTrayList.innerHTML = tray
            .map((it) => {
              const col = it.color || rarityColor(it.rarityRank);
              const val = getRawVal(it);
              return `
                <div class="tray-row" style="border-left:3px solid ${esc(col)}">
                  <img src="${asset(it.sprite || "Art/Jades/drop_agate")}" alt="jade" />
                  <div class="tray-meta">
                    <div class="tray-name" style="color:${esc(col)}">${esc(it.name)}</div>
                    <div class="tray-sub">${(it.kg || 0).toFixed(2)}kg · <b>${fmtCash(val)}</b></div>
                  </div>
                  <div class="tray-acts">
                    <button type="button" class="px-btn sm" data-raw-act="sell" data-uid="${esc(it.uid)}">单卖</button>
                    ${polishUnlocked
                      ? `<button type="button" class="px-btn sm cyan" data-raw-act="polishFast" data-uid="${esc(it.uid)}" ${polishFull ? "disabled" : ""} title="以【快抛】模式送入任意空闲加工槽（工时短、走量快）">快抛</button>
                         <button type="button" class="px-btn sm jade" data-raw-act="polishMaster" data-uid="${esc(it.uid)}" ${polishFull ? "disabled" : ""} title="以【精雕】模式送入任意空闲加工槽（高倍率、大师暴击、大料多件）">精雕</button>`
                      : ""}
                  </div>
                </div>
              `;
            })
            .join("");
        }
      }
    },

    // ----------------------------------------------------------------------
    // STATION 3: PROCESSING POLISH + QUICK SHOWCASE
    // ----------------------------------------------------------------------

    renderStation3(state, stats) {
      const D = getData();
      const E = getEngine();
      const R = this.refs;
      const polishTierLv = (state.techLevels && state.techLevels.tech_polish_tier) || 0;

      if (polishTierLv <= 0) {
        R.st3Count.textContent = "待装修";
        R.st3SubRow.style.display = "none";
        R.st3LockedView.style.display = "flex";
        R.st3Slots.style.display = "none";
        R.st3ShowcaseDrawer.style.display = "none";
        return;
      }

      R.st3LockedView.style.display = "none";
      R.st3SubRow.style.display = "flex";
      R.st3Slots.style.display = "flex";
      R.st3ShowcaseDrawer.style.display = "flex";

      const pSlots = state.polishSlots || [];
      const maxSlots = stats.activePolishSlots || 1;
      const used = pSlots.filter(Boolean).length;
      R.st3Count.textContent = `${used}/${maxSlots}`;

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

      R.st3CraftChip.innerHTML = `${esc(tierObj.name)} <b>×${(tierObj.valueMult || 1.18).toFixed(2)}</b>${!allFast && !allMaster ? " · 混编" : ""}`;

      R.st3ModeSwitch.querySelectorAll("button").forEach((b) => {
        const m = b.getAttribute("data-pmode");
        const isAct = (m === "fast" && allFast) || (m === "master" && allMaster);
        b.classList.toggle("active", isAct);
        b.classList.toggle("jade-active", isAct);
      });

      for (let i = 0; i < 3; i++) {
        const node = R.polSlotNodes[i];
        const unlocked = i < maxSlots;
        const sl = pSlots[i];
        const slotMode = slotModes[i] === "fast" ? "fast" : "master";

        node.card.classList.toggle("locked-slot", !unlocked);
        node.card.classList.toggle("empty", unlocked && !sl);

        if (!unlocked) {
          node.lockedFace.style.display = "flex";
          node.slotBar.style.display = "none";
          node.emptyFace.style.display = "none";
          node.occFace.style.display = "none";
          continue;
        }
        node.lockedFace.style.display = "none";
        node.slotBar.style.display = "flex";

        node.slotModeSwitch.querySelectorAll("button[data-slot-pmode]").forEach((b) => {
          const m = b.getAttribute("data-slot-pmode");
          const isAct = m === slotMode;
          b.classList.toggle("active", isAct);
          b.classList.toggle("jade-active", isAct && m === "master");
        });

        if (!sl || !sl.rawItem) {
          node.emptyFace.style.display = "block";
          node.occFace.style.display = "none";
          node.card.classList.remove("polishing");
          continue;
        }

        node.emptyFace.style.display = "none";
        node.occFace.style.display = "flex";
        node.card.classList.add("polishing");

        const raw = sl.rawItem;
        const spr = raw.sprite || "Art/Jades/drop_imperial";
        if (node.lastSpriteKey !== spr && node.jadeRawImg) {
          node.lastSpriteKey = spr;
          node.jadeRawImg.src = asset(spr);
        }
        const craftTier = sl.targetPolishTier || polishTierLv || 1;
        const craftKey = `${craftTier}:${spr}`;
        if (node.lastCraftKey !== craftKey && node.craftPreviewImg) {
          node.lastCraftKey = craftKey;
          node.craftPreviewImg.src = getProductSprite(craftTier, spr);
        }
        const col = raw.color || rarityColor(raw.rarityRank);
        if (node.rarityPip) {
          node.rarityPip.style.background = col;
          node.rarityPip.style.boxShadow = `0 0 6px ${col}`;
        }
        node.nameEl.textContent = raw.name || "原玉毛料";
        node.nameEl.style.color = col;
        node.modeTag.textContent = sl.mode === "fast" ? "快抛走量" : "大师精雕";

        const tInfo = (D.POLISH_TIERS && D.POLISH_TIERS[Math.max(0, (sl.targetPolishTier || 1) - 1)]) || tierObj;
        const stoneCfg = stoneById(raw.stoneId);
        let mult = Number(tInfo.valueMult) || 1.18;
        if (stoneCfg && stoneCfg.isAlien && tInfo.alienBonusMult && Number(tInfo.alienBonusMult) > mult) {
          mult = Number(tInfo.alienBonusMult);
        }
        node.tierLbl.textContent = tInfo.productLabel || tInfo.name || "加工中";
        node.estVal.textContent = `预计 ${fmtCash((raw.baseValue || 0) * mult * (sl.fastValScalar || 1))}`;
      }

      // Quick Showcase Strip (Safe Grouped Display + Early Auto-Sell Bar)
      const sc = state.showcase || [];
      const maxSc = stats.maxShowcase || 12;
      let unlockedVal = 0;
      let totalAllVal = 0;
      let unlockedCnt = 0;
      for (const it of sc) {
        const lv = typeof E.getShowcaseLiveValue === "function" ? E.getShowcaseLiveValue(it) : (it.value || 0);
        totalAllVal += lv;
        if (!it.locked) {
          unlockedCnt++;
          unlockedVal += lv;
        }
      }

      R.showcaseQuickCount.textContent = `${sc.length}/${maxSc}`;
      R.btnSellAllShowcase.disabled = unlockedCnt === 0;
      R.btnSellAllShowcase.textContent = unlockedCnt ? `卖未锁 ${fmtCash(unlockedVal)}` : "一键卖未锁";

      const hasAutoSell = ((state.techLevels && state.techLevels.tech_auto_sell) || 0) >= 1;
      const hasAutoOrder = ((state.techLevels && state.techLevels.tech_auto_order) || 0) >= 1;
      R.st3AutoSellBar.style.display = (hasAutoSell || hasAutoOrder) ? "flex" : "none";
      if (hasAutoSell || hasAutoOrder) {
        const ar = state.autoRules || {};
        if (R.btnScAutoOrder) {
          R.btnScAutoOrder.style.display = hasAutoOrder ? "inline-flex" : "none";
          if (hasAutoOrder) {
            const aoOn = !!ar.autoDeliverOrders;
            R.btnScAutoOrder.classList.toggle("on", aoOn);
            R.btnScAutoOrder.textContent = `自动交悬赏: ${aoOn ? "开" : "关"}`;
          }
        }
        R.btnScAutoSell.style.display = hasAutoSell ? "inline-flex" : "none";
        R.btnScKeepOrd.style.display = hasAutoSell ? "inline-flex" : "none";
        if (hasAutoSell) {
          const autoSellSc = !!ar.autoSellShowcase;
          const keepOrd = ar.autoSellKeepForOrders !== false;
          R.btnScAutoSell.classList.toggle("on", autoSellSc);
          R.btnScAutoSell.textContent = `自动售成品: ${autoSellSc ? "开" : "关"}`;
          R.btnScKeepOrd.classList.toggle("on", keepOrd);
          R.btnScKeepOrd.textContent = `保留悬赏所需: ${keepOrd ? "开" : "关"}`;
        }
      }

      // Skip DOM rebuild when Quick Showcase drawer is collapsed (zero flicker + higher FPS)
      if (this.scDrawerCollapsed) return;

      const expSig = Array.from(this.expandedShowcaseGroupsQuick).sort().join(";");
      const scKey = `${Math.round(totalAllVal)}|${Math.round(unlockedVal)}|${expSig}|` + sc.map((x) => `${x.uid}:${x.locked ? 1 : 0}:${x.value}`).join(",");
      if (this.lastShowcaseQuickKey !== scKey) {
        this.lastShowcaseQuickKey = scKey;
        R.showcaseQuickList.innerHTML = this.renderGroupedShowcaseHtml(sc, E, this.expandedShowcaseGroupsQuick, "quick");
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
      R.badgeTech.classList.toggle("show", affordableTechs > 0);
      R.badgeTech.textContent = affordableTechs > 9 ? "9+" : String(affordableTechs);

      // Count deliverable orders
      let readyOrders = 0;
      if (stats.ordersUnlocked) {
        (state.orders || []).forEach((ord, idx) => {
          if (this.canDeliverOrder(ord, idx, state)) readyOrders++;
        });
      }
      R.badgeMarket.classList.toggle("show", readyOrders > 0);
      R.badgeMarket.textContent = String(readyOrders);

      // Empire badge: blinking red if loan < 30s, else green if milestone affordable or Era 2 ready!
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
      R.badgeEmpire.classList.toggle("show", loanUrgent || msReady > 0 || canAscend2 || canAscend3 || canConquerNow);
      R.badgeEmpire.classList.toggle("danger", loanUrgent);
      R.badgeEmpire.textContent = loanUrgent ? "!" : (canAscend2 || canAscend3 || canConquerNow ? "★" : String(msReady));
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
      const key = this.computeSidebarKey(state, stats);
      if (!force && key === this.lastSidebarKey) return;
      this.lastSidebarKey = key;

      const body = this.refs.sidebarBody;
      const prevScroll = body.scrollTop;

      switch (this.activeTab) {
        case "stones":
          body.innerHTML = this.renderTabStones(state, stats);
          break;
        case "tech":
          body.innerHTML = this.renderTabTech(state);
          break;
        case "market":
          body.innerHTML = this.renderTabMarket(state, stats);
          break;
        case "empire":
          body.innerHTML = this.renderTabEmpire(state, stats);
          break;
        case "codex":
          body.innerHTML = this.renderTabCodex(state);
          drawRedLineChart(document.getElementById("sidebar-chart-canvas"), state, stats, false);
          break;
      }

      body.scrollTop = prevScroll;
    },

    computeSidebarKey(state, stats) {
      const cBucket = Math.floor(state.cash || 0);
      const mats = JSON.stringify(state.materials || {});
      const era = state.era || 1;
      const gems = JSON.stringify(state.gems || {});
      switch (this.activeTab) {
        case "stones":
          return `S|${era}|${cBucket}|${state.selectedStoneId}|${mats}|${JSON.stringify(state.techLevels || {})}|${(state.windowSlots || []).filter(Boolean).length}`;
        case "tech":
          return `T|${era}|${this.activeTechBranch}|${cBucket}|${mats}|${gems}|${JSON.stringify(state.techLevels || {})}|${JSON.stringify(state.milestones || {})}|${(state.bank && state.bank.creditScore) || 0}`;
        case "market": {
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
        case "empire": {
          const ln = state.bank && state.bank.activeLoan;
          const mv = state.multiverse || {};
          const mvSig = era >= 3
            ? `${mv.activeUniverseId}|${JSON.stringify(mv.conquered || {})}|${JSON.stringify(mv.cutsByUniverse || {})}|${mv.invertedR1Count || 0}|${mv.negLoansSettled || 0}|${mv.mirrorPieces || 0}|${mv.finaleComplete ? 1 : 0}|${mv.kingName || ""}|${Math.round(state.spaceStationPerSec || 0)}`
            : "";
          return `E|${era}|${cBucket}|${mats}|${gems}|${(state.bank && state.bank.creditScore) || 0}|${ln ? `${ln.totalDue}:${ln.isNegativeInterest ? 1 : 0}:${Math.floor(ln.remainingSec)}` : "no"}|${JSON.stringify(state.milestones || {})}|${Math.round(state.earthHqPerSec || 0)}|${Math.round(state.bankYieldPerSec || stats.bankYieldPerSec || 0)}|${mvSig}`;
        }
        case "codex":
          return `C|${era}|${Math.floor((state.playTimeSec || 0) / 2)}|${Object.keys(state.codex || {}).length}|${Math.floor(stats.netWorth || 0)}`;
        default:
          return "";
      }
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
                  ${topDrop ? `<div style="font-size:10px;color:${esc(topDrop.color || rarityColor(topDrop.rarityRank))};margin-top:2px;">最高可出：${esc(topDrop.name)}</div>` : ""}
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
                     <button type="button" class="px-btn sm" data-sb-act="${s.universeId ? "gotoEmpireTab" : "gotoTechBranch"}" data-id="${esc(licTech ? licTech.branch : "market")}">${s.universeId ? "看宇宙" : "去解锁"}</button>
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
              `${rarityName(ord.minRarityRank || 1)}+`,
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

    // ---- TAB 4: 银行帝国 (BANK + MILESTONES + SPOILER-GATED STAR DISK + ERA 3 TEASER) ----
    renderTabEmpire(state, stats) {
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

      return multiverseHtml + bankHtml + msHtml + starDiskHtml;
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
                    <div class="codex-name" style="color:${rec ? esc(col) : "var(--muted)"};">${rec ? esc(d.name) : "???"}</div>
                    <div class="codex-sub">
                      ${rec
                        ? `×${fmtNum(rec.count || 1)} · ${(rec.bestKg || 0).toFixed(1)}kg · ${fmtCash(rec.bestVal || 0)}`
                        : `${rarityName(d.rarityRank)} · 未收录`}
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

        case "gotoTechBranch":
          ev.stopPropagation();
          this.activeTechBranch = id || "market";
          this.switchTab("tech");
          SoundFX.play("click");
          return;

        case "gotoEmpireTab":
          ev.stopPropagation();
          this.switchTab("empire");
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
