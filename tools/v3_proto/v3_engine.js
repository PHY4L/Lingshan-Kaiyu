/* ============================================================================
 * 《灵玉开山》v3.1 HTML Prototype — Core Simulation Engine (window.V3_ENGINE)
 * Strict compliance with contract.md (v3.1); consumes window.V3_DATA dynamically.
 * ============================================================================ */
(function (global) {
  "use strict";

  var SAVE_KEY = "lingyu_v3_proto_save_v1";
  var AUTO_SAVE_INTERVAL_SEC = 8.0;
  var HISTORY_SAMPLE_INTERVAL_SEC = 30.0;
  var HISTORY_MAX_POINTS = 180;
  var MAX_LOGS = 30;
  var ORDER_COUNT = 3;
  var ORDER_REFRESH_SEC = 90;
  var XRAY_BASE_SEC = 3.8;
  var RED_EYE_DURATION_SEC = 60;
  var RED_EYE_COOLDOWN_SEC = 90;
  var MAX_STEP_DT = 0.25;
  var IDLE_AFK_THRESHOLD_SEC = 20.0;

  // ---------------------------------------------------------------------------
  // Internal Runtime Variables
  // ---------------------------------------------------------------------------
  var state = {};
  var listeners = {};
  var uidCounter = 1;
  var autoSaveAccSec = 0;
  var lastHistorySampleSec = 0;
  var initialized = false;
  var lastInteractionWallMs = Date.now();
  var inAutomationStep = false;

  // ---------------------------------------------------------------------------
  // Data Access & Utility Helpers
  // ---------------------------------------------------------------------------
  function D() {
    return global.V3_DATA || {};
  }

  function clamp(v, lo, hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function round4(n) {
    return Math.round((Number(n) || 0) * 10000) / 10000;
  }

  function randInt(min, max) {
    var lo = Math.floor(min);
    var hi = Math.floor(max);
    if (hi <= lo) return lo;
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }

  function nextUid(prefix) {
    uidCounter += 1;
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + uidCounter.toString(36);
  }

  function fmtCash(n) {
    var data = D();
    if (data && typeof data.fmtCash === "function") return data.fmtCash(n);
    var sign = n < 0 ? "-" : "";
    var a = Math.abs(Number(n) || 0);
    if (a >= 1e12) return sign + "¥" + (a / 1e12).toFixed(2) + "万亿";
    if (a >= 1e8) return sign + "¥" + (a / 1e8).toFixed(2) + "亿";
    if (a >= 1e4) return sign + "¥" + (a / 1e4).toFixed(2) + "万";
    return sign + "¥" + a.toFixed(a < 100 ? 2 : 0);
  }

  function getStoneCfg(stoneId) {
    var list = D().STONES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === stoneId) return list[i];
    }
    return null;
  }

  function getStoneByTier(tier) {
    var list = D().STONES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].tier === tier) return list[i];
    }
    return null;
  }

  function getTechCfg(techId) {
    var list = D().TECHS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === techId) return list[i];
    }
    return null;
  }

  function getMilestoneCfg(msId) {
    var list = D().MILESTONES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === msId) return list[i];
    }
    return null;
  }

  function getGemCfg(gemId) {
    var list = D().SIX_GEMS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === gemId) return list[i];
    }
    return null;
  }

  function getUniverseCfg(univId) {
    var list = D().MULTIVERSE_UNIVERSES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === univId) return list[i];
    }
    return null;
  }

  function getActiveUniverseId() {
    if ((state.era || 1) < 3 || !state.multiverse) return null;
    return state.multiverse.activeUniverseId || "univ_1";
  }

  function isUniverseActive(univId) {
    return getActiveUniverseId() === univId;
  }

  function isUniverseConquered(univId) {
    return !!(state.multiverse && state.multiverse.conquered && state.multiverse.conquered[univId]);
  }

  function getConqueredUniverseCount() {
    var list = D().MULTIVERSE_UNIVERSES || [];
    var cnt = 0;
    for (var i = 0; i < list.length; i++) {
      if (isUniverseConquered(list[i].id)) cnt += 1;
    }
    return cnt;
  }

  function isUniverseUnlocked(univId) {
    if ((state.era || 1) < 3) return false;
    var list = D().MULTIVERSE_UNIVERSES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === univId) {
        if (i === 0) return true;
        return isUniverseConquered(list[i - 1].id);
      }
    }
    return false;
  }

  function isNegativeBankActive() {
    return isUniverseActive("univ_4") || isUniverseActive("univ_6");
  }

  function getMultiverseGlobalValueMult() {
    if ((state.era || 1) < 3) return 1.0;
    var mult = 1.0;
    if (isUniverseConquered("univ_1")) mult *= 3.0;
    if (isUniverseConquered("univ_5")) mult *= 5.0;
    return mult;
  }

  function getRarityValueMult(rarityRank) {
    var r = Number(rarityRank) || 0;
    if (isUniverseActive("univ_3")) {
      if (r === 1) return 120.0;
      if (r === 2) return 6.0;
      if (r === 3) return 1.2;
      if (r >= 4) return 0.2;
      return 1.0;
    }
    if (isUniverseConquered("univ_3") && (r === 1 || r === 2)) {
      return 10.0;
    }
    return 1.0;
  }

  function getMaterialCfg(matId) {
    var list = D().MATERIALS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === matId) return list[i];
    }
    return null;
  }

  function getMaterialByTier(tier) {
    var list = D().MATERIALS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].tier === tier) return list[i];
    }
    return null;
  }

  function getCutterTierCfg(tierIdx) {
    var list = D().CUTTER_TIERS || [];
    if (!list.length) {
      return {
        tier: 1,
        id: "cutter_1",
        name: "手工手锯",
        baseDps: 2.5,
        maxDurability: 25,
        repairSec: 2.0,
        autoCut: false,
        multiCutBonus: 1.0
      };
    }
    var idx = clamp(tierIdx || 0, 0, list.length - 1);
    return list[idx];
  }

  function getPolishTierCfg(tierNum) {
    var list = D().POLISH_TIERS || [];
    if (!list.length) {
      return {
        tier: 1,
        id: "polish_1",
        name: "粗磨抛光",
        productLabel: "平安扣",
        valueMult: 1.18,
        timeMult: 0.75,
        baseCritRate: 0.05,
        alienBonusMult: 1.18
      };
    }
    var idx = clamp((tierNum || 1) - 1, 0, list.length - 1);
    return list[idx];
  }

  function getTechLv(techId) {
    return (state.techLevels && state.techLevels[techId]) || 0;
  }

  function getOwnedGemCount() {
    var gems = D().SIX_GEMS || [];
    var cnt = 0;
    if (gems.length) {
      for (var i = 0; i < gems.length; i++) {
        if (state.gems && state.gems[gems[i].id]) cnt += 1;
      }
      return cnt;
    }
    if (state.gems) {
      var keys = Object.keys(state.gems);
      for (var k = 0; k < keys.length; k++) {
        if (state.gems[keys[k]]) cnt += 1;
      }
    }
    return cnt;
  }

  function markManualInteraction() {
    if (!inAutomationStep) {
      lastInteractionWallMs = Date.now();
    }
  }

  function notifyUserInteraction() {
    lastInteractionWallMs = Date.now();
  }

  // ---------------------------------------------------------------------------
  // Event Bus, Logging & Analytics Milestones
  // ---------------------------------------------------------------------------
  function on(eventName, cb) {
    if (typeof cb !== "function") return function () {};
    if (!listeners[eventName]) listeners[eventName] = [];
    listeners[eventName].push(cb);
    return function () {
      off(eventName, cb);
    };
  }

  function off(eventName, cb) {
    var arr = listeners[eventName];
    if (!arr) return;
    var idx = arr.indexOf(cb);
    if (idx !== -1) arr.splice(idx, 1);
  }

  function emit(eventName, payload) {
    var arr = listeners[eventName];
    if (!arr || !arr.length) return;
    var snapshot = arr.slice();
    for (var i = 0; i < snapshot.length; i++) {
      try {
        snapshot[i](payload);
      } catch (err) {
        if (global.console && console.error) {
          console.error("[V3_ENGINE] Listener error for", eventName, err);
        }
      }
    }
  }

  function addLog(text, type) {
    var entry = {
      text: String(text),
      type: type || "info",
      time: Math.floor(state.playTimeSec || 0)
    };
    if (!Array.isArray(state.logs)) state.logs = [];
    state.logs.unshift(entry);
    if (state.logs.length > MAX_LOGS) {
      state.logs.length = MAX_LOGS;
    }
    emit("log", entry);
  }

  function recordMilestoneEvent(key, label) {
    if (!Array.isArray(state.milestoneEvents)) state.milestoneEvents = [];
    state.milestoneEvents.push({
      key: String(key || "event"),
      label: String(label || key || ""),
      tMin: round2((state.playTimeSec || 0) / 60),
      activeMin: round2((state.activePlayTimeSec || 0) / 60),
      netWorth: calcNetWorth()
    });
    if (state.milestoneEvents.length > 120) {
      state.milestoneEvents = state.milestoneEvents.slice(-120);
    }
  }

  // ---------------------------------------------------------------------------
  // Derived Stat Helpers
  // ---------------------------------------------------------------------------
  function getActiveWindowSlots() {
    return clamp(1 + getTechLv("tech_expand_window"), 1, 3);
  }

  function getActiveCutSlots() {
    return clamp(1 + getTechLv("tech_expand_cut"), 1, 3);
  }

  function getMaxPolishTier() {
    return clamp(getTechLv("tech_polish_tier"), 0, (D().POLISH_TIERS || []).length || 4);
  }

  function getActivePolishSlots() {
    if (getMaxPolishTier() < 1) return 0;
    return clamp(1 + getTechLv("tech_expand_polish"), 1, 3);
  }

  function getMaxRawTray() {
    var table = [12, 18, 24, 36];
    var base = table[clamp(getTechLv("tech_storage_expand"), 0, table.length - 1)];
    if (state.milestones && state.milestones.ms_2) {
      base += 10;
    }
    if (isUniverseActive("univ_5") || isUniverseActive("univ_6")) {
      base += 60;
    }
    return base;
  }

  function getMaxTray() {
    return getMaxRawTray();
  }

  function getMaxShowcase() {
    var table = [12, 18, 24, 36];
    var base = table[clamp(getTechLv("tech_storage_expand"), 0, table.length - 1)];
    if (state.milestones && state.milestones.ms_2) {
      base += 10;
    }
    if (isUniverseActive("univ_5") || isUniverseActive("univ_6")) {
      base += 60;
    }
    return base;
  }

  function getWindowInfoStep() {
    var steps = [10, 15, 20, 30];
    return steps[clamp(getTechLv("tech_probe_power"), 0, steps.length - 1)];
  }

  function getProbeSpeedMult() {
    return Math.max(0.5, 1 - 0.10 * getTechLv("tech_probe_power"));
  }

  function getGlobalTimeBoost() {
    var lv = getTechLv("tech_time_accel");
    var baseTable = [1.0, 1.30, 1.65, 2.10];
    var mult = lv <= 3 ? baseTable[clamp(lv, 0, 3)] : 2.10 * Math.pow(1.30, lv - 3);
    if (state.milestones && state.milestones.ms_2) {
      mult *= 1.20;
    }
    if (state.milestones && state.milestones.ms_6) {
      mult *= 1.50;
    }
    if ((state.era || 1) >= 3) {
      mult *= 1.80; // 六合满槽星盘三周目共振基准加速
    }
    if (isUniverseConquered("univ_2")) {
      mult *= 2.00; // 光阴统治碑永久加速
    }
    return mult;
  }

  function getSawDpsMult() {
    var lv = getTechLv("tech_saw_dps");
    if (lv <= 0) return 1.0;
    var tech = getTechCfg("tech_saw_dps");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].dpsMult) {
      return Number(tech.levels[lv - 1].dpsMult) || 1.0;
    }
    return Math.pow(1.132, lv);
  }

  function getCosmicCutterDpsMult() {
    var lv = getTechLv("tech_cosmic_cutter");
    if (lv <= 0) return 1.0;
    var tech = getTechCfg("tech_cosmic_cutter");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].dpsMult) {
      return Number(tech.levels[lv - 1].dpsMult) || 1.0;
    }
    return Math.pow(2.5, lv);
  }

  function getCosmicCutterMultiCutAdd() {
    var lv = getTechLv("tech_cosmic_cutter");
    if (lv <= 0) return 0;
    var tech = getTechCfg("tech_cosmic_cutter");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].multiCutAdd !== undefined) {
      return Number(tech.levels[lv - 1].multiCutAdd) || 0;
    }
    return 0.15 * lv;
  }

  function getRealityGemProbMult() {
    var lv = getTechLv("tech_reality_luck");
    if (lv <= 0) return 1.0;
    var tech = getTechCfg("tech_reality_luck");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].gemProbMult) {
      return Number(tech.levels[lv - 1].gemProbMult) || 1.0;
    }
    return 1 + 0.50 * lv;
  }

  function getRealityTransmuteChance() {
    var lv = getTechLv("tech_reality_luck");
    if (lv <= 0) return 0;
    var tech = getTechCfg("tech_reality_luck");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].transmuteChance !== undefined) {
      return Number(tech.levels[lv - 1].transmuteChance) || 0;
    }
    return 0.10 * lv;
  }

  function getMindEmpireHqMult() {
    var lv = getTechLv("tech_mind_empire");
    if (lv <= 0) return 1.0;
    var tech = getTechCfg("tech_mind_empire");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].hqMult) {
      return Number(tech.levels[lv - 1].hqMult) || 1.0;
    }
    return Math.pow(3, lv);
  }

  function getMindEmpireOrderBonus() {
    var lv = getTechLv("tech_mind_empire");
    if (lv <= 0) return 0;
    var tech = getTechCfg("tech_mind_empire");
    if (tech && Array.isArray(tech.levels) && tech.levels[lv - 1] && tech.levels[lv - 1].orderBonus !== undefined) {
      return Number(tech.levels[lv - 1].orderBonus) || 0;
    }
    return 0.20 * lv;
  }

  function getSingleCutterBaseDps() {
    var cutterCfg = getCutterTierCfg(getTechLv("tech_cutter_tier"));
    var redEyeMult = state.redEye && state.redEye.active ? 2.0 : 1.0;
    var era3Resonance = (state.era || 1) >= 3 ? 2.0 : 1.0;
    return round2(
      cutterCfg.baseDps *
      getSawDpsMult() *
      getCosmicCutterDpsMult() *
      redEyeMult *
      getGlobalTimeBoost() *
      era3Resonance
    );
  }

  function getSellPremiumMult() {
    return 1 + 0.03 * getTechLv("tech_sell_premium");
  }

  function getStoneDiscountMult() {
    return Math.max(0.5, 1 - 0.02 * getTechLv("tech_stone_discount"));
  }

  function getPolishSpeedMult() {
    var lv = getTechLv("tech_polish_speed");
    var base = 1 + 0.075 * lv; // up to 1.60x at Lv8
    return base * getGlobalTimeBoost();
  }

  function getJunkWage() {
    var wages = [0.5, 2, 6, 18];
    var base = wages[clamp(getTechLv("tech_junk_wage"), 0, wages.length - 1)];
    return round2(base * (state.redEye && state.redEye.active ? 2.0 : 1.0));
  }

  function isOrdersUnlocked() {
    return getMaxPolishTier() >= 1;
  }

  function isBankUnlocked() {
    return (state.bank && state.bank.creditScore >= 50) || false;
  }

  function getMaxUnlockedStoneTier() {
    var stones = D().STONES || [];
    var maxT = 1;
    for (var i = 0; i < stones.length; i++) {
      if (isStoneUnlocked(stones[i].id) && stones[i].tier > maxT) {
        maxT = stones[i].tier;
      }
    }
    return maxT;
  }

  function getStoneRange(stoneCfg) {
    if (!stoneCfg || !Array.isArray(stoneCfg.drops) || !stoneCfg.drops.length) {
      var p = (stoneCfg && stoneCfg.price) || 5;
      return { minVal: 0, maxVal: p * 3 };
    }
    var minVal = Infinity;
    var maxVal = 0;
    for (var i = 0; i < stoneCfg.drops.length; i++) {
      var d = stoneCfg.drops[i];
      var lo = (d.minKg || 0) * (d.unitValue || 0);
      var hi = (d.maxKg || 0) * (d.unitValue || 0);
      if (lo < minVal) minVal = lo;
      if (hi > maxVal) maxVal = hi;
    }
    if (!isFinite(minVal)) minVal = 0;
    return { minVal: round2(minVal), maxVal: round2(maxVal) };
  }

  function estimateValueForRank(stoneCfg, rankFloat) {
    if (!stoneCfg || !Array.isArray(stoneCfg.drops) || !stoneCfg.drops.length) {
      return (stoneCfg && stoneCfg.price) || 0;
    }
    var target = clamp(Math.round(rankFloat), 0, 5);
    var best = stoneCfg.drops[0];
    var bestDiff = 99;
    for (var i = 0; i < stoneCfg.drops.length; i++) {
      var diff = Math.abs((stoneCfg.drops[i].rarityRank || 0) - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = stoneCfg.drops[i];
      }
    }
    var avgKg = ((best.minKg || 0) + (best.maxKg || 0)) * 0.5;
    return round2(avgKg * (best.unitValue || 0));
  }

  function getRawItemLiveValue(item) {
    if (!item) return 0;
    return round2(
      (item.baseValue || 0) *
      getSellPremiumMult() *
      getMultiverseGlobalValueMult() *
      getRarityValueMult(item.rarityRank || 0)
    );
  }

  function getOrderReputationBonus() {
    var completed = Number(state.ordersCompletedCount) || 0;
    return Math.min(1.50, round4(completed * 0.005));
  }

  function getShowcaseLiveValue(item) {
    if (!item) return 0;
    var val = Number(item.value) || 0;
    val *= getSellPremiumMult();
    if (state.milestones && state.milestones.ms_1) {
      val *= 1.25;
    }
    val *= (1 + getOrderReputationBonus());
    val *= getMultiverseGlobalValueMult();
    val *= getRarityValueMult(item.rarityRank || 0);
    return round2(val);
  }

  function getShowcaseGroupKey(item) {
    if (!item) return "";
    return (
      String(item.tier || 0) + "|" +
      String(item.dropId || "") + "|" +
      String(item.polishTier || 1) + "|" +
      (item.isCrit ? "1" : "0")
    );
  }

  function computeEarthHqPerSec() {
    if (state.era < 2) return 0;
    var techs = D().TECHS || [];
    var act1TechLevels = 0;
    for (var i = 0; i < techs.length; i++) {
      if ((techs[i].era || 1) === 1) {
        act1TechLevels += getTechLv(techs[i].id);
      }
    }
    var act1Milestones = 0;
    if (state.milestones) {
      if (state.milestones.ms_1) act1Milestones += 1;
      if (state.milestones.ms_2) act1Milestones += 1;
      if (state.milestones.ms_3) act1Milestones += 1;
    }
    var base = 5000000 + act1TechLevels * 350000 + act1Milestones * 4000000;
    var boostTable = [1.0, 1.6, 2.5, 4.0];
    var hqBoost = boostTable[clamp(getTechLv("tech_earth_hq_boost"), 0, boostTable.length - 1)];
    var mindMult = getMindEmpireHqMult();
    var ms4Mult = state.milestones && state.milestones.ms_4 ? 3.0 : 1.0;
    var ms6Mult = state.milestones && state.milestones.ms_6 ? 2.0 : 1.0;

    var extraGems = 0;
    var gems = D().SIX_GEMS || [];
    for (var g = 0; g < gems.length; g++) {
      if (gems[g].id !== "gem_space" && state.gems && state.gems[gems[g].id]) {
        extraGems += 1;
      }
    }
    var gemResonance = 1 + 0.5 * extraGems;
    var u4Mult = isUniverseConquered("univ_4") ? 15.0 : 1.0;
    return round2(base * hqBoost * mindMult * ms4Mult * ms6Mult * gemResonance * u4Mult);
  }

  function computeBankYieldPerSec() {
    if (!state.milestones || !state.milestones.ms_bank) return 0;
    var credit = (state.bank && state.bank.creditScore) || 0;
    var creditMult = 1 + Math.max(0, credit - 650) / 300;
    var sellMult = 1 + 0.25 * getTechLv("tech_sell_premium");
    var eraMult = state.era >= 3 ? 20.0 : (state.era >= 2 ? 4.0 : 1.0);
    var mindMult = getMindEmpireHqMult();
    var u4ActiveMult = isNegativeBankActive() ? 25.0 : 1.0;
    var u4DoneMult = isUniverseConquered("univ_4") ? 15.0 : 1.0;
    var basePart = 1.8e7 * creditMult * sellMult * eraMult * mindMult;
    var earnedPart = 0.00025 * Math.min(Math.max(0, Number(state.totalEarned) || 0), 1e20);
    return round2((basePart + earnedPart) * u4ActiveMult * u4DoneMult);
  }

  function computeSpaceStationPerSec() {
    if ((state.era || 1) < 3) return 0;
    var techs = D().TECHS || [];
    var cosmicTechLevels = 0;
    for (var i = 0; i < techs.length; i++) {
      if ((techs[i].era || 1) === 2) {
        cosmicTechLevels += getTechLv(techs[i].id);
      }
    }
    var base = 3.5e13 + cosmicTechLevels * 1.2e12;
    var mult = 1.0;
    if (isUniverseConquered("univ_1")) mult *= 5.0;
    if (isUniverseConquered("univ_2")) mult *= 6.0;
    if (isUniverseConquered("univ_3")) mult *= 8.0;
    if (isUniverseConquered("univ_4")) mult *= 15.0;
    if (isUniverseConquered("univ_5")) mult *= 5.0;
    if (isUniverseConquered("univ_6")) mult *= 10.0;
    return round2(base * mult);
  }

  function calcNetWorth() {
    var worth = Number(state.cash) || 0;
    var i;
    if (Array.isArray(state.windowSlots)) {
      for (i = 0; i < state.windowSlots.length; i++) {
        var ws = state.windowSlots[i];
        if (ws) {
          worth += ws.windowsOpened > 0 ? (ws.semiOffer || ws.buyPrice || 0) : (ws.buyPrice || 0);
        }
      }
    }
    if (Array.isArray(state.cutSlots)) {
      for (i = 0; i < state.cutSlots.length; i++) {
        var cs = state.cutSlots[i];
        if (cs && cs.stoneId) {
          worth += cs.buyPrice || 0;
        }
      }
    }
    if (Array.isArray(state.rawTray)) {
      for (i = 0; i < state.rawTray.length; i++) {
        worth += getRawItemLiveValue(state.rawTray[i]);
      }
    }
    if (Array.isArray(state.polishSlots)) {
      for (i = 0; i < state.polishSlots.length; i++) {
        var ps = state.polishSlots[i];
        if (ps && ps.rawItem) {
          worth += getRawItemLiveValue(ps.rawItem);
        }
      }
    }
    if (Array.isArray(state.showcase)) {
      for (i = 0; i < state.showcase.length; i++) {
        worth += getShowcaseLiveValue(state.showcase[i]);
      }
    }
    if (Array.isArray(state.inTransitRaw)) {
      for (i = 0; i < state.inTransitRaw.length; i++) {
        if (state.inTransitRaw[i] && state.inTransitRaw[i].item) {
          worth += getRawItemLiveValue(state.inTransitRaw[i].item);
        }
      }
    }
    if (Array.isArray(state.inTransitShowcase)) {
      for (i = 0; i < state.inTransitShowcase.length; i++) {
        var its = state.inTransitShowcase[i];
        if (its && Array.isArray(its.items)) {
          for (var j = 0; j < its.items.length; j++) {
            worth += getShowcaseLiveValue(its.items[j]);
          }
        }
      }
    }
    if (state.bank && state.bank.activeLoan && !state.bank.activeLoan.isNegativeInterest) {
      worth -= state.bank.activeLoan.totalDue || 0;
    }
    return round2(worth);
  }

  function addCash(amount, countAsEarned) {
    var delta = round2(amount);
    if (!delta) return;
    state.cash = round2((state.cash || 0) + delta);
    if (countAsEarned !== false && delta > 0) {
      state.totalEarned = round2((state.totalEarned || 0) + delta);
    }
  }

  // ---------------------------------------------------------------------------
  // Default State & Save/Load
  // ---------------------------------------------------------------------------
  function makeEmptyCutSlot(maxDur) {
    return {
      uid: null,
      stoneId: null,
      tier: 0,
      buyPrice: 0,
      truth: null,
      weightPenalty: 1.0,
      hpMax: 0,
      hpCur: 0,
      durability: maxDur,
      maxDurability: maxDur,
      repairing: false,
      repairProg: 0,
      holdingBoost: false,
      manualBoostPulseSec: 0,
      transitRemaining: 0,
      transitDuration: 1.0,
      transitFromLane: 0,
      transitOpenedPatches: null,
      transitPatchCount: 10,
      transitXrayDone: false,
      transitColor: "#34d399"
    };
  }

  function createDefaultState() {
    var data = D();
    var mats = {};
    var matList = data.MATERIALS || [];
    var i;
    for (i = 0; i < matList.length; i++) {
      mats[matList[i].id] = 0;
    }

    var techLevels = {};
    var techList = data.TECHS || [];
    for (i = 0; i < techList.length; i++) {
      techLevels[techList[i].id] = 0;
    }

    var milestones = {};
    var msList = data.MILESTONES || [];
    for (i = 0; i < msList.length; i++) {
      milestones[msList[i].id] = false;
    }

    var gems = {};
    var gemPityCounts = {};
    var gemList = data.SIX_GEMS || [];
    for (i = 0; i < gemList.length; i++) {
      gems[gemList[i].id] = false;
      gemPityCounts[gemList[i].id] = 0;
    }

    var firstStoneId = (data.STONES && data.STONES[0] && data.STONES[0].id) || "stone_t1";
    var baseCutter = getCutterTierCfg(0);
    var maxDur = baseCutter.maxDurability || 25;

    return {
      cash: 45,
      totalEarned: 45,
      playTimeSec: 0,
      activePlayTimeSec: 0,
      handsOnPlayTimeSec: 0,
      idleSkippedSec: 0,
      era: 1,
      timeScale: 1,
      selectedStoneId: firstStoneId,
      autoBuyEnabled: false,
      windowStationMode: "window",
      materials: mats,
      techLevels: techLevels,
      milestones: milestones,
      gems: gems,
      guaranteedSpaceGemNextT8: false,
      gemPityCounts: gemPityCounts,
      windowSlots: [null, null, null],
      cutSlots: [
        makeEmptyCutSlot(maxDur),
        makeEmptyCutSlot(maxDur),
        makeEmptyCutSlot(maxDur)
      ],
      rawTray: [],
      inTransitRaw: [],
      polishSlots: [null, null, null],
      polishMode: "master",
      polishSlotModes: ["master", "master", "master"],
      showcase: [],
      inTransitShowcase: [],
      autoRules: {
        enabled: false,
        autoPolishEnabled: true,
        windowTargetCount: 2,
        minSemiRatioToCut: 0.72,
        minRankFastPolish: 2,
        minRankMasterPolish: 3,
        autoSellRawBelowRank: 1,
        autoSellShowcase: false,
        autoSellKeepForOrders: true,
        autoDeliverOrders: false,
        autoXrayEnabled: false,
        xrayActions: { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" }
      },
      orders: [],
      ordersCompletedCount: 0,
      orderRefreshTimer: ORDER_REFRESH_SEC,
      // Market removed in v3.1; kept stubbed & inactive for safe save migration
      market: {
        unlocked: false,
        timerSec: 0,
        surgeTier: null,
        surgeMult: 1.0,
        slumpTier: null,
        slumpMult: 1.0
      },
      bank: {
        unlocked: false,
        creditScore: 0,
        activeLoan: null
      },
      redEye: {
        active: false,
        remainingSec: 0,
        cooldownSec: 0,
        lossStreak: 0,
        pityLeft: 0,
        triggerCount: 0,
        reason: ""
      },
      codex: {},
      earthHqPerSec: 0,
      bankYieldPerSec: 0,
      spaceStationPerSec: 0,
      multiverse: {
        activeUniverseId: null,
        conquered: {},
        cutsByUniverse: {},
        invertedR1Count: 0,
        negLoansSettled: 0,
        mirrorPieces: 0,
        finaleComplete: false,
        finaleAtSec: 0,
        kingName: ""
      },
      history: [{ tMin: 0, activeMin: 0, worth: 25 }],
      devJumpEvents: [],
      milestoneEvents: [],
      logs: [],
      uiPausedTimers: false,
      bossPaused: false
    };
  }

  function replaceStateInPlace(fresh) {
    var keys = Object.keys(state);
    for (var i = 0; i < keys.length; i++) {
      delete state[keys[i]];
    }
    var newKeys = Object.keys(fresh);
    for (var j = 0; j < newKeys.length; j++) {
      state[newKeys[j]] = fresh[newKeys[j]];
    }
  }

  function mergeLoadedState(def, saved) {
    if (!saved || typeof saved !== "object") return def;
    var scalars = [
      "cash", "totalEarned", "playTimeSec", "activePlayTimeSec",
      "handsOnPlayTimeSec", "idleSkippedSec", "era", "timeScale",
      "selectedStoneId", "autoBuyEnabled", "windowStationMode",
      "guaranteedSpaceGemNextT8", "polishMode", "ordersCompletedCount",
      "orderRefreshTimer", "earthHqPerSec", "bankYieldPerSec",
      "spaceStationPerSec", "uiPausedTimers"
    ];
    var i, k;
    for (i = 0; i < scalars.length; i++) {
      k = scalars[i];
      if (saved[k] !== undefined && saved[k] !== null) {
        def[k] = saved[k];
      }
    }

    // Backfill activePlayTimeSec from playTimeSec when migrating v3.0 saves
    if (saved.activePlayTimeSec === undefined && typeof def.playTimeSec === "number") {
      def.activePlayTimeSec = def.playTimeSec;
    }
    if (saved.handsOnPlayTimeSec === undefined) {
      def.handsOnPlayTimeSec = def.activePlayTimeSec;
    }

    var dicts = ["materials", "techLevels", "milestones", "gems", "gemPityCounts", "codex"];
    for (i = 0; i < dicts.length; i++) {
      k = dicts[i];
      if (saved[k] && typeof saved[k] === "object") {
        var subKeys = Object.keys(saved[k]);
        for (var j = 0; j < subKeys.length; j++) {
          def[k][subKeys[j]] = saved[k][subKeys[j]];
        }
      }
    }

    if (saved.autoRules && typeof saved.autoRules === "object") {
      var sr = saved.autoRules;
      if (sr.enabled !== undefined) def.autoRules.enabled = !!sr.enabled;
      if (sr.autoPolishEnabled !== undefined) def.autoRules.autoPolishEnabled = !!sr.autoPolishEnabled;
      if (sr.windowTargetCount !== undefined) {
        def.autoRules.windowTargetCount = clamp(Number(sr.windowTargetCount) || 2, 1, 5);
      }
      if (sr.minSemiRatioToCut !== undefined) {
        def.autoRules.minSemiRatioToCut = clamp(Number(sr.minSemiRatioToCut) || 0.72, 0.5, 1.2);
      }
      if (sr.minRankFastPolish !== undefined) {
        def.autoRules.minRankFastPolish = clamp(Number(sr.minRankFastPolish), 0, 5);
      } else if (sr.minRankToPolish !== undefined) {
        def.autoRules.minRankFastPolish = clamp(Number(sr.minRankToPolish), 0, 5);
      }
      if (sr.minRankMasterPolish !== undefined) {
        def.autoRules.minRankMasterPolish = clamp(Number(sr.minRankMasterPolish), 1, 6);
      }
      if (sr.autoSellRawBelowRank !== undefined) {
        def.autoRules.autoSellRawBelowRank = clamp(Number(sr.autoSellRawBelowRank), 1, 6);
      } else if (sr.autoSellBelowRank !== undefined) {
        def.autoRules.autoSellRawBelowRank = clamp(Number(sr.autoSellBelowRank), 1, 6);
      }
      if (sr.autoSellShowcase !== undefined) {
        def.autoRules.autoSellShowcase = !!sr.autoSellShowcase;
      }
      if (sr.autoSellKeepForOrders !== undefined) {
        def.autoRules.autoSellKeepForOrders = !!sr.autoSellKeepForOrders;
      }
      if (sr.autoDeliverOrders !== undefined) {
        def.autoRules.autoDeliverOrders = !!sr.autoDeliverOrders;
      }
      if (sr.autoXrayEnabled !== undefined) {
        def.autoRules.autoXrayEnabled = !!sr.autoXrayEnabled;
      }
      if (sr.xrayActions && typeof sr.xrayActions === "object") {
        for (var r = 1; r <= 5; r++) {
          var act = sr.xrayActions[r] || sr.xrayActions[String(r)];
          if (act === "sell" || act === "cut" || act === "manual") {
            def.autoRules.xrayActions[r] = act;
          }
        }
      }
    }

    // Market is strictly disabled in v3.1
    def.market = {
      unlocked: false,
      timerSec: 0,
      surgeTier: null,
      surgeMult: 1.0,
      slumpTier: null,
      slumpMult: 1.0
    };

    if (saved.bank && typeof saved.bank === "object") {
      Object.assign(def.bank, saved.bank);
    }
    if (saved.redEye && typeof saved.redEye === "object") {
      Object.assign(def.redEye, saved.redEye);
    }
    if (saved.multiverse && typeof saved.multiverse === "object") {
      Object.assign(def.multiverse, saved.multiverse);
      if (saved.multiverse.conquered && typeof saved.multiverse.conquered === "object") {
        def.multiverse.conquered = Object.assign({}, saved.multiverse.conquered);
      }
      if (saved.multiverse.cutsByUniverse && typeof saved.multiverse.cutsByUniverse === "object") {
        def.multiverse.cutsByUniverse = Object.assign({}, saved.multiverse.cutsByUniverse);
      }
    }
    if (def.era >= 3 && !def.multiverse.activeUniverseId) {
      def.multiverse.activeUniverseId = "univ_1";
    }

    // Normalize polishSlotModes
    if (Array.isArray(saved.polishSlotModes)) {
      for (i = 0; i < 3; i++) {
        def.polishSlotModes[i] = saved.polishSlotModes[i] === "fast" ? "fast" : "master";
      }
    } else if (saved.polishMode === "fast") {
      def.polishSlotModes = ["fast", "fast", "fast"];
    }

    // Normalize 3-slot station arrays
    if (Array.isArray(saved.windowSlots)) {
      for (i = 0; i < 3; i++) {
        def.windowSlots[i] = saved.windowSlots[i] || null;
      }
    }
    var cutterCfg = getCutterTierCfg(def.techLevels.tech_cutter_tier || 0);
    var maxDur = cutterCfg.maxDurability || 25;
    if (Array.isArray(saved.cutSlots)) {
      for (i = 0; i < 3; i++) {
        var sc = saved.cutSlots[i];
        if (sc && typeof sc === "object") {
          def.cutSlots[i] = Object.assign(makeEmptyCutSlot(maxDur), sc, {
            maxDurability: maxDur,
            holdingBoost: false,
            transitRemaining: 0
          });
          def.cutSlots[i].durability = clamp(
            typeof sc.durability === "number" ? sc.durability : maxDur,
            0,
            maxDur
          );
        } else {
          def.cutSlots[i] = makeEmptyCutSlot(maxDur);
        }
      }
    }
    if (Array.isArray(saved.polishSlots)) {
      for (i = 0; i < 3; i++) {
        var sp = saved.polishSlots[i];
        if (sp && typeof sp === "object") {
          def.polishSlots[i] = Object.assign({}, sp, { transitRemaining: 0 });
        } else {
          def.polishSlots[i] = null;
        }
      }
    }

    if (Array.isArray(saved.rawTray)) def.rawTray = saved.rawTray;
    if (Array.isArray(saved.inTransitRaw)) {
      for (i = 0; i < saved.inTransitRaw.length; i++) {
        var itr = saved.inTransitRaw[i];
        if (itr && itr.item && itr.dest !== "sell") def.rawTray.push(itr.item);
      }
    }
    if (Array.isArray(saved.showcase)) def.showcase = saved.showcase;
    if (Array.isArray(saved.inTransitShowcase)) {
      for (i = 0; i < saved.inTransitShowcase.length; i++) {
        var its2 = saved.inTransitShowcase[i];
        if (its2 && Array.isArray(its2.items)) {
          for (var j2 = 0; j2 < its2.items.length; j2++) {
            def.showcase.push(its2.items[j2]);
          }
        }
      }
    }
    if (Array.isArray(saved.orders)) {
      def.orders = saved.orders.map(function (o) {
        if (!o || typeof o !== "object") return o;
        var mt = o.minStoneTier || o.stoneTier || 3;
        var reqKg = Number(o.requiredTotalKg !== undefined ? o.requiredTotalKg : (o.minTotalKg || 0)) || 0;
        var knd = o.kind || o.archetype || (reqKg > 0 ? "heavy_kg" : "general");
        return Object.assign({
          kind: knd,
          kindLabel: o.kindLabel || "",
          archetype: knd,
          desc: "",
          minStoneTier: mt,
          stoneTier: mt,
          minTotalKg: reqKg,
          requiredTotalKg: reqKg,
          deliveredKg: 0
        }, o, {
          kind: knd,
          archetype: knd,
          minStoneTier: mt,
          stoneTier: mt,
          minTotalKg: reqKg,
          requiredTotalKg: reqKg
        });
      });
    }
    if (Array.isArray(saved.history) && saved.history.length) {
      def.history = saved.history.map(function (pt) {
        return {
          tMin: pt.tMin || 0,
          activeMin: pt.activeMin !== undefined ? pt.activeMin : (pt.tMin || 0),
          worth: pt.worth || 0
        };
      });
    }
    if (Array.isArray(saved.devJumpEvents)) def.devJumpEvents = saved.devJumpEvents;
    if (Array.isArray(saved.milestoneEvents)) def.milestoneEvents = saved.milestoneEvents;
    if (Array.isArray(saved.logs)) def.logs = saved.logs.slice(0, MAX_LOGS);

    // Sanity guards
    if (!getStoneCfg(def.selectedStoneId)) {
      def.selectedStoneId = (D().STONES && D().STONES[0] && D().STONES[0].id) || "stone_t1";
    }
    if (!def.gems.gem_space && def.windowStationMode === "xray") {
      def.windowStationMode = "window";
    }
    def.timeScale = Number(def.timeScale) || 1;
    def.uiPausedTimers = false;
    def.bossPaused = false;
    return def;
  }

  function save() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      // Ignore storage quota / private mode errors
    }
  }

  function resetSave() {
    markManualInteraction();
    try {
      if (global.localStorage) {
        global.localStorage.removeItem(SAVE_KEY);
      }
    } catch (e) {
      // Ignore
    }
    var fresh = createDefaultState();
    replaceStateInPlace(fresh);
    autoSaveAccSec = 0;
    lastHistorySampleSec = 0;
    addLog("已重置存档，重新开始你的赌石传奇！", "info");
    save();
    emit("stateChange", state);
  }

  function init() {
    lastInteractionWallMs = Date.now();
    var def = createDefaultState();
    var loaded = null;
    try {
      if (global.localStorage) {
        var raw = global.localStorage.getItem(SAVE_KEY);
        if (raw) loaded = JSON.parse(raw);
      }
    } catch (e) {
      loaded = null;
    }

    var merged = mergeLoadedState(def, loaded);
    replaceStateInPlace(merged);

    // Sync unlocks & derived fields
    state.bank.unlocked = isBankUnlocked();
    if (isOrdersUnlocked() && (!state.orders || !state.orders.length)) {
      populateOrders(false);
    }
    if (state.era >= 2) {
      state.earthHqPerSec = computeEarthHqPerSec();
    }
    state.bankYieldPerSec = computeBankYieldPerSec();
    if (state.era >= 3) {
      state.spaceStationPerSec = computeSpaceStationPerSec();
    }
    if (state.history && state.history.length) {
      var last = state.history[state.history.length - 1];
      lastHistorySampleSec = (last && last.tMin ? last.tMin : 0) * 60;
    } else {
      state.history = [{
        tMin: round2(state.playTimeSec / 60),
        activeMin: round2(state.activePlayTimeSec / 60),
        worth: calcNetWorth()
      }];
      lastHistorySampleSec = state.playTimeSec;
    }

    if (!loaded && (!state.logs || !state.logs.length)) {
      addLog("欢迎来到《灵玉开山》v3.1！点击进货买入原石，体验「开窗→线切→抛光」全流水线。", "info");
    }

    initialized = true;
    emit("stateChange", state);
    return state;
  }

  // ---------------------------------------------------------------------------
  // Requirement & Cost Evaluators
  // ---------------------------------------------------------------------------
  function checkRequires(reqs) {
    if (!Array.isArray(reqs) || !reqs.length) return true;
    for (var i = 0; i < reqs.length; i++) {
      var r = reqs[i];
      if (!r) continue;
      if (typeof r === "string") {
        if (!state.milestones[r]) return false;
      } else if (r.type === "tech") {
        if (getTechLv(r.id) < (r.level || 1)) return false;
      } else if (r.type === "milestone") {
        if (!state.milestones[r.id]) return false;
      } else if (r.type === "gem") {
        if (!state.gems[r.id]) return false;
      } else if (r.type === "gemCount" || r.type === "gems" || r.type === "gemsCount") {
        var reqGems = r.count !== undefined ? r.count : (r.value !== undefined ? r.value : (r.min || 1));
        if (getOwnedGemCount() < reqGems) return false;
      } else if (r.type === "allGems") {
        var totalGems = (D().SIX_GEMS && D().SIX_GEMS.length) || 6;
        if (getOwnedGemCount() < totalGems) return false;
      } else if (r.type === "credit") {
        var minScore = r.score !== undefined ? r.score : (r.value || 0);
        if ((state.bank.creditScore || 0) < minScore) return false;
      } else if (r.type === "era") {
        var minEra = r.era !== undefined ? r.era : (r.level || 2);
        if (state.era < minEra) return false;
      } else if (r.type === "orders") {
        var minOrd = r.count !== undefined ? r.count : (r.value || 1);
        if ((state.ordersCompletedCount || 0) < minOrd) return false;
      } else if (r.type === "universe") {
        if (!isUniverseConquered(r.id)) return false;
      }
    }
    return true;
  }

  function extractMaterialCosts(obj) {
    var list = [];
    if (!obj) return list;
    if (Array.isArray(obj.materials)) {
      for (var i = 0; i < obj.materials.length; i++) {
        var m = obj.materials[i];
        var mId = m.matId || m.id;
        var mCnt = Number(
          m.cost !== undefined ? m.cost :
          (m.count !== undefined ? m.count :
          (m.amount !== undefined ? m.amount : m.matCost))
        ) || 0;
        if (mId && mCnt > 0) list.push({ matId: mId, count: mCnt, cost: mCnt });
      }
    } else if (obj.materials && typeof obj.materials === "object") {
      var keys = Object.keys(obj.materials);
      for (var k = 0; k < keys.length; k++) {
        var val = Number(obj.materials[keys[k]]) || 0;
        if (val > 0) list.push({ matId: keys[k], count: val, cost: val });
      }
    } else if (Array.isArray(obj.matCosts)) {
      for (var j = 0; j < obj.matCosts.length; j++) {
        var mc = obj.matCosts[j];
        var id2 = mc.matId || mc.id;
        var cnt2 = Number(
          mc.cost !== undefined ? mc.cost :
          (mc.count !== undefined ? mc.count : mc.amount)
        ) || 0;
        if (id2 && cnt2 > 0) list.push({ matId: id2, count: cnt2, cost: cnt2 });
      }
    }
    if (!list.length) {
      if (obj.matId && (Number(obj.matCost) || 0) > 0) {
        var c1 = Number(obj.matCost);
        list.push({ matId: obj.matId, count: c1, cost: c1 });
      }
      if (obj.matId2 && (Number(obj.matCost2) || 0) > 0) {
        var c2 = Number(obj.matCost2);
        list.push({ matId: obj.matId2, count: c2, cost: c2 });
      }
    }
    return list;
  }

  function getMilestoneCosts(msIdOrObj) {
    var ms = typeof msIdOrObj === "string" ? getMilestoneCfg(msIdOrObj) : msIdOrObj;
    if (!ms) return { cash: 0, mats: [] };
    var cash = Number(
      ms.cash !== undefined ? ms.cash :
      (ms.cashCost !== undefined ? ms.cashCost :
      (ms.costCash !== undefined ? ms.costCash : 0))
    ) || 0;
    return { cash: cash, mats: extractMaterialCosts(ms) };
  }

  function hasMaterials(matList) {
    for (var i = 0; i < matList.length; i++) {
      var need = matList[i].cost !== undefined ? matList[i].cost : matList[i].count;
      if ((state.materials[matList[i].matId] || 0) < need) return false;
    }
    return true;
  }

  function spendMaterials(matList) {
    for (var i = 0; i < matList.length; i++) {
      var id = matList[i].matId;
      var need = matList[i].cost !== undefined ? matList[i].cost : matList[i].count;
      state.materials[id] = Math.max(0, (state.materials[id] || 0) - need);
    }
  }

  // ---------------------------------------------------------------------------
  // Material Down-Conversion (1 higher tier -> 5 lower tier)
  // ---------------------------------------------------------------------------
  function convertMaterialDown(fromMatId, times) {
    markManualInteraction();
    var fromCfg = getMaterialCfg(fromMatId);
    if (!fromCfg || (fromCfg.tier || 0) < 2) return 0;
    var toCfg = getMaterialByTier(fromCfg.tier - 1);
    if (!toCfg) return 0;

    var have = Math.floor(state.materials[fromMatId] || 0);
    var req = Math.floor(Number(times));
    if (isNaN(req) || req <= 0) req = 1;
    var n = Math.min(req, have);
    if (n <= 0) return 0;

    var gained = n * 5;
    state.materials[fromMatId] = have - n;
    state.materials[toCfg.id] = (state.materials[toCfg.id] || 0) + gained;

    addLog("⚗️ 副料降阶：" + n + " ×【" + fromCfg.name + "】→ " + gained + " ×【" + toCfg.name + "】。", "info");
    emit("sound", { sfx: "transfer" });
    emit("stateChange", state);
    return n;
  }

  // ---------------------------------------------------------------------------
  // Stones & Tech Tree API
  // ---------------------------------------------------------------------------
  function getStoneDiscountedPrice(stoneId) {
    var cfg = getStoneCfg(stoneId);
    if (!cfg) return 0;
    var u4Disc = ((cfg.era || 1) >= 3 && isUniverseConquered("univ_4")) ? 0.5 : 1.0;
    return round2(cfg.price * getStoneDiscountMult() * u4Disc);
  }

  function isStoneUnlocked(stoneId) {
    var cfg = getStoneCfg(stoneId);
    if (!cfg) return false;
    if ((cfg.era || 1) > state.era) return false;
    if (cfg.universeId) {
      return isUniverseUnlocked(cfg.universeId);
    }
    if (cfg.licenseTechId) {
      return getTechLv(cfg.licenseTechId) >= 1;
    }
    return true;
  }

  function isTechVisible(techIdOrObj) {
    var tech = typeof techIdOrObj === "string" ? getTechCfg(techIdOrObj) : techIdOrObj;
    if (!tech) return false;
    // Strict Era 1 spoiler fog: never expose Era 2 techs in Era 1
    if ((tech.era || 1) > state.era) {
      return false;
    }
    // In Era 2, hide gem-law cosmic techs (except stone licenses) until respective gem is owned
    if (tech.branch === "cosmic" && String(tech.id || "").indexOf("lic_") !== 0 && Array.isArray(tech.requires)) {
      for (var i = 0; i < tech.requires.length; i++) {
        if (tech.requires[i].type === "gem" && !state.gems[tech.requires[i].id]) {
          return false;
        }
      }
    }
    return true;
  }

  function canBuyTech(techId) {
    var tech = getTechCfg(techId);
    if (!tech || !isTechVisible(tech)) return false;
    var curLv = getTechLv(techId);
    var maxLv = tech.maxLevel || (tech.levels ? tech.levels.length : 1);
    if (curLv >= maxLv) return false;
    if (!checkRequires(tech.requires)) return false;

    var lvCfg = tech.levels && tech.levels[curLv];
    if (!lvCfg) return false;
    var cashCost = Number(lvCfg.cash) || 0;
    if (cashCost > 0 && state.cash < cashCost) return false;
    var mats = extractMaterialCosts(lvCfg);
    if (!hasMaterials(mats)) return false;
    return true;
  }

  function buyTech(techId) {
    markManualInteraction();
    if (!canBuyTech(techId)) return false;
    var tech = getTechCfg(techId);
    var curLv = getTechLv(techId);
    var lvCfg = tech.levels[curLv];
    var cashCost = Number(lvCfg.cash) || 0;
    var mats = extractMaterialCosts(lvCfg);

    if (cashCost > 0) {
      state.cash = round2(state.cash - cashCost);
    }
    spendMaterials(mats);

    var newLv = curLv + 1;
    state.techLevels[techId] = newLv;

    // Immediate effects of specific technologies
    if (techId === "tech_cutter_tier") {
      var cutterCfg = getCutterTierCfg(newLv);
      var newMaxDur = cutterCfg.maxDurability || 25;
      for (var i = 0; i < state.cutSlots.length; i++) {
        state.cutSlots[i].maxDurability = newMaxDur;
        state.cutSlots[i].durability = newMaxDur;
        state.cutSlots[i].repairing = false;
        state.cutSlots[i].repairProg = 0;
      }
      addLog("⚙️ 线切机升级至【" + cutterCfg.name + "】！耐久已全满。", "upgrade");
      recordMilestoneEvent("cutter_lv" + newLv, "切石机升级：" + cutterCfg.name);
    } else if (techId === "tech_auto_buy") {
      state.autoBuyEnabled = true;
      addLog("🤖 已启用【自动补石进货】！开窗空位将自动买入所选原石。", "upgrade");
      recordMilestoneEvent("tech_auto_buy", "解锁自动补石进货");
    } else if (techId === "tech_auto_sell") {
      state.autoRules.autoSellShowcase = true;
      state.autoRules.autoSellKeepForOrders = true;
      if ((state.autoRules.autoSellRawBelowRank || 1) <= 1) {
        state.autoRules.autoSellRawBelowRank = 2; // 默认仅自动卖 R1 粗料，绝不越级卖 R2+！
      }
      addLog("💸 已解锁【自动售卖管家】！默认仅自动卖 R1 粗料与未锁成品（保留悬赏），可在毛料盘或智能分选中随时开关/调整 R 级。", "upgrade");
      recordMilestoneEvent("tech_auto_sell", "解锁早期自动出售");
    } else if (techId === "tech_auto_order") {
      state.autoRules.autoDeliverOrders = true;
      addLog("📜 已解锁【自动悬赏交单管家】！展柜成品将优先自动交付悬赏赚取溢价、信用与材料，余料再自动售卖！", "upgrade");
      recordMilestoneEvent("tech_auto_order", "解锁自动悬赏交单管家");
    } else if (techId === "tech_smart_filter") {
      state.autoRules.enabled = true;
      addLog("🧠 已解锁【智能开窗分选器】！可在流水线上配置自动开窗、快抛/精雕分流与自动清仓策略。", "upgrade");
      recordMilestoneEvent("tech_smart_filter", "解锁智能开窗分选器");
    } else if (techId === "tech_auto_coolant") {
      for (var c = 0; c < state.cutSlots.length; c++) {
        state.cutSlots[c].durability = state.cutSlots[c].maxDurability;
        state.cutSlots[c].repairing = false;
        state.cutSlots[c].repairProg = 0;
      }
      addLog("💧 已安装【自动循环水冷/换丝】！线切机永不停机维护。", "upgrade");
    } else if (techId === "tech_auto_xray") {
      state.autoRules.autoXrayEnabled = true;
      addLog("📡 已解锁【自动 X 光巡检仪】！按稀有度规则自动分流，发现疑似圣玉将强制拦截！", "upgrade");
      recordMilestoneEvent("tech_auto_xray", "解锁自动X光巡检仪");
    } else if (techId === "tech_polish_tier") {
      var pCfg = getPolishTierCfg(newLv);
      addLog("✨ 加工抛光台升级至【" + pCfg.name + "】！", "upgrade");
      recordMilestoneEvent("polish_lv" + newLv, "加工台升级：" + pCfg.name);
      if (newLv === 1) {
        populateOrders(false);
        addLog("📜 【收藏家悬赏订单】已开放！交付成品可赚取高额溢价与银行信用分。", "milestone");
      }
    } else if (techId === "tech_cosmic_cutter") {
      addLog("⚡ 【破界星刃切割法则】Lv." + newLv + " 就绪！切石 DPS ×" + getCosmicCutterDpsMult() + "，多切期望 +" + Math.round(getCosmicCutterMultiCutAdd() * 100) + "%！", "upgrade");
    } else if (techId === "tech_reality_luck") {
      addLog("🔮 【造化点金因果改写】Lv." + newLv + " 就绪！太初圣玉发现率 ×" + getRealityGemProbMult() + "，切石 " + Math.round(getRealityTransmuteChance() * 100) + "% 概率废料点化为 R3 珍玉！", "upgrade");
    } else if (techId === "tech_mind_empire") {
      addLog("🏛️ 【通灵星际金融帝国】Lv." + newLv + " 就绪！地球总部秒产 ×" + getMindEmpireHqMult() + "，悬赏订单奖励 +" + Math.round(getMindEmpireOrderBonus() * 100) + "%！", "upgrade");
    } else {
      addLog("🔬 研发完成：【" + tech.name + "】Lv." + newLv, "upgrade");
      if (String(techId).indexOf("lic_") === 0) {
        recordMilestoneEvent(techId, "解锁牌照：" + tech.name);
      }
    }

    if (state.era >= 2) {
      state.earthHqPerSec = computeEarthHqPerSec();
    }
    state.bankYieldPerSec = computeBankYieldPerSec();
    if (state.era >= 3) {
      state.spaceStationPerSec = computeSpaceStationPerSec();
    }

    emit("sound", { sfx: "upgrade" });
    emit("stateChange", state);
    save();
    return true;
  }

  // ---------------------------------------------------------------------------
  // Stone Truth Rolling (Weight Bias, Red-Eye Pity, Space Gem & Six-Gem Pity)
  // ---------------------------------------------------------------------------
  function hasPendingGemInSlots(gemId) {
    var i;
    for (i = 0; i < state.windowSlots.length; i++) {
      var ws = state.windowSlots[i];
      if (ws && ws.truth && ws.truth.gemId === gemId) return true;
    }
    for (i = 0; i < state.cutSlots.length; i++) {
      var cs = state.cutSlots[i];
      if (cs && cs.stoneId && cs.truth && cs.truth.gemId === gemId) return true;
    }
    return false;
  }

  function stripPendingGemFromSlots(gemId) {
    var i;
    for (i = 0; i < state.windowSlots.length; i++) {
      var ws = state.windowSlots[i];
      if (ws && ws.truth && ws.truth.gemId === gemId) {
        ws.truth.gemId = null;
        ws.truth.isSuspectedGem = false;
      }
    }
    for (i = 0; i < state.cutSlots.length; i++) {
      var cs = state.cutSlots[i];
      if (cs && cs.stoneId && cs.truth && cs.truth.gemId === gemId) {
        cs.truth.gemId = null;
        cs.truth.isSuspectedGem = false;
      }
    }
  }

  function pickWeightedDrop(drops) {
    var total = 0;
    var i;
    for (i = 0; i < drops.length; i++) {
      total += Math.max(0, Number(drops[i].weight) || 0);
    }
    if (total <= 0) return drops[0];
    var r = Math.random() * total;
    for (i = 0; i < drops.length; i++) {
      r -= Math.max(0, Number(drops[i].weight) || 0);
      if (r <= 0) return drops[i];
    }
    return drops[drops.length - 1];
  }

  function rollDropKg(drop) {
    if (!drop || (drop.maxKg || 0) <= 0) return 0;
    var biasLv = getTechLv("tech_weight_bias");
    var u = Math.pow(Math.random(), 1 / (1 + biasLv * 0.10));
    return round2((drop.minKg || 0) + ((drop.maxKg || 0) - (drop.minKg || 0)) * u);
  }

  function rollStoneTruth(stoneCfg) {
    var drops = stoneCfg.drops || [];
    var isSuspectedGem = false;
    var gemId = null;

    // 1. Guaranteed Space Gem Easter Egg on T8 after buying ms_3
    if (
      stoneCfg.tier === 8 &&
      state.guaranteedSpaceGemNextT8 &&
      !state.gems.gem_space &&
      !hasPendingGemInSlots("gem_space")
    ) {
      gemId = "gem_space";
      isSuspectedGem = true;
    } else if (stoneCfg.tier >= 9 && stoneCfg.tier <= 13) {
      // 2. Era 2 Cosmic T9~T13 Six-Gem Soft Pity (T9=gem_time, T10=gem_power, T11=gem_reality, T12=gem_mind, T13=gem_soul)
      var allGems = D().SIX_GEMS || [];
      var targetGem = null;
      for (var g = 0; g < allGems.length; g++) {
        if (
          allGems[g].stoneTier === stoneCfg.tier &&
          !state.gems[allGems[g].id] &&
          !hasPendingGemInSlots(allGems[g].id)
        ) {
          targetGem = allGems[g];
          break;
        }
      }
      if (targetGem) {
        var pityCount = state.gemPityCounts[targetGem.id] || 0;
        var baseProb = Number(targetGem.baseProb) || 0.003;
        var pityStart = Number(targetGem.pityStart) || 55;
        var xrayLv = getTechLv("tech_xray_speed");
        var pityStep = (Number(targetGem.pityStep) || 0.0015) * (1 + 0.15 * xrayLv);
        var prob = baseProb + Math.max(0, pityCount - pityStart) * pityStep;
        if (state.milestones && state.milestones.ms_5) {
          prob *= 1.4;
        }
        prob *= getRealityGemProbMult();
        prob = Math.min(1.0, prob);
        if (Math.random() < prob) {
          gemId = targetGem.id;
          isSuspectedGem = true;
        } else {
          state.gemPityCounts[targetGem.id] = pityCount + 1;
          // ~4% fake high-energy decoy signal before X-ray Lv2+ upgrades for suspense
          if (xrayLv < 2 && Math.random() < 0.04) {
            isSuspectedGem = true;
          }
        }
      }
    }

    // 3. Drop table selection (with Red-Eye pity removing R0/R1)
    var candidateDrops = drops;
    if (gemId) {
      var bestDrop = drops[drops.length - 1];
      for (var b = 0; b < drops.length; b++) {
        if ((drops[b].rarityRank || 0) >= (bestDrop.rarityRank || 0)) {
          bestDrop = drops[b];
        }
      }
      candidateDrops = [bestDrop];
    } else if (isSuspectedGem) {
      var highDrops = drops.filter(function (d) { return (d.rarityRank || 0) >= 3; });
      if (highDrops.length) candidateDrops = highDrops;
    } else if (state.redEye && state.redEye.active && state.redEye.pityLeft > 0) {
      var goodDrops = drops.filter(function (d) { return (d.rarityRank || 0) >= 2; });
      if (goodDrops.length) {
        candidateDrops = goodDrops;
        state.redEye.pityLeft -= 1;
      }
    }

    var drop = pickWeightedDrop(candidateDrops);
    var kg = rollDropKg(drop);
    var baseValue = round2(kg * (drop.unitValue || 0));

    var truth = {
      dropId: drop.id,
      name: drop.name,
      rarityRank: drop.rarityRank || 0,
      kg: kg,
      baseValue: baseValue,
      sprite: drop.sprite || "Art/Jades/drop_empty",
      color: drop.color || "#22C55E",
      isSuspectedGem: isSuspectedGem,
      gemId: gemId
    };

    if (gemId) {
      var gemCfg = getGemCfg(gemId);
      truth.name = (gemCfg && gemCfg.name) || truth.name;
      truth.color = (gemCfg && gemCfg.color) || "#F472B6";
      truth.rarityRank = 6;
      truth.kg = Math.max(1.0, kg);
      truth.baseValue = Math.max(baseValue, stoneCfg.price * 5);
    }

    return truth;
  }

  // ---------------------------------------------------------------------------
  // Left Station: Windowing & X-Ray
  // ---------------------------------------------------------------------------
  function buildClueObj(rankHint, isAlien) {
    if (rankHint >= 6) {
      return { color: "#F472B6", label: "★ 太初七彩异光", rankHint: 6 };
    }
    if (rankHint === 5) {
      return isAlien
        ? { color: "#E879F9", label: "R5 奇点虹光", rankHint: 5 }
        : { color: "#F59E0B", label: "R5 紫金星辉", rankHint: 5 };
    }
    if (rankHint === 4) {
      return isAlien
        ? { color: "#A855F7", label: "R4 深空星核紫", rankHint: 4 }
        : { color: "#10B981", label: "R4 满色帝王翠", rankHint: 4 };
    }
    if (rankHint === 3) {
      return isAlien
        ? { color: "#38BDF8", label: "R3 冰蓝异晶脉", rankHint: 3 }
        : { color: "#22C55E", label: "R3 冰种阳绿", rankHint: 3 };
    }
    if (rankHint === 2) {
      return { color: "#86EFAC", label: "R2 淡青水色", rankHint: 2 };
    }
    if (rankHint === 1) {
      return { color: "#9CA3AF", label: "R1 灰渣石棉", rankHint: 1 };
    }
    return { color: "#6B7280", label: "R0 白石死皮", rankHint: 0 };
  }

  function clueRankScore(rankHint) {
    if (rankHint >= 5) return 1.12;
    if (rankHint === 4) return 0.96;
    if (rankHint === 3) return 0.78;
    if (rankHint === 2) return 0.50;
    return 0.0;
  }

  function recomputeWindowValuation(slot, stoneCfg) {
    var range = getStoneRange(stoneCfg);
    var p = Math.min(0.85, (slot.infoPct || 0) / 100);
    var shrink = Math.pow(1 - p, 1.35);

    var trueVal = (slot.truth.baseValue || 0) * (slot.weightPenalty || 1.0);
    var avgRank = 1;
    if (slot.clues && slot.clues.length) {
      var sumRank = 0;
      for (var i = 0; i < slot.clues.length; i++) {
        sumRank += slot.clues[i].rankHint;
      }
      avgRank = sumRank / slot.clues.length;
    }
    var clueExpectedVal = estimateValueForRank(stoneCfg, avgRank) * (slot.weightPenalty || 1.0);
    var truthTrust = Math.min(1.0, (slot.infoPct || 0) / 50);
    var center = truthTrust * trueVal + (1 - truthTrust) * clueExpectedVal;
    var halfSpan = (range.maxVal - range.minVal) * 0.5 * shrink;

    slot.estMin = Math.max(range.minVal, round2(center - halfSpan));
    slot.estMax = Math.min(range.maxVal, round2(center + halfSpan));
    if (slot.estMax < slot.estMin) slot.estMax = slot.estMin;

    // Dynamic semi-open offer for multi-window mode
    var haggle = 0.015 * getTechLv("tech_semi_haggle");
    var grayRatio = (stoneCfg.semiGrayRatio || 0.52) + haggle;
    var greenRatio = (stoneCfg.semiGreenRatio || 1.32) + haggle * 2;

    var weightedSum = 0;
    var weightTotal = 0;
    for (var j = 0; j < slot.clues.length; j++) {
      var w = j === slot.clues.length - 1 ? 1.35 : 1.0;
      weightedSum += clueRankScore(slot.clues[j].rankHint) * w;
      weightTotal += w;
    }
    var score = weightTotal > 0 ? weightedSum / weightTotal : 0;
    var offerRatio = grayRatio + (greenRatio - grayRatio) * clamp(score, 0, 1.15);

    if (score < 0.35 && slot.windowsOpened > 2) {
      var decay = Math.max(0.82, 1 - (slot.windowsOpened - 2) * 0.04);
      offerRatio *= decay;
    }

    slot.semiOffer = round2(stoneCfg.price * offerRatio * (slot.weightPenalty || 1.0));
  }

  function buyStoneToWindow(stoneId) {
    markManualInteraction();
    var targetId = stoneId || state.selectedStoneId;
    var stoneCfg = getStoneCfg(targetId);
    if (!stoneCfg || !isStoneUnlocked(targetId)) return false;

    var activeCount = getActiveWindowSlots();
    var freeIdx = -1;
    for (var i = 0; i < activeCount; i++) {
      if (!state.windowSlots[i]) {
        freeIdx = i;
        break;
      }
    }
    if (freeIdx === -1) return false;

    var buyPrice = getStoneDiscountedPrice(targetId);
    if (state.cash < buyPrice || state.cash < 0) return false;

    state.cash = round2(state.cash - buyPrice);
    var truth = rollStoneTruth(stoneCfg);
    var range = getStoneRange(stoneCfg);
    var mode = state.gems.gem_space && state.windowStationMode === "xray" ? "xray" : "window";
    var curStep = Math.max(5, getWindowInfoStep());
    var patchCount = Math.max(2, Math.ceil(100 / curStep));
    var patchOrder = [];
    for (var pi = 0; pi < patchCount; pi++) patchOrder.push(pi);
    for (var ps = patchOrder.length - 1; ps > 0; ps--) {
      var sw = Math.floor(Math.random() * (ps + 1));
      var tmpP = patchOrder[ps];
      patchOrder[ps] = patchOrder[sw];
      patchOrder[sw] = tmpP;
    }

    state.windowSlots[freeIdx] = {
      uid: nextUid("ws"),
      stoneId: stoneCfg.id,
      tier: stoneCfg.tier,
      buyPrice: buyPrice,
      truth: truth,
      mode: mode,
      windowsOpened: 0,
      infoPct: 0,
      progress: 0,
      working: false,
      clues: [],
      patchCount: patchCount,
      patchOrder: patchOrder,
      openedPatches: [],
      activePatchIdx: patchOrder[0],
      estMin: range.minVal,
      estMax: range.maxVal,
      semiOffer: round2(buyPrice * 0.85),
      weightPenalty: 1.0,
      xrayDone: false,
      xrayResult: null,
      lockedManual: false,
      gemIntercepted: false
    };

    emit("sound", { sfx: "buy" });
    emit("stateChange", state);
    return true;
  }

  function startWindowOpen(slotIdx) {
    markManualInteraction();
    if (slotIdx < 0 || slotIdx >= getActiveWindowSlots()) return false;
    var slot = state.windowSlots[slotIdx];
    if (!slot || slot.working) return false;

    if (slot.mode === "xray") {
      if (!state.gems.gem_space) {
        slot.mode = "window";
      } else if (slot.xrayDone) {
        return false;
      }
    } else {
      if (slot.infoPct >= 100) return false;
    }

    slot.working = true;
    slot.progress = 0;
    emit("sound", { sfx: slot.mode === "xray" ? "xray_start" : "window_start" });
    emit("stateChange", state);
    return true;
  }

  function completeWindowAction(slotIdx) {
    var slot = state.windowSlots[slotIdx];
    if (!slot) return;
    var stoneCfg = getStoneCfg(slot.stoneId);
    if (!stoneCfg) return;

    slot.progress = 0;
    slot.working = false;

    if (slot.mode === "xray") {
      slot.xrayDone = true;
      slot.infoPct = 100;
      var haggle = 0.015 * getTechLv("tech_semi_haggle");
      var wPen = slot.weightPenalty || 1.0;
      var trueBaseVal = round2((slot.truth.baseValue || 0) * wPen);
      var mvValMult = getMultiverseGlobalValueMult() * getRarityValueMult(slot.truth.rarityRank || 0);
      var effTrueVal = round2(trueBaseVal * mvValMult);
      var inInverted = isUniverseActive("univ_3");

      if (slot.truth.isSuspectedGem || slot.truth.gemId) {
        slot.xrayResult = "gem_alert";
        slot.gemIntercepted = true;
        slot.estMin = round2(Math.max(effTrueVal * 1.10, slot.buyPrice * 2.5));
        slot.estMax = round2(Math.max(effTrueVal * 3.0, slot.buyPrice * 10.0));
        slot.semiOffer = round2(Math.max(effTrueVal * 1.15, stoneCfg.price * 1.5));
        slot.clues.push({ color: "#F472B6", label: "⚠️ X光：疑似太初圣玉！", rankHint: 6 });

        addLog("⚠️ X光透视捕获七彩高能异象！自动流转已紧急拦截，请亲手送切开箱！", "gem");
        emit("windowDone", { slotIdx: slotIdx, slot: slot, isXray: true });
        emit("gemIntercept", { slotIdx: slotIdx, slot: slot });
        emit("sound", { sfx: "gem_alert" });
      } else if (inInverted && slot.truth.rarityRank === 1) {
        slot.xrayResult = "jade";
        slot.estMin = round2(effTrueVal * 0.94);
        slot.estMax = round2(effTrueVal * 1.06);
        slot.semiOffer = round2(effTrueVal * (0.86 + haggle));
        slot.clues.push({
          color: "#A3E635",
          label: "💎 X光：R1【倒置至宝×120】" + slot.truth.name + " (" + (slot.truth.kg || 0).toFixed(2) + "kg)",
          rankHint: 5
        });

        emit("windowDone", { slotIdx: slotIdx, slot: slot, isXray: true });
        emit("sound", { sfx: "xray_done" });
      } else if (inInverted && slot.truth.rarityRank >= 4) {
        slot.xrayResult = "junk";
        slot.estMin = round2(effTrueVal * 0.90);
        slot.estMax = round2(effTrueVal * 1.10);
        slot.semiOffer = round2(Math.max(effTrueVal * 0.95, stoneCfg.price * ((stoneCfg.semiGrayRatio || 0.50) + haggle) * wPen));
        slot.clues.push({
          color: "#94A3B8",
          label: "📉 X光：R" + slot.truth.rarityRank + " 倒置贬值货(×0.2) (" + (slot.truth.kg || 0).toFixed(2) + "kg)",
          rankHint: 1
        });

        emit("windowDone", { slotIdx: slotIdx, slot: slot, isXray: true });
        emit("sound", { sfx: "xray_done" });
      } else if (slot.truth.rarityRank <= 1) {
        slot.xrayResult = "junk";
        slot.estMin = round2(effTrueVal * 0.90);
        slot.estMax = round2(effTrueVal * 1.10);
        slot.semiOffer = round2(Math.max(effTrueVal * 0.85, stoneCfg.price * ((stoneCfg.semiGrayRatio || 0.50) + haggle) * wPen));
        slot.clues.push({
          color: "#9CA3AF",
          label: "X光：R" + slot.truth.rarityRank + " 内部废渣 (" + (slot.truth.kg || 0).toFixed(2) + "kg)",
          rankHint: slot.truth.rarityRank
        });

        emit("windowDone", { slotIdx: slotIdx, slot: slot, isXray: true });
        emit("sound", { sfx: "xray_done" });
      } else {
        slot.xrayResult = "jade";
        slot.estMin = round2(effTrueVal * 0.94);
        slot.estMax = round2(effTrueVal * 1.06);
        slot.semiOffer = round2(effTrueVal * (0.86 + haggle));
        slot.clues.push({
          color: slot.truth.color || "#22C55E",
          label: "X光：R" + slot.truth.rarityRank + " " + slot.truth.name + " (" + (slot.truth.kg || 0).toFixed(2) + "kg)",
          rankHint: slot.truth.rarityRank
        });

        emit("windowDone", { slotIdx: slotIdx, slot: slot, isXray: true });
        emit("sound", { sfx: "xray_done" });
      }
      return;
    }

    // Standard Multi-Windowing
    slot.windowsOpened += 1;
    var step = getWindowInfoStep();
    slot.infoPct = Math.min(100, slot.infoPct + step);

    // Over-window weight penalty from 5th window onward
    if (slot.windowsOpened >= 5) {
      var pen = stoneCfg.overRubPenalty !== undefined ? Number(stoneCfg.overRubPenalty) : (slot.tier >= 5 ? 0.05 : 0.04);
      var penaltyFactor = Math.max(0.5, 1 - pen);
      slot.weightPenalty = round4(slot.weightPenalty * penaltyFactor);
    }

    // Realistic flip probability decaying sharply with each window
    var flipBase = stoneCfg.flipW1 !== undefined ? stoneCfg.flipW1 : 0.12;
    var flipProb = flipBase * Math.pow(0.45, slot.windowsOpened - 1);
    var trueRank = slot.truth.rarityRank;
    var shownRank = trueRank;

    if (trueRank <= 5) {
      if (Math.random() < flipProb) {
        if (trueRank <= 1) {
          shownRank = Math.random() < 0.72 ? 2 : 3;
        } else {
          shownRank = 1;
        }
      } else if (slot.windowsOpened === 1 && Math.random() < 0.25) {
        if (trueRank >= 3) {
          shownRank = clamp(trueRank + (Math.random() < 0.5 ? -1 : 1), 2, 5);
        }
      }
    }

    var clue = buildClueObj(shownRank, !!stoneCfg.isAlien || slot.tier >= 7);
    slot.clues.push(clue);

    // Reveal 1 (or remaining if 100%) random irregular crust patch on the stone!
    if (!Array.isArray(slot.openedPatches)) slot.openedPatches = [];
    if (!slot.patchCount || !Array.isArray(slot.patchOrder) || slot.patchOrder.length !== slot.patchCount) {
      slot.patchCount = Math.max(2, Math.ceil(100 / Math.max(5, step)));
      slot.patchOrder = [];
      for (var pi = 0; pi < slot.patchCount; pi++) slot.patchOrder.push(pi);
      for (var ps = slot.patchOrder.length - 1; ps > 0; ps--) {
        var sw = Math.floor(Math.random() * (ps + 1));
        var tp = slot.patchOrder[ps];
        slot.patchOrder[ps] = slot.patchOrder[sw];
        slot.patchOrder[sw] = tp;
      }
    }
    var targetReveal = slot.infoPct >= 100
      ? slot.patchCount
      : Math.min(slot.patchCount, slot.openedPatches.length + 1);
    while (slot.openedPatches.length < targetReveal) {
      var nextIdx = slot.patchOrder[slot.openedPatches.length];
      if (nextIdx === undefined) break;
      slot.openedPatches.push({
        patchIdx: nextIdx,
        color: clue.color,
        rankHint: clue.rankHint,
        label: clue.label
      });
    }
    slot.activePatchIdx = slot.openedPatches.length < slot.patchOrder.length
      ? slot.patchOrder[slot.openedPatches.length]
      : slot.patchOrder[slot.patchOrder.length - 1];

    recomputeWindowValuation(slot, stoneCfg);

    emit("windowDone", { slotIdx: slotIdx, slot: slot, isXray: false, clue: clue });
    emit("sound", { sfx: shownRank >= 3 ? "window_green" : "window_gray" });
  }

  function toggleLockWindowSlot(slotIdx) {
    markManualInteraction();
    if (slotIdx < 0 || slotIdx >= state.windowSlots.length) return false;
    var slot = state.windowSlots[slotIdx];
    if (!slot) return false;
    slot.lockedManual = !slot.lockedManual;
    emit("stateChange", state);
    return slot.lockedManual;
  }

  function sellSemiOpen(slotIdx) {
    markManualInteraction();
    if (slotIdx < 0 || slotIdx >= state.windowSlots.length) return 0;
    var slot = state.windowSlots[slotIdx];
    if (!slot) return 0;

    var offer = round2(slot.semiOffer || slot.buyPrice * 0.85);
    addCash(offer, true);
    var stoneCfg = getStoneCfg(slot.stoneId);
    var name = stoneCfg ? stoneCfg.name : slot.stoneId;

    state.windowSlots[slotIdx] = null;
    if (offer >= slot.buyPrice) {
      addLog("💰 半明料出手【" + name + "】获 " + fmtCash(offer) + "（落袋为安）", "profit");
    } else {
      addLog("✂️ 半明料止损【" + name + "】回血 " + fmtCash(offer), "info");
    }
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    return offer;
  }

  function sendWindowToCutter(slotIdx) {
    markManualInteraction();
    if (slotIdx < 0 || slotIdx >= state.windowSlots.length) return false;
    var slot = state.windowSlots[slotIdx];
    if (!slot) return false;

    var activeCut = getActiveCutSlots();
    var freeCutIdx = -1;
    for (var i = 0; i < activeCut; i++) {
      if (state.cutSlots[i] && !state.cutSlots[i].stoneId) {
        freeCutIdx = i;
        break;
      }
    }
    if (freeCutIdx === -1) return false;

    var stoneCfg = getStoneCfg(slot.stoneId);
    if (!stoneCfg) return false;

    var cs = state.cutSlots[freeCutIdx];
    cs.uid = slot.uid;
    cs.stoneId = slot.stoneId;
    cs.tier = slot.tier;
    cs.buyPrice = slot.buyPrice;
    cs.truth = slot.truth;
    cs.weightPenalty = slot.weightPenalty || 1.0;
    cs.hpMax = stoneCfg.cutWork || 10;
    cs.hpCur = cs.hpMax;
    cs.transitDuration = 1.0;
    cs.transitRemaining = 1.0;
    cs.transitFromLane = slotIdx;
    cs.transitPatchCount = slot.patchCount || Math.max(2, Math.ceil(100 / Math.max(5, getWindowInfoStep())));
    cs.transitOpenedPatches = Array.isArray(slot.openedPatches) ? slot.openedPatches.slice() : [];
    cs.transitXrayDone = !!slot.xrayDone;
    cs.transitColor = (slot.truth && slot.truth.color) || "#34d399";

    state.windowSlots[slotIdx] = null;
    emit("pipelineTransit", {
      kind: "belt1",
      fromLane: slotIdx,
      toLane: freeCutIdx,
      stoneId: slot.stoneId,
      tier: slot.tier,
      opened: (slot.windowsOpened || 0) > 0 || !!slot.xrayDone,
      color: cs.transitColor,
      duration: 1.0
    });
    emit("sound", { sfx: "transfer" });
    emit("stateChange", state);
    return true;
  }

  function setWindowStationMode(mode) {
    markManualInteraction();
    if (mode !== "window" && mode !== "xray") return false;
    if (mode === "xray" && !state.gems.gem_space) return false;
    state.windowStationMode = mode;

    for (var i = 0; i < state.windowSlots.length; i++) {
      var ws = state.windowSlots[i];
      if (!ws || ws.xrayDone) continue;
      if (ws.mode !== mode) {
        if (ws.working) {
          ws.working = false;
          ws.progress = 0;
        }
        ws.mode = mode;
      }
    }
    emit("stateChange", state);
    return true;
  }

  // ---------------------------------------------------------------------------
  // Middle Station: Wire Cutter & Raw Tray
  // ---------------------------------------------------------------------------
  function setCutterHoldBoost(slotIdx, isHolding) {
    if (isHolding) markManualInteraction();
    if (slotIdx < 0 || slotIdx >= state.cutSlots.length) return;
    var cs = state.cutSlots[slotIdx];
    if (!cs) return;
    cs.holdingBoost = !!isHolding;
  }

  function boostCutterPulse(slotIdx, sec) {
    markManualInteraction();
    var dur = clamp(Number(sec) || 3.0, 0.5, 8.0);
    if (slotIdx === -1 || slotIdx === undefined || slotIdx === null) {
      var activeCut = getActiveCutSlots();
      var boosted = 0;
      for (var i = 0; i < activeCut; i++) {
        var c = state.cutSlots[i];
        if (c && c.stoneId && c.durability > 0) {
          c.manualBoostPulseSec = Math.max(c.manualBoostPulseSec || 0, dur);
          boosted += 1;
        }
      }
      if (boosted > 0) emit("stateChange", state);
      return boosted > 0;
    }
    if (slotIdx < 0 || slotIdx >= state.cutSlots.length) return false;
    var cs = state.cutSlots[slotIdx];
    if (!cs || !cs.stoneId || cs.durability <= 0) return false;
    cs.manualBoostPulseSec = Math.max(cs.manualBoostPulseSec || 0, dur);
    emit("stateChange", state);
    return true;
  }

  function manualRepairCutter(slotIdx) {
    markManualInteraction();
    if (slotIdx < 0 || slotIdx >= getActiveCutSlots()) return false;
    var cs = state.cutSlots[slotIdx];
    if (!cs || cs.durability >= cs.maxDurability) return false;

    // Manual repair click immediately finishes cooling/wire swap (instant hands-on reward!)
    cs.durability = cs.maxDurability;
    cs.repairing = false;
    cs.repairProg = 0;
    emit("sound", { sfx: "repair_done" });
    emit("stateChange", state);
    return true;
  }

  function pushRawItemToTray(item) {
    var maxTray = getMaxRawTray();
    if (state.rawTray.length < maxTray) {
      state.rawTray.push(item);
      return true;
    }

    // Overflow protection: auto-sell lowest value item so cutter NEVER deadlocks
    var lowestIdx = -1;
    var lowestVal = Infinity;
    for (var i = 0; i < state.rawTray.length; i++) {
      var v = getRawItemLiveValue(state.rawTray[i]);
      if (v < lowestVal) {
        lowestVal = v;
        lowestIdx = i;
      }
    }
    var newVal = getRawItemLiveValue(item);
    if (lowestIdx !== -1 && lowestVal < newVal) {
      var evicted = state.rawTray.splice(lowestIdx, 1)[0];
      addCash(lowestVal, true);
      state.rawTray.push(item);
      addLog("📦 托盘已满，自动变现【" + evicted.name + "】(" + fmtCash(lowestVal) + ")腾出空位。", "info");
    } else {
      addCash(newVal, true);
      addLog("📦 托盘已满，新切出【" + item.name + "】直接变现 " + fmtCash(newVal) + "。", "info");
    }
    return false;
  }

  function updateCodex(dropId, kg, val) {
    if (!dropId) return;
    var entry = state.codex[dropId];
    if (!entry) {
      state.codex[dropId] = { count: 1, bestKg: kg, bestVal: val };
    } else {
      entry.count += 1;
      if (kg > entry.bestKg) entry.bestKg = kg;
      if (val > entry.bestVal) entry.bestVal = val;
    }
  }

  function transmuteJunkToR3(truth, stoneCfg) {
    var drops = (stoneCfg && stoneCfg.drops) || [];
    var targetDrop = null;
    for (var i = 0; i < drops.length; i++) {
      if ((drops[i].rarityRank || 0) === 3) {
        targetDrop = drops[i];
        break;
      }
    }
    if (!targetDrop) {
      for (var j = 0; j < drops.length; j++) {
        if ((drops[j].rarityRank || 0) >= 3) {
          targetDrop = drops[j];
          break;
        }
      }
    }
    if (!targetDrop) return false;
    var newKg = rollDropKg(targetDrop);
    if (newKg <= 0) newKg = Math.max(0.8, truth.kg || 1.0);
    truth.dropId = targetDrop.id;
    truth.name = targetDrop.name;
    truth.rarityRank = targetDrop.rarityRank || 3;
    truth.kg = newKg;
    truth.baseValue = round2(newKg * (targetDrop.unitValue || 0));
    truth.sprite = targetDrop.sprite || truth.sprite;
    truth.color = targetDrop.color || "#38BDF8";
    return true;
  }

  function transmuteHighToInvertedR1(truth, stoneCfg) {
    var drops = (stoneCfg && stoneCfg.drops) || [];
    var targetDrop = null;
    for (var i = 0; i < drops.length; i++) {
      if ((drops[i].rarityRank || 0) === 1) {
        targetDrop = drops[i];
        break;
      }
    }
    if (!targetDrop) return false;
    var newKg = rollDropKg(targetDrop);
    if (newKg <= 0) newKg = Math.max(0.9, truth.kg || 1.0);
    truth.dropId = targetDrop.id;
    truth.name = targetDrop.name;
    truth.rarityRank = 1;
    truth.kg = newKg;
    truth.baseValue = round2(newKg * (targetDrop.unitValue || 0));
    truth.sprite = targetDrop.sprite || truth.sprite;
    truth.color = targetDrop.color || "#A3E635";
    return true;
  }

  function completeCut(slotIdx) {
    var cs = state.cutSlots[slotIdx];
    if (!cs || !cs.stoneId) return;
    var stoneCfg = getStoneCfg(cs.stoneId);
    if (!stoneCfg) return;

    var cutterCfg = getCutterTierCfg(getTechLv("tech_cutter_tier"));
    var buyPrice = cs.buyPrice;
    var truth = cs.truth;
    var weightPenalty = cs.weightPenalty || 1.0;

    // Durability consumption (Tier 5 maintenanceFree or auto_coolant never wears down)
    cs.durability = Math.max(0, cs.durability - 1);
    if (getTechLv("tech_auto_coolant") >= 1 || cutterCfg.maintenanceFree) {
      cs.durability = cs.maxDurability;
    }

    // Companion materials (guaranteed drop; +50% with ms_6)
    var matQty = randInt(stoneCfg.matMin || 1, stoneCfg.matMax || 2);
    if (state.milestones && state.milestones.ms_6) {
      matQty = Math.round(matQty * 1.5);
    }
    if (stoneCfg.materialId) {
      state.materials[stoneCfg.materialId] = (state.materials[stoneCfg.materialId] || 0) + matQty;
    }

    // Clear stone from cutter slot now (and ALWAYS clear manual hold so releasing after a cut never sticks!)
    cs.uid = null;
    cs.stoneId = null;
    cs.tier = 0;
    cs.buyPrice = 0;
    cs.truth = null;
    cs.weightPenalty = 1.0;
    cs.hpMax = 0;
    cs.hpCur = 0;
    cs.holdingBoost = false;
    cs.manualBoostPulseSec = 0;
    cs.transitRemaining = 0;
    cs.transitOpenedPatches = null;

    // Check Six Gem acquisition!
    if (truth && truth.gemId && !state.gems[truth.gemId]) {
      var gemId = truth.gemId;
      var gemCfg = getGemCfg(gemId);
      state.gems[gemId] = true;
      state.gemPityCounts[gemId] = 0;
      state.redEye.lossStreak = 0;

      if (gemId === "gem_space") {
        state.guaranteedSpaceGemNextT8 = false;
        stripPendingGemFromSlots("gem_space");
        addLog(
          "🌌 震撼奇迹！【平平无奇的装饰品】骤然现出真容【造化六合星盘】——太初圣玉「洞玄·宙空玉」镶入首孔！已解锁手动 X 光透视与【迁升宇宙空间站】！",
          "gem"
        );
      } else {
        stripPendingGemFromSlots(gemId);
        addLog(
          "🌟 太初圣玉现世！「" + ((gemCfg && gemCfg.name) || gemId) + "」已永久镶入造化六合星盘！",
          "gem"
        );
        if (getOwnedGemCount() >= ((D().SIX_GEMS && D().SIX_GEMS.length) || 6)) {
          addLog("👑 六合太初原玉全数归位！前往里程碑激活【太初六合星盘·满槽共鸣】开启终极盛典！", "gem");
        }
      }

      recordMilestoneEvent("gem_" + gemId, "获得太初圣玉：" + ((gemCfg && gemCfg.name) || gemId));

      if (state.era >= 2) {
        state.earthHqPerSec = computeEarthHqPerSec();
      }
      emit("gemFound", {
        gemId: gemId,
        gem: gemCfg,
        stoneId: stoneCfg.id,
        slotIdx: slotIdx
      });
      emit("stoneCut", {
        slotIdx: slotIdx,
        stoneId: stoneCfg.id,
        tier: stoneCfg.tier,
        buyPrice: buyPrice,
        matId: stoneCfg.materialId,
        matQty: matQty,
        isGem: true,
        gemId: gemId,
        items: [],
        totalVal: 0
      });
      emit("sound", { sfx: "gem_found" });
      emit("stateChange", state);
      save();
      return;
    }

    // Cosmic Reality Law (or U3 Inverted Reality Law / U6 100% Gold-Touch)
    var transmuted = false;
    var transmuteChance = getRealityTransmuteChance();
    if (isUniverseActive("univ_3")) {
      if (truth && transmuteChance > 0 && truth.rarityRank >= 3 && Math.random() < transmuteChance) {
        if (transmuteHighToInvertedR1(truth, stoneCfg)) {
          transmuted = true;
          addLog("🔄【倒置点金法则】高品神玉逆转为至尊 R1【" + truth.name + "】(×120天价！)", "gem");
        }
      }
    } else if (isUniverseActive("univ_6")) {
      if (truth && truth.rarityRank >= 1 && truth.rarityRank <= 2) {
        if (transmuteJunkToR3(truth, stoneCfg)) {
          transmuted = true;
        }
      }
    } else if (truth && transmuteChance > 0 && truth.rarityRank === 1 && Math.random() < transmuteChance) {
      if (transmuteJunkToR3(truth, stoneCfg)) {
        transmuted = true;
        addLog("✨【造化·点金法则】触发！废料凭空改写为 R3【" + truth.name + "】(" + truth.kg + "kg)！", "gem");
      }
    }

    // Track Era 3 universe cut progress
    if ((state.era || 1) >= 3 && state.multiverse) {
      var activeUniv = getActiveUniverseId();
      if (activeUniv && (!stoneCfg.universeId || stoneCfg.universeId === activeUniv)) {
        if (!state.multiverse.cutsByUniverse) state.multiverse.cutsByUniverse = {};
        state.multiverse.cutsByUniverse[activeUniv] = (state.multiverse.cutsByUniverse[activeUniv] || 0) + 1;
      }
    }

    // U1 Crimson Gambler / U2 Time Compound / U6 Finale Burst Multiplier
    var crimsonBurstMult = 1.0;
    if (isUniverseActive("univ_1")) {
      var rBurst = Math.random();
      crimsonBurstMult = rBurst < 0.35 ? 6.0 : (rBurst < 0.70 ? 3.0 : 2.0);
    } else if (isUniverseActive("univ_2")) {
      crimsonBurstMult = 2.0;
    } else if (isUniverseActive("univ_6")) {
      var rBurst6 = Math.random();
      crimsonBurstMult = rBurst6 < 0.40 ? 8.0 : (rBurst6 < 0.75 ? 5.0 : 3.0);
    }

    // Normal Raw Jade Output(s)
    var createdItems = [];
    var totalLiveVal = 0;
    var isMirrorFission = isUniverseActive("univ_5") || isUniverseActive("univ_6");

    if (truth && truth.rarityRank > 0 && truth.kg > 0) {
      // Multi-cut roll (or U5 Mirror Fission 8~16 full pieces / U6 Finale 4~8 full pieces)
      var pieceCount = 1;
      if (isUniverseActive("univ_5")) {
        pieceCount = randInt(8, 16);
      } else if (isUniverseActive("univ_6")) {
        pieceCount = randInt(4, 8);
      } else {
        var rawMulti = Number(cutterCfg.multiCutBonus);
        var baseMulti = rawMulti >= 1.0 ? rawMulti : (1.0 + Math.max(0, rawMulti || 0));
        var totalMulti = baseMulti + getCosmicCutterMultiCutAdd() + (isUniverseConquered("univ_5") ? 3 : 0);
        pieceCount = Math.floor(totalMulti) + (Math.random() < (totalMulti % 1) ? 1 : 0);
        if (pieceCount < 1) pieceCount = 1;
      }

      var baseKg = round2(truth.kg * weightPenalty);
      var baseUnit = truth.kg > 0 ? truth.baseValue / truth.kg : 0;

      for (var p = 0; p < pieceCount; p++) {
        var pieceKg = (p === 0 || isMirrorFission)
          ? baseKg
          : Math.max(0.10, round2(baseKg * (0.28 + Math.random() * 0.14)));
        var pieceBaseVal = round2(pieceKg * baseUnit * crimsonBurstMult);
        var rawItem = {
          uid: nextUid("raw"),
          stoneId: stoneCfg.id,
          tier: stoneCfg.tier,
          dropId: truth.dropId,
          name: truth.name,
          rarityRank: truth.rarityRank,
          kg: pieceKg,
          baseValue: pieceBaseVal,
          sprite: truth.sprite,
          color: (isUniverseActive("univ_3") && truth.rarityRank === 1) ? "#A3E635" : truth.color,
          isGem: false,
          gemId: null
        };
        createdItems.push(rawItem);
        var lv = getRawItemLiveValue(rawItem);
        totalLiveVal = round2(totalLiveVal + lv);
        updateCodex(truth.dropId, pieceKg, lv);
      }

      if (isUniverseActive("univ_3") && truth.rarityRank === 1 && state.multiverse) {
        state.multiverse.invertedR1Count = (state.multiverse.invertedR1Count || 0) + createdItems.length;
      }
      if (isUniverseActive("univ_5") && state.multiverse) {
        state.multiverse.mirrorPieces = (state.multiverse.mirrorPieces || 0) + createdItems.length;
      }

      // Route pieces strictly honoring player's Auto-Sell R-level threshold (NEVER bypass when polish station locked!)
      var rawAutoSellUnlocked = getTechLv("tech_auto_sell") >= 1 || getTechLv("tech_smart_filter") >= 1;
      var autoPolishOn = isAutoPolishActive();
      var sellBelow = getAutoSellRawBelowRank();
      if (!Array.isArray(state.inTransitRaw)) state.inTransitRaw = [];

      var firstEmittedBelt2 = false;
      for (var k = 0; k < createdItems.length; k++) {
        var it = createdItems[k];
        var shouldSellRaw = rawAutoSellUnlocked && sellBelow >= 2 && (it.rarityRank || 0) < sellBelow;
        if (shouldSellRaw) {
          state.inTransitRaw.push({
            uid: it.uid,
            dest: "sell",
            fromLane: slotIdx,
            item: it,
            remaining: 1.0,
            duration: 1.0
          });
          if (!firstEmittedBelt2) {
            firstEmittedBelt2 = true;
            emit("pipelineTransit", {
              kind: "belt2",
              fromLane: slotIdx,
              toLane: slotIdx,
              dest: "sell",
              sprite: it.sprite,
              color: it.color,
              name: it.name,
              duration: 1.0
            });
          }
        } else if (autoPolishOn && tryAutoPolishRawItem(it, slotIdx)) {
          // Sent straight to any free polish slot along Belt 2 (1.0s physical transit lock!)
        } else {
          state.inTransitRaw.push({
            uid: it.uid,
            dest: "rawTray",
            fromLane: slotIdx,
            item: it,
            remaining: 1.0,
            duration: 1.0
          });
          if (!firstEmittedBelt2) {
            firstEmittedBelt2 = true;
            emit("pipelineTransit", {
              kind: "belt2",
              fromLane: slotIdx,
              toLane: slotIdx,
              dest: "rawTray",
              itemUid: it.uid,
              sprite: it.sprite,
              color: it.color,
              name: it.name,
              duration: 1.0
            });
          }
        }
      }
    } else if (truth) {
      updateCodex(truth.dropId, 0, 0);
    }

    // Track loss streak for Red Eye
    if (totalLiveVal < buyPrice * 0.72) {
      state.redEye.lossStreak = (state.redEye.lossStreak || 0) + 1;
      if (
        state.redEye.lossStreak >= 3 &&
        !state.redEye.active &&
        (state.redEye.cooldownSec || 0) <= 0
      ) {
        triggerRedEye("连垮破防！", false);
      }
    } else if (totalLiveVal >= buyPrice) {
      state.redEye.lossStreak = 0;
    }

    if (isUniverseActive("univ_5") && createdItems.length >= 8) {
      addLog(
        "🪞 空间镜像裂变！一刀炸出 " + createdItems.length + " 块完整【" + truth.name + "】，总估值 " + fmtCash(totalLiveVal) + "！",
        "gem"
      );
    } else if (crimsonBurstMult >= 6.0 && createdItems.length > 0) {
      addLog(
        "🎲【赌神天胡 ×" + crimsonBurstMult + "】爆切【" + truth.name + "】估值飙升至 " + fmtCash(totalLiveVal) + "！",
        "redeye"
      );
    } else if (isUniverseActive("univ_3") && truth && truth.rarityRank === 1 && createdItems.length > 0) {
      addLog(
        "🔄【倒置天价废渣 ×120】切出至尊 R1【" + truth.name + "】，估值 " + fmtCash(totalLiveVal) + "！",
        "profit"
      );
    } else if (createdItems.length > 1) {
      addLog(
        "⚡ 多线并切触发！一石切出 " + createdItems.length + " 片【" + truth.name + "】，毛料总估值 " + fmtCash(totalLiveVal) + "！",
        "profit"
      );
    } else if (createdItems.length === 1 && truth.rarityRank >= 4) {
      addLog(
        "💎 切涨暴出【" + truth.name + "】(" + createdItems[0].kg + "kg)，毛料估值 " + fmtCash(totalLiveVal) + "！",
        "profit"
      );
    } else if (createdItems.length === 0) {
      addLog("💨 切开【" + stoneCfg.name + "】空无一物，获得伴生材料 ×" + matQty + "。", "loss");
    }

    emit("stoneCut", {
      slotIdx: slotIdx,
      stoneId: stoneCfg.id,
      tier: stoneCfg.tier,
      buyPrice: buyPrice,
      matId: stoneCfg.materialId,
      matQty: matQty,
      isGem: false,
      gemId: null,
      items: createdItems,
      totalVal: totalLiveVal,
      isMultiCut: createdItems.length > 1,
      isEmpty: createdItems.length === 0,
      transmuted: transmuted,
      crimsonBurstMult: crimsonBurstMult
    });
    emit("sound", {
      sfx: createdItems.length === 0 ? "cut_empty" : (truth && (truth.rarityRank >= 4 || transmuted) ? "cut_jackpot" : "cut_done")
    });
    emit("stateChange", state);
  }

  function sellRawTrayItem(uid) {
    markManualInteraction();
    var idx = -1;
    for (var i = 0; i < state.rawTray.length; i++) {
      if (state.rawTray[i].uid === uid) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return 0;
    var item = state.rawTray.splice(idx, 1)[0];
    var earned = getRawItemLiveValue(item);
    addCash(earned, true);
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    return earned;
  }

  function sellAllRawTray() {
    markManualInteraction();
    if (!state.rawTray.length) return 0;
    var total = 0;
    for (var i = 0; i < state.rawTray.length; i++) {
      total = round2(total + getRawItemLiveValue(state.rawTray[i]));
    }
    var count = state.rawTray.length;
    state.rawTray = [];
    addCash(total, true);
    addLog("💵 一键变现 " + count + " 块原玉毛料，进账 " + fmtCash(total) + "。", "profit");
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    return total;
  }

  // ---------------------------------------------------------------------------
  // Right Station: Per-Slot Processing & Realistic Multi-Product Conservation
  // ---------------------------------------------------------------------------
  function getPolishSlotMode(slotIdx) {
    if (Array.isArray(state.polishSlotModes) && slotIdx >= 0 && slotIdx < state.polishSlotModes.length) {
      return state.polishSlotModes[slotIdx] === "fast" ? "fast" : "master";
    }
    return state.polishMode === "fast" ? "fast" : "master";
  }

  function setPolishSlotMode(slotIdx, mode) {
    markManualInteraction();
    if (slotIdx < 0 || slotIdx >= 3) return false;
    if (mode !== "fast" && mode !== "master") return false;
    if (!Array.isArray(state.polishSlotModes)) {
      state.polishSlotModes = ["master", "master", "master"];
    }
    state.polishSlotModes[slotIdx] = mode;
    state.polishMode = state.polishSlotModes[0];
    emit("stateChange", state);
    return true;
  }

  function setPolishMode(mode) {
    markManualInteraction();
    if (mode !== "fast" && mode !== "master") return;
    state.polishMode = mode;
    state.polishSlotModes = [mode, mode, mode];
    emit("stateChange", state);
  }

  function resolvePolishValueMult(tierCfg, stoneCfg) {
    var baseMult = Number(tierCfg.valueMult) || 1.18;
    if (stoneCfg && stoneCfg.isAlien && tierCfg.alienBonusMult) {
      var ab = Number(tierCfg.alienBonusMult);
      if (ab > baseMult) {
        return ab;
      }
      if (ab > 1.0 && ab < 2.0 && ab !== baseMult) {
        return baseMult * ab;
      }
      if (ab > 0 && ab < 1.0) {
        return baseMult + ab;
      }
    }
    return baseMult;
  }

  function computePolishJobParams(rawItem, mode) {
    var maxTier = Math.max(1, getMaxPolishTier());
    var stoneCfg = getStoneCfg(rawItem.stoneId);
    var basePolishSec = (stoneCfg && stoneCfg.polishSec) || 8.0;
    var maxTierCfg = getPolishTierCfg(maxTier);

    var jobMode = mode === "fast" ? "fast" : "master";
    var targetTier = maxTier;
    var timeScalar = 1.0;

    if (jobMode === "fast") {
      targetTier = maxTier >= 2 ? maxTier - 1 : 1;
      timeScalar = 0.65;
    }

    var baseDuration = basePolishSec * (maxTierCfg.timeMult || 1.0) * timeScalar;
    var minPolDur = isUniverseActive("univ_2") ? 0.75 : (isUniverseActive("univ_6") ? 1.00 : 0.90);
    var durationSec = round2(Math.max(minPolDur, baseDuration / getPolishSpeedMult()));

    return {
      mode: jobMode,
      maxTierAtStart: maxTier,
      targetPolishTier: targetTier,
      baseDurationSec: baseDuration,
      durationSec: durationSec
    };
  }

  function startPolishInSlot(slotIdx, rawItem, transitOpts) {
    var activeSlots = getActivePolishSlots();
    if (slotIdx < 0 || slotIdx >= activeSlots) return false;
    if (state.polishSlots[slotIdx]) return false;

    var mode = getPolishSlotMode(slotIdx);
    var params = computePolishJobParams(rawItem, mode);
    var tDur = transitOpts && transitOpts.duration ? Number(transitOpts.duration) : 0;
    state.polishSlots[slotIdx] = {
      uid: nextUid("pol"),
      rawItem: rawItem,
      mode: params.mode,
      progress: 0,
      baseDurationSec: params.baseDurationSec,
      durationSec: params.durationSec,
      maxTierAtStart: params.maxTierAtStart,
      targetPolishTier: params.targetPolishTier,
      transitKind: (transitOpts && transitOpts.kind) || null,
      transitDuration: tDur,
      transitRemaining: tDur,
      transitFromLane: transitOpts && transitOpts.fromLane != null ? transitOpts.fromLane : slotIdx,
      transitFromUid: (transitOpts && transitOpts.fromUid) || rawItem.uid,
      transitFromX: transitOpts && transitOpts.fromX != null ? transitOpts.fromX : null
    };
    return true;
  }

  function hasAnyActiveMasterPolishSlot() {
    var activeSlots = getActivePolishSlots();
    for (var i = 0; i < activeSlots; i++) {
      if (getPolishSlotMode(i) === "master") return true;
    }
    return false;
  }

  function getAutoSellRawBelowRank() {
    if (!state.autoRules) return 1;
    if (state.autoRules.autoSellRawBelowRank !== undefined) {
      return Number(state.autoRules.autoSellRawBelowRank);
    }
    if (state.autoRules.autoSellBelowRank !== undefined) {
      return Number(state.autoRules.autoSellBelowRank);
    }
    return 1;
  }

  function getMinRankFastPolish() {
    if (!state.autoRules) return 2;
    if (state.autoRules.minRankFastPolish !== undefined) {
      return Number(state.autoRules.minRankFastPolish);
    }
    return 2;
  }

  function getMinRankMasterPolish() {
    if (!state.autoRules) return 3;
    if (state.autoRules.minRankMasterPolish !== undefined) {
      return Number(state.autoRules.minRankMasterPolish);
    }
    return 3;
  }

  function isAutoPolishActive() {
    return (
      getTechLv("tech_smart_filter") >= 1 &&
      !!(state.autoRules && state.autoRules.autoPolishEnabled) &&
      getActivePolishSlots() > 0
    );
  }

  function determineAutoPolishMode(rawItem) {
    if (!rawItem) return null;
    var rank = rawItem.rarityRank || 0;
    var minMaster = getMinRankMasterPolish();
    var minFast = getMinRankFastPolish();

    if (minMaster >= 1 && minMaster <= 5 && rank >= minMaster) {
      return "master";
    }
    if (minFast > 0 && minFast <= 5 && rank >= minFast) {
      return "fast";
    }
    return null;
  }

  function tryAutoPolishRawItem(rawItem, fromCutSlot) {
    var activeSlots = getActivePolishSlots();
    if (activeSlots <= 0 || !rawItem) return false;
    var chosenMode = determineAutoPolishMode(rawItem);
    if (!chosenMode) return false;

    for (var i = 0; i < activeSlots; i++) {
      if (!state.polishSlots[i]) {
        if (!Array.isArray(state.polishSlotModes)) {
          state.polishSlotModes = ["master", "master", "master"];
        }
        state.polishSlotModes[i] = chosenMode;
        if (startPolishInSlot(i, rawItem, { kind: "belt2", fromLane: fromCutSlot != null ? fromCutSlot : i, duration: 1.0 })) {
          emit("pipelineTransit", {
            kind: "belt2",
            fromLane: fromCutSlot != null ? fromCutSlot : i,
            toLane: i,
            dest: "st3",
            itemUid: rawItem.uid,
            sprite: rawItem.sprite,
            color: rawItem.color,
            name: rawItem.name,
            duration: 1.0
          });
          return true;
        }
      }
    }
    return false;
  }

  function sendRawToPolish(uid, modeOrSlotIdx, fromX) {
    markManualInteraction();
    var activeSlots = getActivePolishSlots();
    if (activeSlots <= 0) return false;
    var idx = -1;
    for (var i = 0; i < state.rawTray.length; i++) {
      if (state.rawTray[i].uid === uid) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return false;

    var targetSlot = -1;
    var forcedMode = null;

    if (modeOrSlotIdx === "fast" || modeOrSlotIdx === "master") {
      forcedMode = modeOrSlotIdx;
      for (var s = 0; s < activeSlots; s++) {
        if (!state.polishSlots[s]) {
          targetSlot = s;
          break;
        }
      }
    } else if (
      typeof modeOrSlotIdx === "number" &&
      modeOrSlotIdx >= 0 &&
      modeOrSlotIdx < activeSlots &&
      !state.polishSlots[modeOrSlotIdx]
    ) {
      targetSlot = modeOrSlotIdx;
    } else {
      for (var s2 = 0; s2 < activeSlots; s2++) {
        if (!state.polishSlots[s2]) {
          targetSlot = s2;
          break;
        }
      }
    }
    if (targetSlot === -1) return false;

    if (forcedMode) {
      if (!Array.isArray(state.polishSlotModes)) {
        state.polishSlotModes = ["master", "master", "master"];
      }
      state.polishSlotModes[targetSlot] = forcedMode;
    }

    var rawItem = state.rawTray[idx];
    if (!startPolishInSlot(targetSlot, rawItem, { kind: "clawLift", fromUid: rawItem.uid, fromX: fromX != null ? fromX : null, duration: 0.65 })) return false;
    state.rawTray.splice(idx, 1);
    emit("pipelineTransit", {
      kind: "clawLift",
      fromUid: rawItem.uid,
      fromX: fromX != null ? fromX : null,
      toLane: targetSlot,
      sprite: rawItem.sprite,
      color: rawItem.color,
      name: rawItem.name,
      duration: 0.65
    });
    emit("sound", { sfx: "transfer" });
    emit("stateChange", state);
    return true;
  }

  function determineProductPieceCount(rawKg, mode) {
    if (mode === "fast") {
      return rawKg < 1.35 ? 1 : 2;
    }
    if (rawKg < 0.90) return 1;
    if (rawKg < 1.45) return 2;
    if (rawKg < 1.95) return 3;
    return 4;
  }

  function getOrderReservedUidMap() {
    var reserved = Object.create(null);
    if (!isOrdersUnlocked() || !Array.isArray(state.orders) || !state.orders.length) {
      return reserved;
    }
    for (var o = 0; o < state.orders.length; o++) {
      var order = state.orders[o];
      if (!order) continue;
      var matches = getMatchingShowcaseItems(order);
      if (!matches.length) continue;

      var reqTotalKg = Number(order.requiredTotalKg || order.minTotalKg || 0);
      var isHeavyKg = reqTotalKg > 0 || order.kind === "heavy_kg" || order.archetype === "heavy_kg";
      if (isHeavyKg && reqTotalKg > 0) {
        var remKg = Math.max(0, round2(reqTotalKg - (order.deliveredKg || 0)));
        var accKg = 0;
        for (var j = 0; j < matches.length && accKg < remKg - 0.0001; j++) {
          reserved[matches[j].uid] = true;
          accKg = round2(accKg + (matches[j].kg || 0));
        }
      } else {
        var remCnt = Math.max(0, (order.requiredCount || 1) - (order.deliveredCount || 0));
        for (var k = 0; k < matches.length && k < remCnt; k++) {
          reserved[matches[k].uid] = true;
        }
      }
    }
    return reserved;
  }

  function enforceShowcaseCapacity(protectedUids) {
    var maxShow = getMaxShowcase();
    if (state.showcase.length <= maxShow) return;

    var orderReserved = getOrderReservedUidMap();
    var evictedCount = 0;
    var evictedCash = 0;

    while (state.showcase.length > maxShow) {
      var evictIdx = -1;
      var i, it;

      // Priority 1: oldest unlocked, non-order-needed, non-just-created item
      for (i = 0; i < state.showcase.length; i++) {
        it = state.showcase[i];
        if (!it.locked && !orderReserved[it.uid] && (!protectedUids || !protectedUids[it.uid])) {
          evictIdx = i;
          break;
        }
      }
      // Priority 2: oldest unlocked, non-order-needed item (including newly created)
      if (evictIdx === -1) {
        for (i = 0; i < state.showcase.length; i++) {
          it = state.showcase[i];
          if (!it.locked && !orderReserved[it.uid]) {
            evictIdx = i;
            break;
          }
        }
      }
      // Priority 3: oldest unlocked item
      if (evictIdx === -1) {
        for (i = 0; i < state.showcase.length; i++) {
          if (!state.showcase[i].locked) {
            evictIdx = i;
            break;
          }
        }
      }
      // Priority 4: emergency fallback (all locked -> evict oldest)
      if (evictIdx === -1) {
        evictIdx = 0;
      }

      var evicted = state.showcase.splice(evictIdx, 1)[0];
      var evVal = getShowcaseLiveValue(evicted);
      addCash(evVal, true);
      evictedCount += 1;
      evictedCash = round2(evictedCash + evVal);
    }

    if (evictedCount > 0) {
      addLog("🏛️ 展柜达到上限，自动变现 " + evictedCount + " 件旧成品进账 " + fmtCash(evictedCash) + "。", "info");
    }
  }

  function completePolish(slotIdx) {
    var ps = state.polishSlots[slotIdx];
    if (!ps || !ps.rawItem) return;
    var raw = ps.rawItem;
    var stoneCfg = getStoneCfg(raw.stoneId);
    var jobMode = ps.mode === "fast" ? "fast" : "master";
    var maxTier = ps.maxTierAtStart || Math.max(1, getMaxPolishTier());
    var maxTierCfg = getPolishTierCfg(maxTier);
    var targetTier = ps.targetPolishTier || (jobMode === "fast" && maxTier >= 2 ? maxTier - 1 : maxTier);
    var targetTierCfg = getPolishTierCfg(targetTier);

    // Base polish tier multiplier
    var baseTierMult = resolvePolishValueMult(maxTierCfg, stoneCfg);
    if (jobMode === "fast") {
      baseTierMult = baseTierMult * 0.85;
    }

    // Master craft crit roll (boosted in U1/U6 and permanently by U1 Crimson Monument)
    var masterLv = getTechLv("tech_master_craft");
    var critRate = (Number(targetTierCfg.baseCritRate) || 0.05) + 0.02 * masterLv;
    if (isUniverseConquered("univ_1")) critRate += 0.20;
    if (isUniverseActive("univ_1") || isUniverseActive("univ_6")) critRate += 0.50;
    critRate = Math.min(0.95, critRate);
    var isCrit = Math.random() < critRate;
    var critMult = isCrit ? (1.35 + (0.20 / 6) * masterLv) : 1.0;
    if (isCrit && (isUniverseActive("univ_1") || isUniverseActive("univ_6"))) {
      critMult *= 1.80;
    }

    var M_total = baseTierMult * critMult;
    var W_raw = Math.max(0.01, Number(raw.kg) || 0.5);
    var V_raw = Number(raw.baseValue) || 0;

    // Multi-product piece count k
    var k = determineProductPieceCount(W_raw, jobMode);

    // Realistic mass loss: W_total strictly < 0.75 * W_raw (unless W_raw is tiny)
    var W_total = Math.max(0.08, round2(W_raw * (0.58 + Math.random() * 0.16)));
    if (W_raw > 0.12 && W_total >= W_raw * 0.75) {
      W_total = Math.max(0.08, Math.floor(W_raw * 74.99) / 100);
    }

    // Normalized random shares r_0..r_{k-1} (sum === 1)
    var rawShares = [];
    var sumShare = 0;
    var i;
    for (i = 0; i < k; i++) {
      var u = 0.65 + Math.random() * 0.70;
      rawShares.push(u);
      sumShare += u;
    }
    var shares = [];
    for (i = 0; i < k; i++) {
      shares.push(rawShares[i] / sumShare);
    }

    // Split W_total into k strictly positive piece weights summing to W_total
    var pieceKgs = [];
    var usedKg = 0;
    for (i = 0; i < k; i++) {
      if (i < k - 1) {
        var maxAllowed = round2(W_total - usedKg - 0.02 * (k - 1 - i));
        var wPiece = clamp(round2(W_total * shares[i]), 0.02, Math.max(0.02, maxAllowed));
        pieceKgs.push(wPiece);
        usedKg = round2(usedKg + wPiece);
      } else {
        pieceKgs.push(Math.max(0.02, round2(W_total - usedKg)));
      }
    }

    // EXACT Value Conservation: sum(pieceVals) === targetTotalVal (ZERO floating drift!)
    var targetTotalVal = round2(V_raw * M_total);
    var pieceVals = [];
    if (Math.abs(targetTotalVal) < 5e13) {
      var targetCents = Math.round(targetTotalVal * 100);
      var usedCents = 0;
      for (i = 0; i < k; i++) {
        if (i < k - 1) {
          var c = Math.round(targetCents * shares[i]);
          usedCents += c;
          pieceVals.push(c / 100);
        } else {
          pieceVals.push((targetCents - usedCents) / 100);
        }
      }
    } else {
      var targetInt = Math.round(targetTotalVal);
      var usedInt = 0;
      for (i = 0; i < k; i++) {
        if (i < k - 1) {
          var iv = Math.round(targetInt * shares[i]);
          usedInt += iv;
          pieceVals.push(iv);
        } else {
          pieceVals.push(targetInt - usedInt);
        }
      }
    }

    // Diverse Multi-Tier Craft Shape Roll: higher machines craft signature piece + authentic lower-tier offcut pieces!
    function rollCraftTierForPiece(tTier, pieceIdx, totalPieces) {
      if (tTier <= 1) return 1;
      // Multi-piece: first piece is always the signature artifact of the machine!
      if (totalPieces >= 2 && pieceIdx === 0) return tTier;
      var r = Math.random();
      if (tTier === 2) {
        return r < (totalPieces === 1 ? 0.68 : 0.52) ? 2 : 1;
      }
      if (tTier === 3) {
        if (totalPieces === 1) return r < 0.52 ? 3 : (r < 0.80 ? 2 : 1);
        return r < 0.36 ? 3 : (r < 0.72 ? 2 : 1);
      }
      // Tier 4 Cosmic Star Refinery
      if (totalPieces === 1) return r < 0.46 ? 4 : (r < 0.70 ? 3 : (r < 0.88 ? 2 : 1));
      return r < 0.32 ? 4 : (r < 0.60 ? 3 : (r < 0.82 ? 2 : 1));
    }

    state.polishSlots[slotIdx] = null;

    var createdPieces = [];
    var createdUidMap = Object.create(null);
    var totalLiveVal = 0;

    for (i = 0; i < k; i++) {
      var craftTier = rollCraftTierForPiece(targetTier, i, k);
      var craftCfg = getPolishTierCfg(craftTier);
      var craftLabel = (craftCfg && craftCfg.productLabel) || (targetTierCfg.productLabel || "成品");
      var pieceProdName = (isCrit ? "【大师绝品】" : "") + raw.name + "·" + craftLabel;
      var finished = {
        uid: nextUid("show"),
        stoneId: raw.stoneId,
        tier: raw.tier,
        dropId: raw.dropId,
        name: raw.name,
        productName: pieceProdName,
        productLabel: craftLabel,
        rarityRank: raw.rarityRank,
        kg: pieceKgs[i],
        value: pieceVals[i],
        polishTier: targetTier,
        craftTier: craftTier,
        isCrit: isCrit,
        sprite: raw.sprite,
        color: raw.color,
        locked: false
      };
      createdPieces.push(finished);
      createdUidMap[finished.uid] = true;
      totalLiveVal = round2(totalLiveVal + getShowcaseLiveValue(finished));
    }

    var primaryPiece = createdPieces[0];
    var primaryCraftCfg = getPolishTierCfg(primaryPiece ? primaryPiece.craftTier : targetTier);
    if (!Array.isArray(state.inTransitShowcase)) state.inTransitShowcase = [];
    state.inTransitShowcase.push({
      fromLane: slotIdx,
      items: createdPieces,
      uidMap: createdUidMap,
      craftTier: primaryPiece ? primaryPiece.craftTier : targetTier,
      sprite: (primaryCraftCfg && primaryCraftCfg.productSprite) || raw.sprite,
      color: raw.color,
      remaining: 0.65,
      duration: 0.65
    });
    emit("pipelineTransit", {
      kind: "finDrop",
      fromLane: slotIdx,
      craftTier: primaryPiece ? primaryPiece.craftTier : targetTier,
      sprite: (primaryCraftCfg && primaryCraftCfg.productSprite) || raw.sprite,
      color: raw.color,
      count: createdPieces.length,
      duration: 0.65
    });

    if (isCrit) {
      var prodSummary = primaryPiece ? primaryPiece.productName : (raw.name + "·成品");
      addLog(
        "🌟 大师雕工暴击！出件 " + k + " 件【" + prodSummary + "】（共 " + W_total.toFixed(2) + "kg），总估值 " + fmtCash(totalLiveVal) + "！",
        "profit"
      );
    }

    emit("polishDone", {
      slotIdx: slotIdx,
      item: createdPieces[0],
      items: createdPieces,
      pieceCount: k,
      totalKg: W_total,
      totalValue: targetTotalVal,
      isCrit: isCrit
    });
    emit("sound", { sfx: isCrit ? "polish_crit" : "polish_done" });
    emit("stateChange", state);
  }

  function sellShowcaseItem(uid) {
    markManualInteraction();
    var idx = -1;
    for (var i = 0; i < state.showcase.length; i++) {
      if (state.showcase[i].uid === uid) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return 0;
    var item = state.showcase.splice(idx, 1)[0];
    var earned = getShowcaseLiveValue(item);
    addCash(earned, true);
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    return earned;
  }

  function sellShowcaseGroup(groupKey) {
    markManualInteraction();
    if (!groupKey || !state.showcase.length) return 0;
    var kept = [];
    var total = 0;
    var soldCount = 0;
    for (var i = 0; i < state.showcase.length; i++) {
      var it = state.showcase[i];
      if (!it.locked && getShowcaseGroupKey(it) === groupKey) {
        total = round2(total + getShowcaseLiveValue(it));
        soldCount += 1;
      } else {
        kept.push(it);
      }
    }
    if (soldCount === 0) return 0;
    state.showcase = kept;
    addCash(total, true);
    addLog("💰 批量售出 " + soldCount + " 件同款成品，总进账 " + fmtCash(total) + "！", "profit");
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    return total;
  }

  function toggleLockShowcaseGroup(groupKey) {
    markManualInteraction();
    if (!groupKey || !state.showcase.length) return false;
    var matches = [];
    var hasUnlocked = false;
    var i;
    for (i = 0; i < state.showcase.length; i++) {
      if (getShowcaseGroupKey(state.showcase[i]) === groupKey) {
        matches.push(state.showcase[i]);
        if (!state.showcase[i].locked) hasUnlocked = true;
      }
    }
    if (!matches.length) return false;
    var newLock = hasUnlocked;
    for (i = 0; i < matches.length; i++) {
      matches[i].locked = newLock;
    }
    emit("stateChange", state);
    return newLock;
  }

  function sellAllUnlockedShowcase() {
    markManualInteraction();
    if (!state.showcase.length) return 0;
    var kept = [];
    var total = 0;
    var soldCount = 0;
    for (var i = 0; i < state.showcase.length; i++) {
      var it = state.showcase[i];
      if (it.locked) {
        kept.push(it);
      } else {
        total = round2(total + getShowcaseLiveValue(it));
        soldCount += 1;
      }
    }
    if (soldCount === 0) return 0;
    state.showcase = kept;
    addCash(total, true);
    addLog("💰 一键抛售 " + soldCount + " 件未锁成品，总进账 " + fmtCash(total) + "！", "profit");
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    return total;
  }

  function toggleLockShowcase(uid) {
    markManualInteraction();
    for (var i = 0; i < state.showcase.length; i++) {
      if (state.showcase[i].uid === uid) {
        state.showcase[i].locked = !state.showcase[i].locked;
        emit("stateChange", state);
        return state.showcase[i].locked;
      }
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Collector Orders (Upward-Compatible >= minStoneTier + 4 Rich Archetypes)
  // ---------------------------------------------------------------------------
  function buildOrderInstance(template) {
    var minTier = template.minStoneTier || template.stoneTier || 3;
    var reqKg = Number(template.requiredTotalKg !== undefined ? template.requiredTotalKg : (template.minTotalKg || 0)) || 0;
    var kind = template.kind || template.archetype || (reqKg > 0 ? "heavy_kg" : "general");
    var reqCnt = Number(template.requiredCount) || (reqKg > 0 ? 0 : 1);
    var activeU = (state.era || 1) >= 3 ? getUniverseCfg(getActiveUniverseId()) : null;
    var resolvedMatId = (template.dynamicUniverseMat && activeU && activeU.matId) ? activeU.matId : template.matId;
    return {
      uid: nextUid("ord"),
      id: template.id,
      title: template.title,
      kind: kind,
      kindLabel: template.kindLabel || "",
      archetype: kind,
      desc: template.desc || "",
      dynamicUniverseMat: !!template.dynamicUniverseMat,
      stoneTier: minTier,
      minStoneTier: minTier,
      minRarityRank: template.minRarityRank || 1,
      minKg: Number(template.minKg) || 0,
      minTotalKg: reqKg,
      minPolishTier: template.minPolishTier || 1,
      requireCrit: !!template.requireCrit,
      requiredCount: reqCnt,
      deliveredCount: 0,
      requiredTotalKg: reqKg,
      deliveredKg: 0,
      rewardMult: template.rewardMult || 1.5,
      creditReward: template.creditReward || 10,
      matId: resolvedMatId,
      matReward: template.matReward || 10
    };
  }

  function buildFallbackArchetypeTemplates(maxTier, maxPol) {
    var stone = getStoneByTier(maxTier) || getStoneByTier(3);
    var matId = (stone && stone.materialId) || "mat_ore_powder";
    var baseCredit = 8 + Math.max(0, maxTier - 3) * 5;
    var baseMat = 14 + Math.max(0, maxTier - 3) * 5;
    return [
      {
        id: "syn_bulk_t" + maxTier,
        title: "工坊快抛走量单 (T" + maxTier + "+)",
        kind: "bulk_fast",
        kindLabel: "走量批单",
        minStoneTier: Math.max(3, maxTier - 1),
        minRarityRank: 2,
        minKg: 0,
        minTotalKg: 0,
        minPolishTier: 1,
        requiredCount: 4,
        rewardMult: 1.42,
        creditReward: baseCredit,
        matId: matId,
        matReward: baseMat
      },
      {
        id: "syn_heavy_t" + maxTier,
        title: "玉商按斤整批收购 (T" + maxTier + "+)",
        kind: "heavy_kg",
        kindLabel: "总重收购",
        minStoneTier: maxTier,
        minRarityRank: 2,
        minKg: 0,
        minTotalKg: round2(1.8 + Math.max(0, maxTier - 3) * 0.25),
        minPolishTier: 1,
        requiredCount: 4,
        rewardMult: 1.50,
        creditReward: Math.round(baseCredit * 1.25),
        matId: matId,
        matReward: Math.round(baseMat * 1.2)
      },
      {
        id: "syn_master_t" + maxTier,
        title: "名家典藏臻品单 (T" + maxTier + "+)",
        kind: "master_rare",
        kindLabel: "精品大师",
        minStoneTier: maxTier,
        minRarityRank: maxTier >= 5 ? 4 : 3,
        minKg: 0,
        minTotalKg: 0,
        minPolishTier: maxPol,
        requiredCount: 2,
        rewardMult: 1.65,
        creditReward: Math.round(baseCredit * 1.5),
        matId: matId,
        matReward: Math.round(baseMat * 1.35)
      },
      {
        id: "syn_general_t" + maxTier,
        title: "珠宝行常备补货 (T" + Math.max(3, maxTier - 1) + "+)",
        kind: "general",
        kindLabel: "通用补货",
        minStoneTier: Math.max(3, maxTier - 1),
        minRarityRank: 3,
        minKg: 0,
        minTotalKg: 0,
        minPolishTier: 1,
        requiredCount: 3,
        rewardMult: 1.48,
        creditReward: baseCredit,
        matId: matId,
        matReward: baseMat
      }
    ];
  }

  function pickOrderTemplate(excludeIds, excludeArchetypes) {
    var templates = D().ORDERS || [];
    var maxTier = Math.max(3, getMaxUnlockedStoneTier());
    var maxPol = Math.max(1, getMaxPolishTier());

    var eligible = templates.filter(function (o) {
      if ((o.era || 1) > state.era) return false;
      var mt = o.minStoneTier || o.stoneTier || 3;
      return mt <= maxTier && (o.minPolishTier || 1) <= maxPol;
    });

    // Guarantee >= 3 distinct templates always available from T3 onward
    if (eligible.length < 3) {
      var fallbacks = buildFallbackArchetypeTemplates(maxTier, maxPol);
      var existingIds = {};
      for (var e = 0; e < eligible.length; e++) {
        existingIds[eligible[e].id] = true;
      }
      for (var f = 0; f < fallbacks.length; f++) {
        if (!existingIds[fallbacks[f].id]) {
          eligible.push(fallbacks[f]);
        }
      }
    }

    if (!eligible.length) return null;

    var nonDup = eligible.filter(function (o) {
      return !excludeIds || excludeIds.indexOf(o.id) === -1;
    });
    var pool = nonDup.length ? nonDup : eligible;

    // Prefer diverse archetypes across the 3 order slots
    if (excludeArchetypes && excludeArchetypes.length) {
      var diversePool = pool.filter(function (o) {
        var reqKg = Number(o.requiredTotalKg !== undefined ? o.requiredTotalKg : (o.minTotalKg || 0)) || 0;
        var arch = o.kind || o.archetype || (reqKg > 0 ? "heavy_kg" : "general");
        return excludeArchetypes.indexOf(arch) === -1;
      });
      if (diversePool.length) pool = diversePool;
    }

    // Weight toward orders closer to current maxTier
    var weights = [];
    var totalW = 0;
    for (var i = 0; i < pool.length; i++) {
      var mt2 = pool[i].minStoneTier || pool[i].stoneTier || 3;
      var diff = Math.max(0, maxTier - mt2);
      var w = diff === 0 ? 4.5 : (diff === 1 ? 3.0 : (diff === 2 ? 1.8 : 1.0));
      weights.push(w);
      totalW += w;
    }
    var r = Math.random() * totalW;
    for (var j = 0; j < pool.length; j++) {
      r -= weights[j];
      if (r <= 0) return pool[j];
    }
    return pool[pool.length - 1];
  }

  function populateOrders(forceAll) {
    if (!isOrdersUnlocked()) return;
    if (!Array.isArray(state.orders)) state.orders = [];
    if (forceAll) {
      var kept = [];
      for (var k = 0; k < state.orders.length; k++) {
        var ord = state.orders[k];
        if (ord && ((ord.deliveredCount || 0) > 0 || (ord.deliveredKg || 0) > 0)) {
          kept.push(ord);
        }
      }
      state.orders = kept;
    }

    var usedIds = state.orders.map(function (o) { return o.id; });
    var usedArchs = state.orders.map(function (o) { return o.archetype || "general"; });
    while (state.orders.length < ORDER_COUNT) {
      var tpl = pickOrderTemplate(usedIds, usedArchs);
      if (!tpl) break;
      var inst = buildOrderInstance(tpl);
      state.orders.push(inst);
      usedIds.push(inst.id);
      usedArchs.push(inst.archetype);
    }
    state.orderRefreshTimer = ORDER_REFRESH_SEC;
  }

  function getMatchingShowcaseItems(order) {
    if (!order || !Array.isArray(state.showcase)) return [];
    var minTier = order.minStoneTier || order.stoneTier || 3;
    var minRank = order.minRarityRank || 1;
    var minKg = Number(order.minKg) || 0;
    var minPol = order.minPolishTier || 1;
    var reqCrit = !!order.requireCrit;
    var matched = [];
    for (var i = 0; i < state.showcase.length; i++) {
      var it = state.showcase[i];
      if (
        (it.tier || 0) >= minTier &&
        (it.rarityRank || 0) >= minRank &&
        (it.kg || 0) >= minKg &&
        (it.polishTier || 1) >= minPol &&
        (!reqCrit || !!it.isCrit)
      ) {
        matched.push(it);
      }
    }
    // Highest live value first so order multiplier yields maximum cash
    matched.sort(function (a, b) {
      return getShowcaseLiveValue(b) - getShowcaseLiveValue(a);
    });
    return matched;
  }

  function deliverOrder(orderIdx) {
    markManualInteraction();
    if (!isOrdersUnlocked()) return false;
    if (orderIdx < 0 || orderIdx >= state.orders.length) return false;
    var order = state.orders[orderIdx];
    if (!order) return false;

    var matched = getMatchingShowcaseItems(order);
    if (!matched.length) return false;

    var reqTotalKg = Number(order.requiredTotalKg || order.minTotalKg || 0);
    var isHeavyKg = reqTotalKg > 0 || order.kind === "heavy_kg" || order.archetype === "heavy_kg";
    var toDeliver = [];
    var deliveredKgNow = 0;

    if (isHeavyKg && reqTotalKg > 0) {
      var remKg = Math.max(0.01, round2(reqTotalKg - (order.deliveredKg || 0)));
      for (var m = 0; m < matched.length; m++) {
        toDeliver.push(matched[m]);
        deliveredKgNow = round2(deliveredKgNow + (matched[m].kg || 0));
        if (deliveredKgNow >= remKg - 0.0001) break;
      }
    } else {
      var remainingNeeded = Math.max(1, (order.requiredCount || 1) - (order.deliveredCount || 0));
      toDeliver = matched.slice(0, remainingNeeded);
      for (var n = 0; n < toDeliver.length; n++) {
        deliveredKgNow = round2(deliveredKgNow + (toDeliver[n].kg || 0));
      }
    }

    var ms1Mult = state.milestones && state.milestones.ms_1 ? 1.15 : 1.0;
    var mindOrderMult = 1 + getMindEmpireOrderBonus();
    var effectiveMult = (order.rewardMult || 1.5) * ms1Mult * mindOrderMult;
    var payout = 0;

    for (var i = 0; i < toDeliver.length; i++) {
      var item = toDeliver[i];
      payout = round2(payout + getShowcaseLiveValue(item) * effectiveMult);
      var sIdx = state.showcase.indexOf(item);
      if (sIdx !== -1) state.showcase.splice(sIdx, 1);
    }

    addCash(payout, true);
    order.deliveredCount = (order.deliveredCount || 0) + toDeliver.length;
    order.deliveredKg = round2((order.deliveredKg || 0) + deliveredKgNow);

    var completed = (isHeavyKg && reqTotalKg > 0)
      ? (order.deliveredKg >= reqTotalKg - 0.0001)
      : (order.deliveredCount >= (order.requiredCount || 1));

    var creditEarned = 0;
    var matEarned = 0;

    if (completed) {
      creditEarned = order.creditReward || 0;
      matEarned = Math.round((order.matReward || 0) * ms1Mult * mindOrderMult);
      var wasBankUnlocked = state.bank.unlocked;
      state.bank.creditScore = (state.bank.creditScore || 0) + creditEarned;
      state.bank.unlocked = isBankUnlocked();

      var activeUForReward = (state.era || 1) >= 3 ? getUniverseCfg(getActiveUniverseId()) : null;
      var rewardMatId = (order.dynamicUniverseMat && activeUForReward && activeUForReward.matId) ? activeUForReward.matId : order.matId;
      if (rewardMatId && matEarned > 0) {
        state.materials[rewardMatId] = (state.materials[rewardMatId] || 0) + matEarned;
      }
      state.ordersCompletedCount = (state.ordersCompletedCount || 0) + 1;

      var matCfg = getMaterialCfg(rewardMatId);
      var matLabel = matCfg ? matCfg.name : (rewardMatId || "材料");
      addLog(
        "🏆 完成悬赏【" + order.title + "】！进账 " + fmtCash(payout) +
        "，信用分 +" + creditEarned + "，" + matLabel + " +" + matEarned + "！",
        "profit"
      );
      if (!wasBankUnlocked && state.bank.unlocked) {
        addLog("🏦 信用分达标 50 分！已解锁【银行信贷（D级）】，可借杠杆大额周转！", "milestone");
        recordMilestoneEvent("bank_unlock", "解锁银行信贷（信用分 50）");
      }

      // Replace completed order slot with diverse template
      var otherIds = [];
      var otherArchs = [];
      for (var k = 0; k < state.orders.length; k++) {
        if (k !== orderIdx && state.orders[k]) {
          otherIds.push(state.orders[k].id);
          otherArchs.push(state.orders[k].archetype || "general");
        }
      }
      var nextTpl = pickOrderTemplate(otherIds, otherArchs);
      if (nextTpl) {
        state.orders[orderIdx] = buildOrderInstance(nextTpl);
      } else {
        state.orders.splice(orderIdx, 1);
      }
      if (!inAutomationStep) save();
    } else {
      var progText = (isHeavyKg && reqTotalKg > 0)
        ? (order.deliveredKg.toFixed(2) + "/" + reqTotalKg.toFixed(2) + "kg")
        : (order.deliveredCount + "/" + order.requiredCount);
      addLog(
        "📦 向悬赏【" + order.title + "】交付 " + toDeliver.length + " 件成品（" +
        progText + "），先获 " + fmtCash(payout) + "。",
        "profit"
      );
    }

    emit("orderDone", {
      order: order,
      deliveredNow: toDeliver.length,
      deliveredKgNow: deliveredKgNow,
      completed: completed,
      payout: payout,
      creditEarned: creditEarned,
      matId: order.matId,
      matEarned: matEarned
    });
    emit("sound", { sfx: completed ? "order_done" : "cash" });
    emit("stateChange", state);
    return true;
  }

  function refreshOrders() {
    markManualInteraction();
    if (!isOrdersUnlocked()) return false;
    populateOrders(true);
    addLog("🔄 悬赏订单列表已刷新！", "info");
    emit("stateChange", state);
    return true;
  }

  // ---------------------------------------------------------------------------
  // Bank & Credit System
  // ---------------------------------------------------------------------------
  function getCreditGrade() {
    var grades = D().CREDIT_GRADES || [];
    var score = (state.bank && state.bank.creditScore) || 0;
    var best = null;
    for (var i = 0; i < grades.length; i++) {
      if (score >= (grades[i].minScore || 0)) {
        best = grades[i];
      }
    }
    return best;
  }

  function getEffectiveBankLimit() {
    if (isNegativeBankActive()) {
      var nw = Math.max(1e18, calcNetWorth());
      return clamp(Math.floor(nw * 0.65), 1e19, 1e22);
    }
    var grade = getCreditGrade();
    return (grade && grade.maxLoan) || 0;
  }

  function takeLoan(amount) {
    markManualInteraction();
    state.bank.unlocked = isBankUnlocked();
    if (!state.bank.unlocked && !isNegativeBankActive()) return false;
    if (state.bank.activeLoan) return false;
    if (state.cash < 0 && !isNegativeBankActive()) return false;

    if (isNegativeBankActive()) {
      var maxNeg = getEffectiveBankLimit();
      var reqAmt = Number(amount);
      var negPrincipal = isNaN(reqAmt) || reqAmt <= 0 ? maxNeg : clamp(Math.floor(reqAmt), 1e16, maxNeg);
      var subsidy = round2(negPrincipal * 0.50);
      var negDur = 45;
      state.bank.activeLoan = {
        principal: negPrincipal,
        totalDue: 0,
        subsidyBonus: subsidy,
        isNegativeInterest: true,
        remainingSec: negDur,
        durationSec: negDur,
        grade: "∞",
        qualifiesForCredit: false
      };
      addCash(negPrincipal, true);
      addLog(
        "🏦【负息量子央行】放款 " + fmtCash(negPrincipal) + " 到账！45 秒到期免还本金再白送 " + fmtCash(subsidy) + " 负息倒贴红利（满 30 秒可提前结算）！",
        "gem"
      );
      emit("sound", { sfx: "cash" });
      emit("stateChange", state);
      save();
      return true;
    }

    var grade = getCreditGrade();
    if (!grade) return false;

    var principal = clamp(Math.floor(Number(amount) || 0), 1, grade.maxLoan);
    if (principal <= 0) return false;

    var bankOwned = !!(state.milestones && state.milestones.ms_bank);
    var rate = bankOwned ? 0 : (Number(grade.interestRate) || 0.15);
    var totalDue = round2(principal * (1 + rate));
    var dur = Number(grade.durationSec) || 150;
    var qualifies = principal >= grade.maxLoan * 0.4;

    state.bank.activeLoan = {
      principal: principal,
      totalDue: totalDue,
      remainingSec: dur,
      durationSec: dur,
      grade: grade.grade,
      qualifiesForCredit: qualifies
    };
    addCash(principal, false);
    addLog(
      "🏦 " + (bankOwned ? "控股央行 0 息调拨 " : "贷款到账 ") + fmtCash(principal) +
      "（" + grade.grade + "级" + (bankOwned ? "·0%免息" : "") + "，应还 " + fmtCash(totalDue) + "，限时 " + dur + "s）",
      "bank"
    );
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    save();
    return true;
  }

  function takeMaxNegativeLoan() {
    if (!isNegativeBankActive()) return false;
    return takeLoan(getEffectiveBankLimit());
  }

  function settleNegativeLoan(loan) {
    var bonus = round2(loan.subsidyBonus || (loan.principal || 0) * 0.50);
    addCash(bonus, true);
    state.bank.activeLoan = null;
    if (state.multiverse) {
      state.multiverse.negLoansSettled = (state.multiverse.negLoansSettled || 0) + 1;
    }
    addLog(
      "💸【负息央行倒贴结算】本金全免！额外白嫖负息红利 +" + fmtCash(bonus) + "（已套利 " + ((state.multiverse && state.multiverse.negLoansSettled) || 1) + " 次）！",
      "gem"
    );
    emit("sound", { sfx: "order_done" });
    emit("stateChange", state);
    save();
    return true;
  }

  function repayLoan() {
    markManualInteraction();
    var loan = state.bank && state.bank.activeLoan;
    if (!loan) return false;

    if (loan.isNegativeInterest) {
      if ((loan.remainingSec || 0) > 15) return false;
      return settleNegativeLoan(loan);
    }

    if (state.cash < loan.totalDue) return false;

    state.cash = round2(state.cash - loan.totalDue);
    var gainedCredit = 0;
    if (loan.qualifiesForCredit) {
      gainedCredit = 10;
      state.bank.creditScore = (state.bank.creditScore || 0) + gainedCredit;
    }
    state.bank.unlocked = isBankUnlocked();
    state.bank.activeLoan = null;

    addLog(
      "✅ 按期还清贷款 " + fmtCash(loan.totalDue) + (gainedCredit ? "，信用分 +" + gainedCredit + "！" : "。"),
      "profit"
    );
    emit("sound", { sfx: "order_done" });
    emit("stateChange", state);
    save();
    return true;
  }

  function handleLoanExpiry() {
    var loan = state.bank && state.bank.activeLoan;
    if (!loan) return;

    if (loan.isNegativeInterest) {
      settleNegativeLoan(loan);
      return;
    }

    if (state.cash >= loan.totalDue) {
      repayLoan();
      return;
    }

    var due = loan.totalDue;
    state.cash = round2(state.cash - due);
    state.bank.creditScore = Math.max(0, (state.bank.creditScore || 0) - 45);
    state.bank.unlocked = isBankUnlocked();
    state.bank.activeLoan = null;

    addLog(
      "💥 贷款逾期违约！银行强行划扣全额本息 " + fmtCash(due) + "（当前现金 " + fmtCash(state.cash) + "），信用分 -45！",
      "danger"
    );
    triggerRedEye("银行违约拍桌！", true);
    save();
  }

  // ---------------------------------------------------------------------------
  // Junkyard & Red-Eye Mode
  // ---------------------------------------------------------------------------
  function doJunkyardWork() {
    markManualInteraction();
    var earned = getJunkWage();
    addCash(earned, true);
    emit("sound", { sfx: "junk" });
    emit("stateChange", state);
    return earned;
  }

  function triggerRedEye(reason, force) {
    if (!force && (state.redEye.active || (state.redEye.cooldownSec || 0) > 0)) {
      return false;
    }
    state.redEye.active = true;
    state.redEye.remainingSec = RED_EYE_DURATION_SEC;
    state.redEye.cooldownSec = 0;
    state.redEye.lossStreak = 0;
    state.redEye.pityLeft = 2;
    state.redEye.triggerCount = (state.redEye.triggerCount || 0) + 1;
    state.redEye.reason = reason || "连垮破防！";

    addLog(
      "🔥【哪有——天天输！！】红眼暴走激活（" + state.redEye.reason + "）！60秒手操×2、打工×2、下2石保底去废渣！",
      "redeye"
    );
    emit("redEyeStart", {
      reason: state.redEye.reason,
      durationSec: RED_EYE_DURATION_SEC,
      triggerCount: state.redEye.triggerCount
    });
    emit("sound", { sfx: "red_eye" });
    emit("stateChange", state);
    return true;
  }

  // ---------------------------------------------------------------------------
  // Milestones & Era 2 Ascension
  // ---------------------------------------------------------------------------
  function canBuyMilestone(msId) {
    var ms = getMilestoneCfg(msId);
    if (!ms) return false;
    if (state.milestones[msId]) return false;
    if ((ms.era || 1) > state.era) return false;
    if (!checkRequires(ms.requires)) return false;

    var costs = getMilestoneCosts(ms);
    if (costs.cash > 0 && state.cash < costs.cash) return false;
    if (!hasMaterials(costs.mats)) return false;
    return true;
  }

  function buyMilestone(msId) {
    markManualInteraction();
    if (!canBuyMilestone(msId)) return false;
    var ms = getMilestoneCfg(msId);
    var costs = getMilestoneCosts(ms);

    if (costs.cash > 0) {
      state.cash = round2(state.cash - costs.cash);
    }
    spendMaterials(costs.mats);
    state.milestones[msId] = true;

    if (msId === "ms_1") {
      addLog("🏛️ 里程碑达成【" + ms.name + "】！永久：成品售价 ×1.25、悬赏订单奖励 +15%！", "milestone");
    } else if (msId === "ms_2") {
      addLog("🛰️ 里程碑达成【" + ms.name + "】！永久：全流水线速度 +20%、托盘与成品展柜各 +10 格！", "milestone");
    } else if (msId === "ms_bank") {
      state.bankYieldPerSec = computeBankYieldPerSec();
      addLog("🏦 里程碑达成【" + ms.name + "】！永久控股中央银行，每秒自动收取放贷息差 " + fmtCash(state.bankYieldPerSec) + "/秒，紧急贷款 0 利息！", "milestone");
    } else if (msId === "ms_3") {
      state.guaranteedSpaceGemNextT8 = true;
      addLog("🏺 已购置【" + ms.name + "】摆上柜台……六孔青铜底座隐约与深空晶簇陨石产生奇异共鸣。", "milestone");
    } else if (msId === "ms_4") {
      state.earthHqPerSec = computeEarthHqPerSec();
      addLog("🌐 里程碑达成【" + ms.name + "】！地球控股总部后台秒产 ×3.0！", "milestone");
    } else if (msId === "ms_5") {
      addLog("🔭 里程碑达成【" + ms.name + "】！X 光透视速度 ×1.5，宇宙圣玉发现概率 +40%！", "milestone");
    } else if (msId === "ms_6") {
      state.earthHqPerSec = computeEarthHqPerSec();
      addLog("🛸 里程碑达成【" + ms.name + "】！全产线速度 ×1.5、伴生材料掉落 +50%、地球总部秒产 ×2.0！", "milestone");
    } else if (msId === "ms_7") {
      addLog("🌌【太初六合星盘·满槽共鸣】达成！六大宇宙法则归元合一，多元宇宙裂隙已彻底敞开——前往【银行帝国】开启三周目【征服多元宇宙】！", "gem");
    } else if (msId === "ms_omega") {
      if (!state.multiverse) {
        state.multiverse = { activeUniverseId: "univ_6", conquered: {}, cutsByUniverse: {}, invertedR1Count: 0, negLoansSettled: 0, mirrorPieces: 0, finaleComplete: false, finaleAtSec: 0, kingName: "" };
      }
      state.multiverse.conquered.univ_6 = true;
      state.multiverse.finaleComplete = true;
      state.multiverse.finaleAtSec = state.playTimeSec;
      addLog("👑【全知翡翠奇点】铸就成功！你已征服全部 6 大平行宇宙，加冕终极成就【多元宇宙赌石之王】！！", "gem");
      recordHistoryPoint();
    } else {
      addLog("🏆 里程碑达成【" + ms.name + "】！", "milestone");
    }

    recordMilestoneEvent(msId, "达成里程碑：" + ms.name);

    if (state.era >= 2) {
      state.earthHqPerSec = computeEarthHqPerSec();
    }
    state.bankYieldPerSec = computeBankYieldPerSec();
    if (state.era >= 3) {
      state.spaceStationPerSec = computeSpaceStationPerSec();
    }
    emit("milestone", { msId: msId, milestone: ms, era3Teaser: msId === "ms_7", finale: msId === "ms_omega" });
    if (msId === "ms_omega") {
      emit("multiverseFinale", {
        netWorth: calcNetWorth(),
        activePlayMin: round2((state.activePlayTimeSec || 0) / 60),
        totalPlayMin: round2((state.playTimeSec || 0) / 60)
      });
    }
    emit("sound", { sfx: "milestone" });
    emit("stateChange", state);
    save();
    return true;
  }

  function ascendToEra2() {
    markManualInteraction();
    if (!state.gems || !state.gems.gem_space) return false;
    if (state.era >= 2) return false;

    state.era = 2;
    state.earthHqPerSec = computeEarthHqPerSec();
    state.bankYieldPerSec = computeBankYieldPerSec();
    state.windowStationMode = "xray";

    for (var i = 0; i < state.windowSlots.length; i++) {
      var ws = state.windowSlots[i];
      if (ws && !ws.working && !ws.xrayDone) {
        ws.mode = "xray";
      }
    }

    var t9 = getStoneByTier(9);
    if (t9) {
      state.selectedStoneId = t9.id;
    }

    addLog(
      "🚀 正式迁升【宇宙空间站 · 二周目】！地球总部后台分红 " + fmtCash(state.earthHqPerSec) + "/秒，X光透视与 T9~T13 深空奇石全面开启！",
      "gem"
    );
    recordMilestoneEvent("era2_ascend", "迁升二周目宇宙空间站");
    emit("milestone", { msId: "era2_ascend", era: 2 });
    emit("sound", { sfx: "milestone" });
    emit("stateChange", state);
    save();
    return true;
  }

  // ---------------------------------------------------------------------------
  // Era 3: Multiverse Conquest (6 Quirky Parallel Universes)
  // ---------------------------------------------------------------------------
  function ascendToEra3() {
    markManualInteraction();
    if (state.era >= 3) return false;
    if (getOwnedGemCount() < 6 || !state.milestones || !state.milestones.ms_7) return false;

    state.era = 3;
    if (!state.multiverse) {
      state.multiverse = {
        activeUniverseId: "univ_1",
        conquered: {},
        cutsByUniverse: {},
        invertedR1Count: 0,
        negLoansSettled: 0,
        mirrorPieces: 0,
        finaleComplete: false,
        finaleAtSec: 0
      };
    }
    state.multiverse.activeUniverseId = "univ_1";
    state.windowStationMode = "xray";
    state.earthHqPerSec = computeEarthHqPerSec();
    state.bankYieldPerSec = computeBankYieldPerSec();
    state.spaceStationPerSec = computeSpaceStationPerSec();

    var t14 = getStoneCfg("stone_t14");
    if (t14) {
      state.selectedStoneId = t14.id;
    }

    // U1 Crimson Gambler activates permanent high-energy Red-Eye immediately
    state.redEye.active = true;
    state.redEye.remainingSec = 60;
    state.redEye.cooldownSec = 0;
    state.redEye.reason = "赤红狂赌宇宙常驻法则";

    addLog(
      "🌌 正式撕裂视界，开启三周目【征服多元宇宙】！宇宙空间站升格为后台总署 +" + fmtCash(state.spaceStationPerSec) + "/s，首站降临【U1 · 赤红狂赌宇宙】！",
      "gem"
    );
    recordMilestoneEvent("era3_ascend", "开启三周目：征服多元宇宙");
    recordHistoryPoint();
    emit("milestone", { msId: "era3_ascend", era: 3 });
    emit("universeChanged", { universeId: "univ_1" });
    emit("sound", { sfx: "milestone" });
    emit("stateChange", state);
    save();
    return true;
  }

  function applyInvertedAutoPreset() {
    markManualInteraction();
    if (!state.autoRules) return false;
    state.autoRules.autoXrayEnabled = true;
    state.autoRules.xrayActions = { 1: "cut", 2: "cut", 3: "cut", 4: "sell", 5: "sell" };
    state.autoRules.autoSellRawBelowRank = 1;
    state.autoRules.minRankFastPolish = 1;
    state.autoRules.minRankMasterPolish = 1;
    state.autoRules.autoPolishEnabled = true;
    if (getTechLv("tech_auto_sell") >= 1) state.autoRules.autoSellShowcase = true;
    if (getTechLv("tech_auto_buy") >= 1) state.autoBuyEnabled = true;
    addLog("🔄 已一键适配【倒置估值宇宙】策略：X光 R1~R3 送切精雕，R4~R5 半明止损！", "upgrade");
    emit("stateChange", state);
    save();
    return true;
  }

  function restoreNormalAutoPreset() {
    markManualInteraction();
    if (!state.autoRules) return false;
    state.autoRules.xrayActions = { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
    state.autoRules.autoSellRawBelowRank = 2;
    state.autoRules.minRankFastPolish = 2;
    state.autoRules.minRankMasterPolish = 3;
    addLog("⚙️ 已恢复常规星际分流策略：R1 半明止损，R2~R5 送切加工！", "info");
    emit("stateChange", state);
    save();
    return true;
  }

  function switchUniverse(univId) {
    markManualInteraction();
    if ((state.era || 1) < 3) return false;
    var uCfg = getUniverseCfg(univId);
    if (!uCfg || !isUniverseUnlocked(univId)) return false;

    var prevUniv = getActiveUniverseId();
    state.multiverse.activeUniverseId = univId;

    if (uCfg.stoneId && getStoneCfg(uCfg.stoneId)) {
      state.selectedStoneId = uCfg.stoneId;
    }

    // Leaving U3 auto-restores normal X-ray routing so players never sell R4/R5 accidentally in U4+
    if (prevUniv === "univ_3" && univId !== "univ_3" && state.autoRules && state.autoRules.xrayActions && state.autoRules.xrayActions[5] === "sell") {
      state.autoRules.xrayActions = { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
      state.autoRules.autoSellRawBelowRank = 2;
      state.autoRules.minRankFastPolish = 2;
      state.autoRules.minRankMasterPolish = 3;
      addLog("⚙️ 离开倒置宇宙，已自动为你恢复常规 X 光分流策略（R4~R5 送切）。", "info");
    }

    if (univId === "univ_1" || univId === "univ_6") {
      state.redEye.active = true;
      state.redEye.remainingSec = 60;
      state.redEye.cooldownSec = 0;
      state.redEye.reason = uCfg.name + "常驻红眼";
    } else if (prevUniv === "univ_1" || prevUniv === "univ_6") {
      state.redEye.active = false;
      state.redEye.remainingSec = 0;
      state.redEye.cooldownSec = 0;
      emit("redEyeEnd", {});
    }

    if (state.bank && state.bank.activeLoan && state.bank.activeLoan.isNegativeInterest && !isNegativeBankActive()) {
      settleNegativeLoan(state.bank.activeLoan);
    }

    state.earthHqPerSec = computeEarthHqPerSec();
    state.bankYieldPerSec = computeBankYieldPerSec();
    state.spaceStationPerSec = computeSpaceStationPerSec();

    addLog("🌀 已跃迁至【" + uCfg.badge + " · " + uCfg.name + "】！法则生效：" + uCfg.subtitle, "gem");
    emit("universeChanged", { universeId: univId, universe: uCfg });
    emit("sound", { sfx: "milestone" });
    emit("stateChange", state);
    save();
    return true;
  }

  function getUniverseProgress(univId) {
    var uCfg = getUniverseCfg(univId || getActiveUniverseId());
    if (!uCfg) return null;
    var g = uCfg.goal || {};
    var mv = state.multiverse || {};
    var cutsCur = (mv.cutsByUniverse && mv.cutsByUniverse[uCfg.id]) || 0;
    var cutsReq = Number(g.cuts) || 0;
    var nwCur = calcNetWorth();
    var nwReq = Number(g.netWorth) || 0;
    var matHave = g.matId ? ((state.materials && state.materials[g.matId]) || 0) : 0;
    var matReq = Number(g.matCost) || 0;
    var spKey = g.specialKey || null;
    var spCur = spKey ? (Number(mv[spKey]) || 0) : 0;
    var spReq = Number(g.specialTarget) || 0;

    var conquered = isUniverseConquered(uCfg.id);
    var unlocked = isUniverseUnlocked(uCfg.id);
    var cutsOk = cutsReq <= 0 || cutsCur >= cutsReq;
    var nwOk = nwReq <= 0 || nwCur >= nwReq;
    var matOk = matReq <= 0 || matHave >= matReq;
    var spOk = spReq <= 0 || spCur >= spReq;
    var cashOkForOmega = uCfg.id !== "univ_6" || (state.cash || 0) >= nwReq;

    var pctParts = [];
    if (cutsReq > 0) pctParts.push(Math.min(1, cutsCur / cutsReq));
    if (nwReq > 0) pctParts.push(Math.min(1, Math.max(0, nwCur) / nwReq));
    if (matReq > 0) pctParts.push(Math.min(1, matHave / matReq));
    if (spReq > 0) pctParts.push(Math.min(1, spCur / spReq));
    var overallPct = conquered
      ? 100
      : (pctParts.length ? Math.round((pctParts.reduce(function (a, b) { return a + b; }, 0) / pctParts.length) * 100) : 0);

    return {
      id: uCfg.id,
      unlocked: unlocked,
      conquered: conquered,
      cutsCur: cutsCur,
      cutsReq: cutsReq,
      cutsOk: cutsOk,
      nwCur: nwCur,
      nwReq: nwReq,
      nwOk: nwOk,
      matId: g.matId,
      matHave: matHave,
      matReq: matReq,
      matOk: matOk,
      specialKey: spKey,
      specialLabel: g.specialLabel || "",
      spCur: spCur,
      spReq: spReq,
      spOk: spOk,
      cashOkForOmega: cashOkForOmega,
      canConquer: unlocked && !conquered && cutsOk && nwOk && matOk && spOk && cashOkForOmega,
      overallPct: overallPct
    };
  }

  function canConquerUniverse(univId) {
    var prog = getUniverseProgress(univId);
    return !!(prog && prog.canConquer);
  }

  function conquerUniverse(univId) {
    markManualInteraction();
    var targetId = univId || getActiveUniverseId();
    var uCfg = getUniverseCfg(targetId);
    if (!uCfg || !canConquerUniverse(targetId)) return false;

    if (targetId === "univ_6") {
      if (state.milestones && !state.milestones.ms_omega) {
        return buyMilestone("ms_omega");
      }
      state.multiverse.conquered.univ_6 = true;
      state.multiverse.finaleComplete = true;
      emit("multiverseFinale", {
        netWorth: calcNetWorth(),
        activePlayMin: round2((state.activePlayTimeSec || 0) / 60),
        totalPlayMin: round2((state.playTimeSec || 0) / 60)
      });
      emit("stateChange", state);
      save();
      return true;
    }

    var g = uCfg.goal || {};
    if (g.matId && (g.matCost || 0) > 0) {
      state.materials[g.matId] = Math.max(0, (state.materials[g.matId] || 0) - g.matCost);
    }

    state.multiverse.conquered[targetId] = true;
    state.earthHqPerSec = computeEarthHqPerSec();
    state.bankYieldPerSec = computeBankYieldPerSec();
    state.spaceStationPerSec = computeSpaceStationPerSec();

    addLog(
      "👑 征服【" + uCfg.name + "】！点亮永久【" + uCfg.monumentName + "】——" + uCfg.rewardDesc,
      "gem"
    );
    recordMilestoneEvent("conquer_" + targetId, "征服平行宇宙：" + uCfg.name);
    recordHistoryPoint();
    emit("milestone", { msId: "conquer_" + targetId, name: "征服 " + uCfg.name + " · 点亮" + uCfg.monumentName });

    var list = D().MULTIVERSE_UNIVERSES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === targetId && list[i + 1]) {
        switchUniverse(list[i + 1].id);
        return true;
      }
    }

    emit("sound", { sfx: "milestone" });
    emit("stateChange", state);
    save();
    return true;
  }

  // ---------------------------------------------------------------------------
  // Simulation Loop (tick & Automation)
  // ---------------------------------------------------------------------------
  function hasActivePipelineProgress() {
    var i;
    var activeWin = getActiveWindowSlots();
    for (i = 0; i < activeWin; i++) {
      if (state.windowSlots[i] && state.windowSlots[i].working) return true;
    }
    var activeCut = getActiveCutSlots();
    var cutterCfg = getCutterTierCfg(getTechLv("tech_cutter_tier"));
    for (i = 0; i < activeCut; i++) {
      var cs = state.cutSlots[i];
      if (!cs) continue;
      if (cs.repairing) return true;
      if (cs.stoneId && cs.durability > 0 && (cutterCfg.autoCut || cs.holdingBoost || (cs.manualBoostPulseSec || 0) > 0)) return true;
    }
    var activePol = getActivePolishSlots();
    for (i = 0; i < activePol; i++) {
      if (state.polishSlots[i] && state.polishSlots[i].rawItem) return true;
    }
    return false;
  }

  function stepAutomationInternal() {
    var activeWin = getActiveWindowSlots();
    var i, ws;

    // 1. Auto-buy into empty window slots (safe: never overdrafts)
    if (getTechLv("tech_auto_buy") >= 1 && state.autoBuyEnabled && state.cash >= 0) {
      var selId = state.selectedStoneId;
      if (isStoneUnlocked(selId)) {
        var price = getStoneDiscountedPrice(selId);
        for (i = 0; i < activeWin; i++) {
          if (!state.windowSlots[i] && state.cash >= price) {
            buyStoneToWindow(selId);
          }
        }
      }
    }

    // 2. Auto X-Ray scanner with per-rarity rules (ONLY runs when station mode is actually "xray"!)
    var autoXrayOn =
      state.gems.gem_space &&
      state.windowStationMode === "xray" &&
      getTechLv("tech_auto_xray") >= 1 &&
      state.autoRules &&
      state.autoRules.autoXrayEnabled;

    if (autoXrayOn) {
      var xActions = (state.autoRules && state.autoRules.xrayActions) || { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
      for (i = 0; i < activeWin; i++) {
        ws = state.windowSlots[i];
        if (!ws || ws.lockedManual || ws.gemIntercepted) continue;
        if (!ws.working && !ws.xrayDone) {
          ws.mode = "xray";
          startWindowOpen(i);
        } else if (ws.xrayDone) {
          if (
            ws.xrayResult === "gem_alert" ||
            ws.gemIntercepted ||
            (ws.truth && (ws.truth.isSuspectedGem || ws.truth.gemId))
          ) {
            ws.gemIntercepted = true;
            continue;
          }
          var rRank = clamp((ws.truth && ws.truth.rarityRank) || 1, 1, 5);
          var act = xActions[rRank] || xActions[String(rRank)] || (rRank <= 1 ? "sell" : "cut");
          if (act === "sell") {
            sellSemiOpen(i);
          } else if (act === "cut") {
            sendWindowToCutter(i);
          }
          // "manual" -> intentionally left for player!
        }
      }
    }

    // 2.5 Auto-Deliver Collector Orders (Bank Grade A tech_auto_order: runs BEFORE autoSellShowcase!)
    var autoOrderOn =
      getTechLv("tech_auto_order") >= 1 &&
      state.autoRules &&
      state.autoRules.autoDeliverOrders &&
      isOrdersUnlocked() &&
      state.showcase.length > 0;

    if (autoOrderOn && Array.isArray(state.orders) && state.orders.length > 0) {
      for (var oi = 0; oi < state.orders.length; oi++) {
        var ord = state.orders[oi];
        if (ord && getMatchingShowcaseItems(ord).length > 0) {
          deliverOrder(oi);
          if (!state.showcase.length) break;
        }
      }
    }

    // 3a. Finished Showcase Auto-Sell (strictly gated by autoSellShowcase toggle!)
    var autoSellShowcaseOn =
      getTechLv("tech_auto_sell") >= 1 &&
      state.autoRules &&
      state.autoRules.autoSellShowcase;

    if (autoSellShowcaseOn && state.showcase.length > 0) {
      var reservedMap = state.autoRules.autoSellKeepForOrders ? getOrderReservedUidMap() : null;
      var keptShowcase = [];
      var soldShowcaseCash = 0;
      var soldShowcaseCount = 0;
      for (i = 0; i < state.showcase.length; i++) {
        var sItem = state.showcase[i];
        if (sItem.locked || (reservedMap && reservedMap[sItem.uid])) {
          keptShowcase.push(sItem);
        } else {
          soldShowcaseCash = round2(soldShowcaseCash + getShowcaseLiveValue(sItem));
          soldShowcaseCount += 1;
        }
      }
      if (soldShowcaseCount > 0) {
        state.showcase = keptShowcase;
        addCash(soldShowcaseCash, true);
      }
    }

    // 3b. Raw Tray Auto-Sell (strictly governed by autoSellRawBelowRank: 1=OFF, 2=R1, 3=<=R2, 4=<=R3, 5=<=R4, 6=ALL!)
    var rawAutoSellUnlocked = getTechLv("tech_auto_sell") >= 1 || getTechLv("tech_smart_filter") >= 1;
    var rawSellThreshold = getAutoSellRawBelowRank();
    if (rawAutoSellUnlocked && rawSellThreshold >= 2 && state.rawTray.length > 0) {
      var keptRaw = [];
      var soldRawCash = 0;
      var soldRawCount = 0;
      for (i = 0; i < state.rawTray.length; i++) {
        var rItem = state.rawTray[i];
        if ((rItem.rarityRank || 0) < rawSellThreshold) {
          soldRawCash = round2(soldRawCash + getRawItemLiveValue(rItem));
          soldRawCount += 1;
        } else {
          keptRaw.push(rItem);
        }
      }
      if (soldRawCount > 0) {
        state.rawTray = keptRaw;
        addCash(soldRawCash, true);
      }
    }

    // 4. Smart Auto-Filter for Windowing Mode & Per-Slot Polish Routing
    var smartOn =
      getTechLv("tech_smart_filter") >= 1 &&
      state.autoRules &&
      state.autoRules.enabled;

    if (smartOn) {
      var targetCount = clamp(Number(state.autoRules.windowTargetCount) || 2, 1, 5);
      var minRatio = Number(state.autoRules.minSemiRatioToCut);
      if (isNaN(minRatio)) minRatio = 0.72;

      for (i = 0; i < activeWin; i++) {
        ws = state.windowSlots[i];
        if (!ws || ws.mode !== "window" || ws.lockedManual || ws.gemIntercepted || ws.working) continue;

        if (ws.windowsOpened < targetCount && ws.infoPct < 100) {
          startWindowOpen(i);
        } else {
          var ratio = (ws.semiOffer || 0) / Math.max(0.01, ws.buyPrice || 1);
          var lastClue = ws.clues && ws.clues.length ? ws.clues[ws.clues.length - 1] : null;
          var clueLooksJunk = lastClue && lastClue.rankHint <= 1 && ratio < 0.85;
          if (ratio < minRatio || clueLooksJunk) {
            sellSemiOpen(i);
          } else {
            sendWindowToCutter(i);
          }
        }
      }
    }

    // 5. Independent Dynamic Auto-Polish Routing (decoupled from Era-1 window rubbing)
    if (isAutoPolishActive() && state.rawTray.length > 0) {
      var activePol = getActivePolishSlots();
      for (var p = 0; p < activePol; p++) {
        if (state.polishSlots[p]) continue;
        if (!state.rawTray.length) break;

        var bestIdx = -1;
        var bestVal = -1;
        var bestMode = null;
        for (var r = 0; r < state.rawTray.length; r++) {
          var cand = state.rawTray[r];
          var modeForCand = determineAutoPolishMode(cand);
          if (!modeForCand) continue;
          var valForCand = Number(cand.baseValue) || 0;
          if (valForCand > bestVal) {
            bestVal = valForCand;
            bestIdx = r;
            bestMode = modeForCand;
          }
        }

        if (bestIdx !== -1 && bestMode) {
          var picked = state.rawTray.splice(bestIdx, 1)[0];
          if (!Array.isArray(state.polishSlotModes)) {
            state.polishSlotModes = ["master", "master", "master"];
          }
          state.polishSlotModes[p] = bestMode;
          if (startPolishInSlot(p, picked, { kind: "clawLift", fromUid: picked.uid, duration: 0.65 })) {
            emit("pipelineTransit", {
              kind: "clawLift",
              fromUid: picked.uid,
              toLane: p,
              sprite: picked.sprite,
              color: picked.color,
              name: picked.name,
              duration: 0.65
            });
          }
        }
      }
    }
  }

  function stepAutomation() {
    inAutomationStep = true;
    try {
      stepAutomationInternal();
    } finally {
      inAutomationStep = false;
    }
  }

  function stepSimulation(dt) {
    state.playTimeSec = round4((state.playTimeSec || 0) + dt);

    // Track active play time vs AFK idle (> 20s without user interaction AND no active progression)
    var sinceInteractSec = (Date.now() - lastInteractionWallMs) / 1000;
    var isRecentInteraction = sinceInteractSec < IDLE_AFK_THRESHOLD_SEC;
    var isProgressing = hasActivePipelineProgress();

    if (isRecentInteraction) {
      state.handsOnPlayTimeSec = round4((state.handsOnPlayTimeSec || 0) + dt);
    }
    if (isRecentInteraction || isProgressing) {
      state.activePlayTimeSec = round4((state.activePlayTimeSec || 0) + dt);
    } else {
      state.idleSkippedSec = round4((state.idleSkippedSec || 0) + dt);
    }

    // 1. Era 2 Earth HQ Passive Income
    if (state.era >= 2) {
      state.earthHqPerSec = computeEarthHqPerSec();
      if (state.earthHqPerSec > 0) {
        addCash(state.earthHqPerSec * dt, true);
      }
    }

    // 1b. Central Bank Passive Lending Income (ms_bank)
    if (state.milestones && state.milestones.ms_bank) {
      state.bankYieldPerSec = computeBankYieldPerSec();
      if (state.bankYieldPerSec > 0) {
        addCash(state.bankYieldPerSec * dt, true);
      }
    } else {
      state.bankYieldPerSec = 0;
    }

    // 1c. Era 3 Space Station Passive Income
    if (state.era >= 3) {
      state.spaceStationPerSec = computeSpaceStationPerSec();
      if (state.spaceStationPerSec > 0) {
        addCash(state.spaceStationPerSec * dt, true);
      }
    } else {
      state.spaceStationPerSec = 0;
    }

    // 2. Red-Eye Timer & Cooldown (Permanent inside U1 Crimson Gambler & U6 Finale)
    if (isUniverseActive("univ_1") || isUniverseActive("univ_6")) {
      state.redEye.active = true;
      state.redEye.remainingSec = 60;
      state.redEye.cooldownSec = 0;
    } else if (state.redEye.active) {
      state.redEye.remainingSec -= dt;
      if (state.redEye.remainingSec <= 0) {
        state.redEye.active = false;
        state.redEye.remainingSec = 0;
        state.redEye.cooldownSec = RED_EYE_COOLDOWN_SEC;
        state.redEye.pityLeft = 0;
        addLog("🧊 红眼暴走结束，冷静下来继续稳健经营。", "info");
        emit("redEyeEnd", {});
      }
    } else if ((state.redEye.cooldownSec || 0) > 0) {
      state.redEye.cooldownSec = Math.max(0, state.redEye.cooldownSec - dt);
    }

    // 3. Bank Loan Countdown (paused while uiPausedTimers is true)
    if (state.bank && state.bank.activeLoan && !state.uiPausedTimers) {
      state.bank.activeLoan.remainingSec -= dt;
      if (state.bank.activeLoan.remainingSec <= 0) {
        state.bank.activeLoan.remainingSec = 0;
        handleLoanExpiry();
      }
    }

    // 4. Collector Orders Refresh Timer (Market system removed in v3.1)
    if (isOrdersUnlocked()) {
      if (!state.orders || !state.orders.length) {
        populateOrders(false);
      } else {
        state.orderRefreshTimer = (state.orderRefreshTimer || ORDER_REFRESH_SEC) - dt;
        if (state.orderRefreshTimer <= 0) {
          populateOrders(true);
        }
      }
    }

    // 5. Left Station Progress (Tier-Scaled X-Ray Work + Readable Speed Floors to eliminate strobe flashing!)
    var activeWin = getActiveWindowSlots();
    var redEyeMult = state.redEye.active ? 2.0 : 1.0;
    var globalTimeBoost = getGlobalTimeBoost();
    var probeSpeedMult = getProbeSpeedMult();
    var xraySpeedMult = (1 + 0.25 * getTechLv("tech_xray_speed")) * (state.milestones.ms_5 ? 1.5 : 1.0);
    var inU2 = isUniverseActive("univ_2");
    var inU6 = isUniverseActive("univ_6");
    var i;

    for (i = 0; i < activeWin; i++) {
      var ws = state.windowSlots[i];
      if (!ws || !ws.working) continue;
      var stoneCfg = getStoneCfg(ws.stoneId);
      if (!stoneCfg) {
        ws.working = false;
        continue;
      }
      var actionDur;
      if (ws.mode === "xray") {
        var xrayWork = Number(stoneCfg.xrayWork) || (XRAY_BASE_SEC * Math.pow(1.45, Math.max(0, (stoneCfg.tier || 8) - 8)));
        actionDur = xrayWork / (xraySpeedMult * globalTimeBoost * redEyeMult);
        if (inU2) {
          actionDur = clamp(actionDur, 0.65, 0.85);
        } else if (inU6) {
          actionDur = clamp(actionDur, 0.85, 1.15);
        } else {
          actionDur = Math.max(0.75, actionDur);
        }
      } else {
        if ((stoneCfg.tier || 1) >= 9) {
          // High-tier cosmic/multiverse stones CAN be physically rubbed, just very slowly (encourages X-Ray!)
          var cosmicRubWork = (stoneCfg.windowSec || 3.2) * Math.pow(1.42, (stoneCfg.tier || 9) - 8) * 3.6;
          actionDur = (cosmicRubWork * probeSpeedMult) / (redEyeMult * Math.sqrt(globalTimeBoost));
          actionDur = clamp(actionDur, 4.8, 22.0);
        } else {
          actionDur = ((stoneCfg.windowSec || 1.8) * probeSpeedMult) / (redEyeMult * globalTimeBoost);
          actionDur = Math.max(inU2 ? 0.55 : 0.65, actionDur);
        }
      }
      ws.progress += dt / actionDur;
      if (ws.progress >= 1) {
        completeWindowAction(i);
      }
    }

    // 6.5 Physical Belt & Chute Transit Settlement (items ONLY land after 1.0s belt / 0.65s chute completes!)
    var anyTransitLanded = false;
    if (Array.isArray(state.inTransitRaw) && state.inTransitRaw.length > 0) {
      for (i = state.inTransitRaw.length - 1; i >= 0; i--) {
        var trRaw = state.inTransitRaw[i];
        trRaw.remaining = Math.max(0, (trRaw.remaining || 0) - dt);
        if (trRaw.remaining <= 0) {
          state.inTransitRaw.splice(i, 1);
          if (trRaw.item) {
            if (trRaw.dest === "sell") {
              addCash(getRawItemLiveValue(trRaw.item), true);
            } else {
              pushRawItemToTray(trRaw.item);
              emit("rawArrived", { item: trRaw.item });
            }
            anyTransitLanded = true;
          }
        }
      }
    }
    if (Array.isArray(state.inTransitShowcase) && state.inTransitShowcase.length > 0) {
      for (i = state.inTransitShowcase.length - 1; i >= 0; i--) {
        var trSc = state.inTransitShowcase[i];
        trSc.remaining = Math.max(0, (trSc.remaining || 0) - dt);
        if (trSc.remaining <= 0) {
          state.inTransitShowcase.splice(i, 1);
          if (Array.isArray(trSc.items) && trSc.items.length > 0) {
            for (var sIdx = 0; sIdx < trSc.items.length; sIdx++) {
              state.showcase.push(trSc.items[sIdx]);
            }
            enforceShowcaseCapacity(trSc.uidMap || null);
            anyTransitLanded = true;
          }
        }
      }
    }

    // 6. Automation rules (Auto-Buy, Auto-X-Ray, Auto-Order, Early Auto-Sell, Smart Filter, Per-Slot Polish)
    stepAutomation();

    // 7. Middle Station Progress (Wire Cutter with Physical 1.0s Belt Arrival Lock)
    var activeCut = getActiveCutSlots();
    var cutterCfg = getCutterTierCfg(getTechLv("tech_cutter_tier"));
    var sawDpsMult = getSawDpsMult();
    var cosmicDpsMult = getCosmicCutterDpsMult();
    var era3Resonance = (state.era || 1) >= 3 ? 2.0 : 1.0;
    var autoCoolant = getTechLv("tech_auto_coolant") >= 1 || !!cutterCfg.maintenanceFree;

    for (i = 0; i < activeCut; i++) {
      var cs = state.cutSlots[i];
      if (!cs) continue;

      // Stone is still physically riding Belt A (1.0s): DO NOT cut or clamp yet!
      if (cs.stoneId && (cs.transitRemaining || 0) > 0) {
        cs.transitRemaining = Math.max(0, cs.transitRemaining - dt);
        if (cs.transitRemaining <= 0) {
          cs.transitRemaining = 0;
          emit("stateChange", state);
        }
        continue;
      }

      if ((cs.manualBoostPulseSec || 0) > 0) {
        cs.manualBoostPulseSec = Math.max(0, cs.manualBoostPulseSec - dt);
      }

      if (autoCoolant) {
        if (cs.durability <= 0 || cs.repairing) {
          cs.durability = cs.maxDurability;
          cs.repairing = false;
          cs.repairProg = 0;
        }
      } else {
        // Auto-trigger free cooldown recovery when durability hits 0 so early machines NEVER deadlock!
        if (cs.durability <= 0 && !cs.repairing) {
          cs.repairing = true;
          cs.repairProg = 0;
          emit("sound", { sfx: "repair_start" });
        }
        if (cs.repairing) {
          var repSec = (cutterCfg.repairSec || 2.2) / redEyeMult;
          cs.repairProg += dt / Math.max(0.2, repSec);
          if (cs.repairProg >= 1) {
            cs.durability = cs.maxDurability;
            cs.repairing = false;
            cs.repairProg = 0;
            emit("sound", { sfx: "repair_done" });
          }
          continue;
        }
      }

      var boostActive = !!(cs.holdingBoost || (cs.manualBoostPulseSec || 0) > 0);
      if (!cs.stoneId || cs.durability <= 0) continue;
      if (!cutterCfg.autoCut && !boostActive) continue;

      var holdMult = boostActive ? 2.5 : 1.0;
      var dps = cutterCfg.baseDps * sawDpsMult * cosmicDpsMult * holdMult * redEyeMult * globalTimeBoost * era3Resonance;
      if (cs.hpMax > 0) {
        if (inU2) {
          // Silky ~0.80s high-speed waterfall (zero 0.2s lag strobe!)
          var u2TargetDps = cs.hpMax / 0.80;
          dps = Math.max(dps, u2TargetDps);
          dps = Math.min(dps, cs.hpMax / 0.65);
        } else if (inU6) {
          var u6TargetDps = cs.hpMax / 1.10;
          dps = Math.max(dps, u6TargetDps);
          dps = Math.min(dps, cs.hpMax / 0.85);
        } else {
          var minCutSec = (cs.tier || 1) >= 8 ? 0.75 : 0.45;
          dps = Math.min(dps, cs.hpMax / minCutSec);
        }
      }
      cs.hpCur -= dps * dt;
      if (cs.hpCur <= 0) {
        completeCut(i);
      }
    }

    // 8. Right Station Progress (Tier-Scaled Polish with Physical Belt/Claw Arrival Lock)
    var activePol = getActivePolishSlots();
    var polSpeedTotal = getPolishSpeedMult() * (state.redEye.active ? 1.35 : 1.0);
    var anyPolCompleted = false;
    for (i = 0; i < activePol; i++) {
      var ps = state.polishSlots[i];
      if (!ps || !ps.rawItem) continue;
      // Jade is still riding Belt B (1.0s) or lifted by Overhead Gantry Claw (0.65s): DO NOT start polishing yet!
      if ((ps.transitRemaining || 0) > 0) {
        ps.transitRemaining = Math.max(0, ps.transitRemaining - dt);
        if (ps.transitRemaining <= 0) {
          ps.transitRemaining = 0;
          emit("stateChange", state);
        }
        continue;
      }
      var baseDur = ps.baseDurationSec || ps.durationSec || 8.0;
      var liveDur = baseDur / polSpeedTotal;
      if (inU2) {
        liveDur = clamp(liveDur, 0.75, 1.05);
      } else if (inU6) {
        liveDur = clamp(liveDur, 1.00, 1.35);
      } else {
        liveDur = Math.max(0.90, liveDur);
      }
      ps.durationSec = round2(liveDur);
      ps.progress += dt / liveDur;
      if (ps.progress >= 1) {
        completePolish(i);
        anyPolCompleted = true;
      }
    }

    // Immediate post-arrival automation pass so auto-order / auto-sell reacts cleanly upon landing
    if (anyPolCompleted || anyTransitLanded) {
      stepAutomation();
      emit("stateChange", state);
    }

    // 9. History Sampler for Red-Line Chart
    if (state.playTimeSec - lastHistorySampleSec >= HISTORY_SAMPLE_INTERVAL_SEC) {
      recordHistoryPoint();
    }
  }

  function recordHistoryPoint() {
    lastHistorySampleSec = state.playTimeSec;
    if (!Array.isArray(state.history)) state.history = [];
    state.history.push({
      tMin: round2(state.playTimeSec / 60),
      activeMin: round2((state.activePlayTimeSec || 0) / 60),
      worth: calcNetWorth()
    });
    if (state.history.length > HISTORY_MAX_POINTS) {
      var compacted = [state.history[0]];
      for (var i = 1; i < state.history.length - 1; i += 2) {
        compacted.push(state.history[i]);
      }
      compacted.push(state.history[state.history.length - 1]);
      state.history = compacted;
    }
  }

  function tick(dtSec) {
    if (!initialized) init();
    if (state.bossPaused) return;
    var rawDt = clamp(Number(dtSec) || 0, 0, 0.25);
    if (rawDt <= 0) return;

    var scale = Math.max(1, Number(state.timeScale) || 1);
    var remaining = rawDt * scale;
    while (remaining > 0.00001) {
      var step = remaining > MAX_STEP_DT ? MAX_STEP_DT : remaining;
      stepSimulation(step);
      remaining -= step;
    }

    autoSaveAccSec += rawDt;
    if (autoSaveAccSec >= AUTO_SAVE_INTERVAL_SEC) {
      autoSaveAccSec = 0;
      save();
    }
  }

  // ---------------------------------------------------------------------------
  // Playtest Analytics Export
  // ---------------------------------------------------------------------------
  function getCurrentActLabel() {
    if (state.era >= 3) {
      if (state.multiverse && state.multiverse.finaleComplete) {
        return "Era 3 Multiverse King (6/6)";
      }
      var uCfg = getUniverseCfg(getActiveUniverseId());
      return "Era 3 Multiverse (" + (uCfg ? uCfg.badge : "U1") + " · " + getConqueredUniverseCount() + "/6)";
    }
    if (state.era >= 2) {
      return "Era 2 Cosmic (T" + getMaxUnlockedStoneTier() + ")";
    }
    var maxT = getMaxUnlockedStoneTier();
    if (maxT <= 3) return "Act 1 (T1-T3)";
    if (maxT === 4) return "Act 2 (T4)";
    if (maxT <= 6) return "Act 3 (T5-T6)";
    return "Act 4 (T7-T8)";
  }

  function findMilestoneEventByKey(key) {
    var list = state.milestoneEvents || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === key) return list[i];
    }
    return null;
  }

  function exportAnalyticsReport() {
    var ownedGems = [];
    var gems = D().SIX_GEMS || [];
    var i;
    for (i = 0; i < gems.length; i++) {
      if (state.gems && state.gems[gems[i].id]) ownedGems.push(gems[i].id);
    }

    var ownedMilestones = [];
    var msList = D().MILESTONES || [];
    for (i = 0; i < msList.length; i++) {
      if (state.milestones && state.milestones[msList[i].id]) ownedMilestones.push(msList[i].id);
    }

    var totalTechLevels = 0;
    if (state.techLevels) {
      var tKeys = Object.keys(state.techLevels);
      for (i = 0; i < tKeys.length; i++) {
        totalTechLevels += Number(state.techLevels[tKeys[i]]) || 0;
      }
    }

    // Downsample red-line curve to <= 36 crisp points for readable JSON export
    var hist = Array.isArray(state.history) ? state.history : [];
    var sampled = [];
    if (hist.length <= 36) {
      sampled = hist.slice();
    } else {
      var stride = (hist.length - 1) / 35;
      for (var s = 0; s < 35; s++) {
        sampled.push(hist[Math.round(s * stride)]);
      }
      sampled.push(hist[hist.length - 1]);
    }

    var report = {
      version: "v3.5",
      exportedAt: new Date().toISOString(),
      summary: {
        era: state.era || 1,
        act: getCurrentActLabel(),
        maxStoneTier: getMaxUnlockedStoneTier(),
        selectedStoneId: state.selectedStoneId,
        activePlayMin: round2((state.activePlayTimeSec || 0) / 60),
        handsOnMin: round2((state.handsOnPlayTimeSec || 0) / 60),
        totalPlayMin: round2((state.playTimeSec || 0) / 60),
        idleSkippedMin: round2((state.idleSkippedSec || 0) / 60),
        timeScale: state.timeScale || 1,
        cash: round2(state.cash || 0),
        netWorth: calcNetWorth(),
        totalEarned: round2(state.totalEarned || 0),
        creditScore: (state.bank && state.bank.creditScore) || 0,
        bankOwned: !!(state.milestones && state.milestones.ms_bank),
        bankYieldPerSec: state.bankYieldPerSec || 0,
        spaceStationPerSec: state.spaceStationPerSec || 0,
        ordersCompleted: state.ordersCompletedCount || 0,
        redEyeTriggers: (state.redEye && state.redEye.triggerCount) || 0,
        ownedGems: ownedGems,
        ownedMilestones: ownedMilestones,
        conqueredUniverses: getConqueredUniverseCount(),
        finaleComplete: !!(state.multiverse && state.multiverse.finaleComplete),
        kingName: (state.multiverse && state.multiverse.kingName) || "",
        totalTechLevels: totalTechLevels
      },
      bottlenecks: {
        b1_polishUnlocked: findMilestoneEventByKey("polish_lv1"),
        b2_t5Unlocked: findMilestoneEventByKey("lic_t5"),
        b3_t7Unlocked: findMilestoneEventByKey("lic_t7"),
        era2_ascended: findMilestoneEventByKey("era2_ascend"),
        era3_ascended: findMilestoneEventByKey("era3_ascend")
      },
      milestoneEvents: (state.milestoneEvents || []).slice(),
      devJumpEvents: (state.devJumpEvents || []).slice(),
      redLineCurve: sampled.map(function (pt) {
        return {
          tMin: pt.tMin || 0,
          activeMin: pt.activeMin !== undefined ? pt.activeMin : (pt.tMin || 0),
          worth: pt.worth || 0
        };
      })
    };

    return JSON.stringify(report, null, 2);
  }

  function sampleHistoryCurve(hist, maxPoints) {
    var list = Array.isArray(hist) ? hist : [];
    if (list.length <= maxPoints) return list.slice();
    if (maxPoints <= 1) return [list[list.length - 1]];
    var out = [];
    var stride = (list.length - 1) / (maxPoints - 1);
    for (var s = 0; s < maxPoints - 1; s++) {
      out.push(list[Math.round(s * stride)]);
    }
    out.push(list[list.length - 1]);
    return out;
  }

  function buildGithubIssueUrl(owner, repo) {
    var ghOwner = owner || "PHY4L";
    var ghRepo = repo || "Lingshan-Kaiyu";
    var fullReport = JSON.parse(exportAnalyticsReport());
    var s = fullReport.summary;
    var b = fullReport.bottlenecks || {};
    var devJumps = Array.isArray(state.devJumpEvents) ? state.devJumpEvents : [];

    var title = "[Playtest v3.5] " + s.act + " | Active " + s.activePlayMin + "m | NW " + fmtCash(s.netWorth);

    function fmtBnRow(label, ev) {
      if (!ev) return "| `" + label + "` | - | - | - |";
      return "| `" + label + "` | " + ev.activeMin + "m | " + ev.tMin + "m | " + fmtCash(ev.netWorth) + " |";
    }

    function assembleUrl(maxCurvePts, includeDevJumpsList) {
      var curve = sampleHistoryCurve(state.history, maxCurvePts).map(function (pt) {
        return {
          t: round2(pt.tMin || 0),
          a: round2(pt.activeMin !== undefined ? pt.activeMin : (pt.tMin || 0)),
          w: Math.round(Number(pt.worth) || 0)
        };
      });

      var compactJson = {
        v: "v3.5",
        era: s.era,
        act: s.act,
        maxT: s.maxStoneTier,
        actMin: s.activePlayMin,
        handMin: s.handsOnMin,
        totMin: s.totalPlayMin,
        idleMin: s.idleSkippedMin,
        nw: Math.round(s.netWorth || 0),
        cash: Math.round(s.cash || 0),
        credit: s.creditScore,
        bank: s.bankOwned ? Math.round(s.bankYieldPerSec || 0) : 0,
        orders: s.ordersCompleted,
        redEye: s.redEyeTriggers,
        techLv: s.totalTechLevels,
        gems: s.ownedGems,
        ms: s.ownedMilestones,
        mvDone: s.conqueredUniverses,
        finale: s.finaleComplete ? 1 : 0,
        devJumps: includeDevJumpsList ? devJumps.map(function (d) { return d.stage + "@" + d.tMin; }) : devJumps.length,
        bn: {
          b1: b.b1_polishUnlocked ? b.b1_polishUnlocked.activeMin : null,
          b2: b.b2_t5Unlocked ? b.b2_t5Unlocked.activeMin : null,
          b3: b.b3_t7Unlocked ? b.b3_t7Unlocked.activeMin : null,
          e2: b.era2_ascended ? b.era2_ascended.activeMin : null,
          e3: b.era3_ascended ? b.era3_ascended.activeMin : null
        },
        curve: curve
      };

      var lines = [
        "### Lingshan-Kaiyu v3.5 Playtest Report",
        "",
        "**Summary**: `v3.5` | Era " + s.era + " (" + s.act + ") | Active `" + s.activePlayMin + "m` | Hands-On `" + s.handsOnMin + "m` | Idle Skipped `" + s.idleSkippedMin + "m` | Max Tier `T" + s.maxStoneTier + "` | Net Worth `" + fmtCash(s.netWorth) + "` | Credit `" + s.creditScore + "` | Bank `" + (s.bankOwned ? ("Owned " + fmtCash(s.bankYieldPerSec) + "/s") : "No") + "` | Gems `" + s.ownedGems.length + "/6` | Multiverse `" + s.conqueredUniverses + "/6` | Milestones `" + s.ownedMilestones.length + "` | Dev Jumps `" + devJumps.length + "`",
        "",
        "#### Bottleneck Timestamps",
        "| Bottleneck | Active Min | Total Min | Net Worth |",
        "| --- | ---: | ---: | ---: |",
        fmtBnRow("b1_polishUnlocked", b.b1_polishUnlocked),
        fmtBnRow("b2_t5Unlocked", b.b2_t5Unlocked),
        fmtBnRow("b3_t7Unlocked", b.b3_t7Unlocked),
        fmtBnRow("era2_ascended", b.era2_ascended),
        "",
        "#### Compact Telemetry JSON",
        "```json",
        JSON.stringify(compactJson),
        "```"
      ];

      var body = lines.join("\n");
      return (
        "https://github.com/" + ghOwner + "/" + ghRepo + "/issues/new?title=" +
        encodeURIComponent(title) + "&body=" + encodeURIComponent(body)
      );
    }

    var url = assembleUrl(20, true);
    if (url.length >= 4400) url = assembleUrl(14, false);
    if (url.length >= 4400) url = assembleUrl(8, false);
    return url;
  }

  // ---------------------------------------------------------------------------
  // Stats Summary
  // ---------------------------------------------------------------------------
  function getStatsSummary() {
    return {
      netWorth: calcNetWorth(),
      cutDps: getSingleCutterBaseDps(),
      windowInfoStep: getWindowInfoStep(),
      maxPolishTier: getMaxPolishTier(),
      activeWindowSlots: getActiveWindowSlots(),
      activeCutSlots: getActiveCutSlots(),
      activePolishSlots: getActivePolishSlots(),
      maxTray: getMaxRawTray(),
      maxRawTray: getMaxRawTray(),
      maxShowcase: getMaxShowcase(),
      marketUnlocked: false,
      bankUnlocked: isBankUnlocked(),
      bankOwned: !!(state.milestones && state.milestones.ms_bank),
      bankYieldPerSec: state.bankYieldPerSec || 0,
      ordersUnlocked: isOrdersUnlocked(),
      windowStationMode: state.windowStationMode || "window",
      sellPremiumMult: round2(getSellPremiumMult()),
      orderReputationBonus: getOrderReputationBonus(),
      discountMult: round2(getStoneDiscountMult()),
      junkWage: getJunkWage(),
      earthHqPerSec: state.earthHqPerSec || 0,
      spaceStationPerSec: state.spaceStationPerSec || 0,
      activeUniverseId: getActiveUniverseId(),
      conqueredUniverseCount: getConqueredUniverseCount(),
      finaleComplete: !!(state.multiverse && state.multiverse.finaleComplete),
      kingName: (state.multiverse && state.multiverse.kingName) || "",
      negativeBankActive: isNegativeBankActive(),
      effectiveBankLimit: getEffectiveBankLimit(),
      ownedGemCount: getOwnedGemCount(),
      activePlayMin: round2((state.activePlayTimeSec || 0) / 60),
      idleSkippedMin: round2((state.idleSkippedSec || 0) / 60)
    };
  }

  // ---------------------------------------------------------------------------
  // Dev Test Helpers (for Prototype Toolbar)
  // ---------------------------------------------------------------------------
  function devSetTimeScale(mult) {
    markManualInteraction();
    var m = Number(mult) || 1;
    if (m <= 0) m = 1;
    state.timeScale = m;
    addLog("⏩ 测试流速已切换为 ×" + m, "info");
    emit("stateChange", state);
  }

  function setTechClamped(techLevels, techId, lv) {
    var cfg = getTechCfg(techId);
    if (!cfg) return;
    techLevels[techId] = clamp(lv, 0, cfg.maxLevel || (cfg.levels ? cfg.levels.length : lv));
  }

  function setTierMat(materials, tier, qty) {
    var s = getStoneByTier(tier);
    if (s && s.materialId) {
      materials[s.materialId] = qty;
    } else {
      var m = getMaterialByTier(tier);
      if (m) materials[m.id] = qty;
    }
  }

  function buildSyntheticHistory(endMin, endWorth) {
    var pts = [];
    var anchors = [
      { m: 0, w: 25 },
      { m: 35, w: 420 },
      { m: 75, w: 4800 },
      { m: 92, w: 6800 },
      { m: 135, w: 85000 },
      { m: 185, w: 920000 },
      { m: 202, w: 1450000 },
      { m: 250, w: 38000000 },
      { m: 295, w: 260000000 },
      { m: 312, w: 480000000 },
      { m: 345, w: 58000000000 },
      { m: 365, w: 120000000000 }
    ];
    for (var i = 0; i < anchors.length; i++) {
      if (anchors[i].m < endMin) {
        pts.push({ tMin: anchors[i].m, activeMin: anchors[i].m, worth: anchors[i].w });
      }
    }
    pts.push({ tMin: endMin, activeMin: endMin, worth: endWorth });
    return pts;
  }

  function devJumpToStage(stage) {
    markManualInteraction();
    var prevDevJumps = Array.isArray(state.devJumpEvents) ? state.devJumpEvents.slice() : [];
    var fresh = createDefaultState();
    var tl = fresh.techLevels;
    var mats = fresh.materials;
    var label = "";
    var allTechs, t, tier;

    if (stage === "b1") {
      fresh.cash = 4800;
      fresh.totalEarned = 18500;
      fresh.playTimeSec = 78 * 60;
      fresh.selectedStoneId = "stone_t3";
      setTechClamped(tl, "lic_t2", 1);
      setTechClamped(tl, "lic_t3", 1);
      setTechClamped(tl, "tech_cutter_tier", 1);
      setTechClamped(tl, "tech_saw_dps", 3);
      setTechClamped(tl, "tech_probe_power", 1);
      setTechClamped(tl, "tech_semi_haggle", 2);
      setTechClamped(tl, "tech_weight_bias", 2);
      setTechClamped(tl, "tech_auto_buy", 1);
      setTechClamped(tl, "tech_auto_sell", 1);
      setTechClamped(tl, "tech_sell_premium", 2);
      setTechClamped(tl, "tech_stone_discount", 1);
      setTechClamped(tl, "tech_junk_wage", 1);
      fresh.autoBuyEnabled = false;
      setTierMat(mats, 1, 120);
      setTierMat(mats, 2, 140);
      setTierMat(mats, 3, 200);
      fresh.history = buildSyntheticHistory(78, 4800);
      label = "瓶颈①（T3 · 78分，即将解锁加工台与金刚石线锯）";
    } else if (stage === "b2") {
      fresh.cash = 920000;
      fresh.totalEarned = 2800000;
      fresh.playTimeSec = 188 * 60;
      fresh.selectedStoneId = "stone_t4";
      setTechClamped(tl, "lic_t2", 1);
      setTechClamped(tl, "lic_t3", 1);
      setTechClamped(tl, "lic_t4", 1);
      setTechClamped(tl, "tech_cutter_tier", 2);
      setTechClamped(tl, "tech_saw_dps", 6);
      setTechClamped(tl, "tech_polish_tier", 2);
      setTechClamped(tl, "tech_polish_speed", 3);
      setTechClamped(tl, "tech_master_craft", 2);
      setTechClamped(tl, "tech_expand_window", 1);
      setTechClamped(tl, "tech_expand_cut", 1);
      setTechClamped(tl, "tech_expand_polish", 1);
      setTechClamped(tl, "tech_probe_power", 2);
      setTechClamped(tl, "tech_semi_haggle", 3);
      setTechClamped(tl, "tech_weight_bias", 4);
      setTechClamped(tl, "tech_auto_buy", 1);
      setTechClamped(tl, "tech_auto_sell", 1);
      setTechClamped(tl, "tech_sell_premium", 4);
      setTechClamped(tl, "tech_stone_discount", 3);
      setTechClamped(tl, "tech_storage_expand", 1);
      setTechClamped(tl, "tech_junk_wage", 2);
      fresh.bank.creditScore = 44;
      fresh.ordersCompletedCount = 4;
      setTierMat(mats, 1, 200);
      setTierMat(mats, 2, 240);
      setTierMat(mats, 3, 320);
      setTierMat(mats, 4, 520);
      fresh.history = buildSyntheticHistory(188, 920000);
      label = "瓶颈②（T4 · 188分，即将开启银行信贷与 T5 公盘）";
    } else if (stage === "b3") {
      fresh.cash = 260000000;
      fresh.totalEarned = 850000000;
      fresh.playTimeSec = 298 * 60;
      fresh.selectedStoneId = "stone_t6";
      setTechClamped(tl, "lic_t2", 1);
      setTechClamped(tl, "lic_t3", 1);
      setTechClamped(tl, "lic_t4", 1);
      setTechClamped(tl, "lic_t5", 1);
      setTechClamped(tl, "lic_t6", 1);
      setTechClamped(tl, "tech_cutter_tier", 3);
      setTechClamped(tl, "tech_saw_dps", 10);
      setTechClamped(tl, "tech_polish_tier", 3);
      setTechClamped(tl, "tech_polish_speed", 6);
      setTechClamped(tl, "tech_master_craft", 4);
      setTechClamped(tl, "tech_expand_window", 2);
      setTechClamped(tl, "tech_expand_cut", 2);
      setTechClamped(tl, "tech_expand_polish", 2);
      setTechClamped(tl, "tech_smart_filter", 1);
      setTechClamped(tl, "tech_auto_coolant", 1);
      setTechClamped(tl, "tech_auto_buy", 1);
      setTechClamped(tl, "tech_auto_sell", 1);
      setTechClamped(tl, "tech_probe_power", 3);
      setTechClamped(tl, "tech_semi_haggle", 5);
      setTechClamped(tl, "tech_weight_bias", 6);
      setTechClamped(tl, "tech_sell_premium", 6);
      setTechClamped(tl, "tech_stone_discount", 5);
      setTechClamped(tl, "tech_storage_expand", 2);
      setTechClamped(tl, "tech_junk_wage", 3);
      fresh.autoRules.enabled = true;
      fresh.bank.creditScore = 385;
      fresh.bank.unlocked = true;
      fresh.ordersCompletedCount = 16;
      setTierMat(mats, 1, 300);
      setTierMat(mats, 2, 350);
      setTierMat(mats, 3, 450);
      setTierMat(mats, 4, 600);
      setTierMat(mats, 5, 900);
      setTierMat(mats, 6, 1250);
      fresh.history = buildSyntheticHistory(298, 260000000);
      label = "瓶颈③（T6 · 298分，冲刺水刀精切与外星陨石）";
    } else if (stage === "end1") {
      fresh.cash = 58000000000;
      fresh.totalEarned = 140000000000;
      fresh.playTimeSec = 345 * 60;
      fresh.selectedStoneId = "stone_t8";
      allTechs = D().TECHS || [];
      for (t = 0; t < allTechs.length; t++) {
        if ((allTechs[t].era || 1) === 1) {
          tl[allTechs[t].id] = allTechs[t].maxLevel || (allTechs[t].levels ? allTechs[t].levels.length : 1);
        }
      }
      fresh.milestones.ms_1 = true;
      fresh.milestones.ms_2 = true;
      fresh.milestones.ms_3 = false;
      fresh.autoRules.enabled = true;
      fresh.bank.creditScore = 700;
      fresh.bank.unlocked = true;
      fresh.ordersCompletedCount = 35;
      for (tier = 1; tier <= 7; tier++) {
        setTierMat(mats, tier, 1500);
      }
      setTierMat(mats, 8, 2000);
      fresh.history = buildSyntheticHistory(345, 58000000000);
      label = "第四幕终局（¥580亿，可立即购置【平平无奇的装饰品】体验二周目伏笔！）";
    } else if (stage === "era2") {
      fresh.era = 2;
      fresh.cash = 120000000000; // ¥1,200亿
      fresh.totalEarned = 280000000000;
      fresh.playTimeSec = 365 * 60;
      fresh.selectedStoneId = getStoneByTier(9) ? getStoneByTier(9).id : "stone_t8";
      fresh.windowStationMode = "xray";
      allTechs = D().TECHS || [];
      for (t = 0; t < allTechs.length; t++) {
        if ((allTechs[t].era || 1) === 1) {
          tl[allTechs[t].id] = allTechs[t].maxLevel || (allTechs[t].levels ? allTechs[t].levels.length : 1);
        }
      }
      fresh.milestones.ms_1 = true;
      fresh.milestones.ms_2 = true;
      fresh.milestones.ms_3 = true;
      fresh.gems.gem_space = true;
      fresh.guaranteedSpaceGemNextT8 = false;
      fresh.autoRules.enabled = true;
      fresh.autoRules.autoSellShowcase = true;
      fresh.bank.creditScore = 750;
      fresh.bank.unlocked = true;
      fresh.ordersCompletedCount = 40;
      for (tier = 1; tier <= 8; tier++) {
        setTierMat(mats, tier, 1500);
      }
      setTierMat(mats, 9, 250);
      fresh.history = buildSyntheticHistory(365, 120000000000);
      label = "二周目宇宙空间站（Era 2 · 已获宙空玉，T9与X光透视就绪，可直测 T10~T13 宇宙圣玉！）";
    } else if (stage === "era3") {
      fresh.era = 3;
      fresh.cash = 1.2e15; // ¥1,200万亿
      fresh.totalEarned = 2.5e15;
      fresh.playTimeSec = 460 * 60;
      fresh.selectedStoneId = "stone_t14";
      fresh.windowStationMode = "xray";
      allTechs = D().TECHS || [];
      for (t = 0; t < allTechs.length; t++) {
        if ((allTechs[t].era || 1) <= 2) {
          tl[allTechs[t].id] = allTechs[t].maxLevel || (allTechs[t].levels ? allTechs[t].levels.length : 1);
        }
      }
      fresh.milestones.ms_1 = true;
      fresh.milestones.ms_2 = true;
      fresh.milestones.ms_bank = true;
      fresh.milestones.ms_3 = true;
      fresh.milestones.ms_4 = true;
      fresh.milestones.ms_5 = true;
      fresh.milestones.ms_6 = true;
      fresh.milestones.ms_7 = true;
      var allGems = D().SIX_GEMS || [];
      for (var g = 0; g < allGems.length; g++) {
        fresh.gems[allGems[g].id] = true;
      }
      fresh.guaranteedSpaceGemNextT8 = false;
      fresh.autoBuyEnabled = true;
      fresh.autoRules.enabled = true;
      fresh.autoRules.autoXrayEnabled = true;
      fresh.autoRules.autoDeliverOrders = true;
      fresh.autoRules.autoSellShowcase = true;
      fresh.autoRules.autoPolishEnabled = true;
      fresh.bank.creditScore = 950;
      fresh.bank.unlocked = true;
      fresh.ordersCompletedCount = 65;
      for (tier = 1; tier <= 13; tier++) {
        setTierMat(mats, tier, 1500);
      }
      fresh.multiverse.activeUniverseId = "univ_1";
      fresh.redEye.active = true;
      fresh.redEye.remainingSec = 60;
      fresh.redEye.reason = "赤红狂赌宇宙常驻红眼";
      fresh.history = buildSyntheticHistory(460, 1.2e15);
      label = "三周目多元宇宙（Era 3 · 六玉满槽共鸣，首站 U1 赤红狂赌宇宙就绪！）";
    } else {
      return false;
    }

    fresh.activePlayTimeSec = fresh.playTimeSec;
    fresh.handsOnPlayTimeSec = fresh.playTimeSec;
    fresh.idleSkippedSec = 0;

    var jumpCutter = getCutterTierCfg(tl.tech_cutter_tier || 0);
    var dur = jumpCutter.maxDurability || 25;
    fresh.cutSlots = [makeEmptyCutSlot(dur), makeEmptyCutSlot(dur), makeEmptyCutSlot(dur)];

    prevDevJumps.push({
      tMin: round2(fresh.playTimeSec / 60),
      activeMin: round2(fresh.activePlayTimeSec / 60),
      stage: stage,
      label: label
    });
    fresh.devJumpEvents = prevDevJumps;

    replaceStateInPlace(fresh);
    lastHistorySampleSec = state.playTimeSec;
    state.bank.unlocked = isBankUnlocked();
    if (state.era >= 2) {
      state.earthHqPerSec = computeEarthHqPerSec();
    }
    state.bankYieldPerSec = computeBankYieldPerSec();
    if (state.era >= 3) {
      state.spaceStationPerSec = computeSpaceStationPerSec();
    }
    if (isOrdersUnlocked()) {
      populateOrders(false);
    }

    addLog("🧪 测试跳关至：" + label, "milestone");
    emit("sound", { sfx: "milestone" });
    emit("stateChange", state);
    save();
    return true;
  }

  function devTriggerRedEye() {
    markManualInteraction();
    return triggerRedEye("测试强制拍桌！", true);
  }

  function devGrantTestFunds() {
    markManualInteraction();
    var selCfg = getStoneCfg(state.selectedStoneId);
    var stonePrice = (selCfg && selCfg.price) || 5;
    var bonusCash = Math.max(10000, round2(stonePrice * 25));
    addCash(bonusCash, true);

    var stones = D().STONES || [];
    for (var i = 0; i < stones.length; i++) {
      if (isStoneUnlocked(stones[i].id) && stones[i].materialId) {
        state.materials[stones[i].materialId] = (state.materials[stones[i].materialId] || 0) + 250;
      }
    }
    addLog("🧪 测试补贴：注入 " + fmtCash(bonusCash) + " 及各阶伴生材料 ×250！", "info");
    emit("sound", { sfx: "cash" });
    emit("stateChange", state);
    save();
    return bonusCash;
  }

  // ---------------------------------------------------------------------------
  // Convenience Setters (UI-friendly helpers)
  // ---------------------------------------------------------------------------
  function setSelectedStone(stoneId) {
    markManualInteraction();
    if (!isStoneUnlocked(stoneId)) return false;
    state.selectedStoneId = stoneId;
    emit("stateChange", state);
    return true;
  }

  function setAutoBuyEnabled(enabled) {
    markManualInteraction();
    if (getTechLv("tech_auto_buy") < 1) return false;
    state.autoBuyEnabled = !!enabled;
    emit("stateChange", state);
    return state.autoBuyEnabled;
  }

  function setAutoRule(key, value) {
    markManualInteraction();
    if (!state.autoRules) return false;

    // Backward-compatible key aliases
    var mappedKey = key;
    if (key === "autoSellBelowRank") mappedKey = "autoSellRawBelowRank";
    if (key === "minRankToPolish") mappedKey = "minRankFastPolish";

    if (!(mappedKey in state.autoRules)) return false;

    if (mappedKey === "autoSellShowcase") {
      if (value && getTechLv("tech_auto_sell") < 1) return false;
      state.autoRules.autoSellShowcase = !!value;
    } else if (mappedKey === "autoDeliverOrders") {
      if (value && getTechLv("tech_auto_order") < 1) return false;
      state.autoRules.autoDeliverOrders = !!value;
    } else if (mappedKey === "windowTargetCount") {
      state.autoRules.windowTargetCount = clamp(Math.floor(Number(value) || 2), 1, 5);
    } else if (mappedKey === "minSemiRatioToCut") {
      state.autoRules.minSemiRatioToCut = clamp(Number(value) || 0.72, 0.50, 1.20);
    } else if (mappedKey === "minRankFastPolish") {
      state.autoRules.minRankFastPolish = clamp(Math.floor(Number(value)), 0, 5);
    } else if (mappedKey === "minRankMasterPolish") {
      state.autoRules.minRankMasterPolish = clamp(Math.floor(Number(value)), 1, 6);
    } else if (mappedKey === "autoSellRawBelowRank") {
      state.autoRules.autoSellRawBelowRank = clamp(Math.floor(Number(value)), 1, 6);
    } else if (mappedKey === "xrayActions" && value && typeof value === "object") {
      if (!state.autoRules.xrayActions) {
        state.autoRules.xrayActions = { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
      }
      for (var r = 1; r <= 5; r++) {
        var act = value[r] || value[String(r)];
        if (act === "sell" || act === "cut" || act === "manual") {
          state.autoRules.xrayActions[r] = act;
        }
      }
    } else {
      state.autoRules[mappedKey] = !!value;
    }

    emit("stateChange", state);
    return true;
  }

  function setXrayRarityAction(rank, action) {
    markManualInteraction();
    var r = Math.floor(Number(rank));
    if (r < 1 || r > 5) return false;
    if (action !== "sell" && action !== "cut" && action !== "manual") return false;
    if (!state.autoRules) return false;
    if (!state.autoRules.xrayActions) {
      state.autoRules.xrayActions = { 1: "sell", 2: "cut", 3: "cut", 4: "cut", 5: "cut" };
    }
    state.autoRules.xrayActions[r] = action;
    emit("stateChange", state);
    return true;
  }

  function setUiPausedTimers(paused) {
    state.uiPausedTimers = !!paused;
  }

  function setBossPaused(paused) {
    state.bossPaused = !!paused;
  }

  function setMultiverseKingName(rawName) {
    markManualInteraction();
    if (!state.multiverse) {
      state.multiverse = {
        activeUniverseId: "univ_6",
        conquered: {},
        cutsByUniverse: {},
        invertedR1Count: 0,
        negLoansSettled: 0,
        mirrorPieces: 0,
        finaleComplete: false,
        finaleAtSec: 0,
        kingName: ""
      };
    }
    var cleaned = String(rawName == null ? "" : rawName).trim().slice(0, 16);
    state.multiverse.kingName = cleaned;
    if (cleaned) {
      addLog("👑 尊名已铭刻多元宇宙史册：传奇赌石之王「" + cleaned + "」，恭迎王者归来！", "gem");
    }
    emit("stateChange", state);
    save();
    return cleaned;
  }

  // ---------------------------------------------------------------------------
  // Public API Export (window.V3_ENGINE)
  // ---------------------------------------------------------------------------
  var engine = {
    get state() {
      return state;
    },

    // Event Bus
    on: on,
    off: off,
    emit: emit,

    // Lifecycle & Persistence
    init: init,
    save: save,
    resetSave: resetSave,
    tick: tick,

    // Stones, Materials & Techs
    getStoneDiscountedPrice: getStoneDiscountedPrice,
    isStoneUnlocked: isStoneUnlocked,
    isTechVisible: isTechVisible,
    canBuyTech: canBuyTech,
    buyTech: buyTech,
    convertMaterialDown: convertMaterialDown,

    // Left Station (Windowing & X-Ray)
    buyStoneToWindow: buyStoneToWindow,
    startWindowOpen: startWindowOpen,
    toggleLockWindowSlot: toggleLockWindowSlot,
    sellSemiOpen: sellSemiOpen,
    sendWindowToCutter: sendWindowToCutter,
    setWindowStationMode: setWindowStationMode,
    setXrayRarityAction: setXrayRarityAction,

    // Middle Station (Wire Cutter & Raw Tray)
    setCutterHoldBoost: setCutterHoldBoost,
    boostCutterPulse: boostCutterPulse,
    manualRepairCutter: manualRepairCutter,
    sellRawTrayItem: sellRawTrayItem,
    sellAllRawTray: sellAllRawTray,
    sendRawToPolish: sendRawToPolish,
    getMaxRawTray: getMaxRawTray,

    // Right Station (Processing & Showcase)
    setPolishMode: setPolishMode,
    setPolishSlotMode: setPolishSlotMode,
    getPolishSlotMode: getPolishSlotMode,
    getMaxShowcase: getMaxShowcase,
    getShowcaseGroupKey: getShowcaseGroupKey,
    sellShowcaseItem: sellShowcaseItem,
    sellShowcaseGroup: sellShowcaseGroup,
    toggleLockShowcaseGroup: toggleLockShowcaseGroup,
    sellAllUnlockedShowcase: sellAllUnlockedShowcase,
    toggleLockShowcase: toggleLockShowcase,
    getShowcaseLiveValue: getShowcaseLiveValue,
    getRawItemLiveValue: getRawItemLiveValue,

    // Collector Orders
    deliverOrder: deliverOrder,
    refreshOrders: refreshOrders,
    getMatchingShowcaseItems: getMatchingShowcaseItems,
    getOrderReputationBonus: getOrderReputationBonus,

    // Bank & Credit (including Era 3 Negative-Interest Bank)
    getCreditGrade: getCreditGrade,
    getEffectiveBankLimit: getEffectiveBankLimit,
    isNegativeBankActive: isNegativeBankActive,
    takeLoan: takeLoan,
    takeMaxNegativeLoan: takeMaxNegativeLoan,
    repayLoan: repayLoan,

    // Junkyard
    doJunkyardWork: doJunkyardWork,

    // Milestones, Gems, Era 2 & Era 3 Multiverse
    canBuyMilestone: canBuyMilestone,
    buyMilestone: buyMilestone,
    getMilestoneCosts: getMilestoneCosts,
    getOwnedGemCount: getOwnedGemCount,
    ascendToEra2: ascendToEra2,
    ascendToEra3: ascendToEra3,
    getActiveUniverseId: getActiveUniverseId,
    isUniverseActive: isUniverseActive,
    isUniverseUnlocked: isUniverseUnlocked,
    isUniverseConquered: isUniverseConquered,
    getConqueredUniverseCount: getConqueredUniverseCount,
    getUniverseProgress: getUniverseProgress,
    canConquerUniverse: canConquerUniverse,
    conquerUniverse: conquerUniverse,
    switchUniverse: switchUniverse,
    applyInvertedAutoPreset: applyInvertedAutoPreset,
    restoreNormalAutoPreset: restoreNormalAutoPreset,
    setMultiverseKingName: setMultiverseKingName,

    // Summary, Analytics & Helpers
    getStatsSummary: getStatsSummary,
    notifyUserInteraction: notifyUserInteraction,
    exportAnalyticsReport: exportAnalyticsReport,
    buildGithubIssueUrl: buildGithubIssueUrl,
    setSelectedStone: setSelectedStone,
    setAutoBuyEnabled: setAutoBuyEnabled,
    setAutoRule: setAutoRule,
    setUiPausedTimers: setUiPausedTimers,
    setBossPaused: setBossPaused,

    // Dev Test Helpers
    devSetTimeScale: devSetTimeScale,
    devJumpToStage: devJumpToStage,
    devTriggerRedEye: devTriggerRedEye,
    devGrantTestFunds: devGrantTestFunds
  };

  global.V3_ENGINE = engine;
})(typeof window !== "undefined" ? window : globalThis);
