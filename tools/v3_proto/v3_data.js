// 《灵玉开山》v3.1 静态配置与数值底座 (window.V3_DATA)
// 严格对齐 docs/v3_stones_balance_table.md、docs/v3_systems_balance_table.md 与 tools/v3_proto/contract.md (v3.1)
(function () {
  "use strict";

  // 稀有度元数据（R0~R5 + R6 太初圣玉）
  const RARITY_META = [
    { rank: 0, tag: "R0", name: "空石", color: "#6B7280", clueLabel: "空壳白皮" },
    { rank: 1, tag: "R1", name: "废料", color: "#9CA3AF", clueLabel: "灰皮干渣" },
    { rank: 2, tag: "R2", name: "普玉", color: "#34D399", clueLabel: "淡青水头" },
    { rank: 3, tag: "R3", name: "冰种", color: "#38BDF8", clueLabel: "冰透流光" },
    { rank: 4, tag: "R4", name: "高绿", color: "#10B981", clueLabel: "满色浓绿" },
    { rank: 5, tag: "R5", name: "极品", color: "#F59E0B", clueLabel: "帝王紫金" },
    { rank: 6, tag: "太初", name: "太初圣玉", color: "#F472B6", clueLabel: "七彩法则共鸣" }
  ];

  // =========================================================================
  // 1. 伴生副材料（T1~T8 地球/陨石 + T9~T13 二周目完整宇宙星尘）
  // =========================================================================
  const MATERIALS = [
    {
      id: "mat_sand",
      tier: 1,
      era: 1,
      name: "碎砂",
      color: "#D6C7A9",
      sprite: "Art/Materials/mat_sand",
      desc: "切磨溪边卵石留下的粗砂，用于初级手锯与鉴宝改良"
    },
    {
      id: "mat_chips",
      tier: 2,
      era: 1,
      name: "河玉屑",
      color: "#6EE7B7",
      sprite: "Art/Materials/mat_chips",
      desc: "河床青石中崩出的淡绿玉屑，用于油压锯、探窗与进货科技"
    },
    {
      id: "mat_ore_powder",
      tier: 3,
      era: 1,
      name: "粗矿粉",
      color: "#94A3B8",
      sprite: "Art/Materials/mat_ore_powder",
      desc: "花岗矿切出的高硬矿粉，是打造金刚石线锯与加工抛光台的关键"
    },
    {
      id: "mat_jade_marrow",
      tier: 4,
      era: 1,
      name: "老坑玉髓",
      color: "#10B981",
      sprite: "Art/Materials/mat_jade_marrow",
      desc: "老坑翡翠伴生的浓缩玉髓，用于大师精雕、多线并切与智能分选"
    },
    {
      id: "mat_crystal",
      tier: 5,
      era: 1,
      name: "精萃原晶",
      color: "#F59E0B",
      sprite: "Art/Materials/mat_crystal",
      desc: "边境公盘巨料内嵌的晶簇，用于三格满编产线扩建与高阶工艺"
    },
    {
      id: "mat_magma",
      tier: 6,
      era: 1,
      name: "熔核晶石",
      color: "#EF4444",
      sprite: "Art/Materials/mat_magma",
      desc: "地心高温凝结的火晶，用于等离子精切、陨石真空精炼与收购公盘"
    },
    {
      id: "mat_meteor",
      tier: 7,
      era: 1,
      name: "陨铁碎屑",
      color: "#A855F7",
      sprite: "Art/Materials/mat_meteor",
      desc: "坠落铁镍陨石残片，价值连城的宇航级合金材料"
    },
    {
      id: "mat_starcore",
      tier: 8,
      era: 1,
      name: "星核碎片",
      color: "#EC4899",
      sprite: "Art/Materials/mat_starcore",
      desc: "深空晶簇陨石最核心的奇异碎片，用于终局工程与神秘青铜摆件"
    },
    {
      id: "mat_voidshard",
      tier: 9,
      era: 2,
      name: "暗能星尘",
      color: "#A78BFA",
      hueRotate: 45,
      sprite: "Art/Materials/mat_starcore",
      desc: "碎星暗物质岩析出的高维尘晶，驱动 X 光巡检与刹那流光法则科技"
    },
    {
      id: "mat_warpcrystal",
      tier: 10,
      era: 2,
      name: "折跃晶尘",
      color: "#38BDF8",
      hueRotate: 155,
      sprite: "Art/Materials/mat_crystal",
      desc: "折跃空间晶矿崩解的曲率晶粉，驱动破界切割法则与星域采集舰队"
    },
    {
      id: "mat_chronoamber",
      tier: 11,
      era: 2,
      name: "时砂珀屑",
      color: "#FBBF24",
      hueRotate: -70,
      sprite: "Art/Materials/mat_meteor",
      desc: "时光琥珀星核中凝滞的时间微粒，驱动造化点金法则与混沌母石牌照"
    },
    {
      id: "mat_chaoscore",
      tier: 12,
      era: 2,
      name: "混沌晶魄",
      color: "#F43F5E",
      hueRotate: -35,
      sprite: "Art/Materials/mat_starcore",
      desc: "混沌现实母石核心逸散的法则晶魄，驱动通灵鉴心法则与奇点采掘证"
    },
    {
      id: "mat_soulessence",
      tier: 13,
      era: 2,
      name: "鸿蒙灵尘",
      color: "#E879F9",
      hueRotate: 30,
      sprite: "Art/Materials/mat_meteor",
      desc: "虚空灵魂奇点湮灭后遗留的太初灵尘，用于启动太初六合星盘满槽共鸣"
    },
    {
      id: "mat_mv_crimson",
      tier: 14,
      era: 3,
      name: "赤红赌运晶",
      color: "#EF4444",
      hueRotate: -40,
      sprite: "Art/Materials/mat_starcore",
      desc: "赤红狂赌宇宙凝结的高能赌运结晶，用于点亮【赤红统治碑】"
    },
    {
      id: "mat_mv_chrono",
      tier: 15,
      era: 3,
      name: "瞬息沙漏尘",
      color: "#22D3EE",
      hueRotate: 140,
      sprite: "Art/Materials/mat_crystal",
      desc: "秒速光阴宇宙极速流逝凝成的时间晶砂，用于点亮【光阴统治碑】"
    },
    {
      id: "mat_mv_invert",
      tier: 16,
      era: 3,
      name: "逆理废渣核",
      color: "#A3E635",
      hueRotate: 75,
      sprite: "Art/Materials/mat_jade_marrow",
      desc: "倒置估值宇宙中奉若神明的逆理石核，用于点亮【倒置统治碑】"
    },
    {
      id: "mat_mv_finance",
      tier: 17,
      era: 3,
      name: "负息杠杆券",
      color: "#FBBF24",
      hueRotate: -65,
      sprite: "Art/Materials/mat_meteor",
      desc: "负息金融宇宙由无限量化央行签发的金本位晶券，用于点亮【金融统治碑】"
    },
    {
      id: "mat_mv_mirror",
      tier: 18,
      era: 3,
      name: "折跃镜晶",
      color: "#C084FC",
      hueRotate: 45,
      sprite: "Art/Materials/mat_crystal",
      desc: "镜像裂变宇宙空间折叠析出的万花镜晶，用于点亮【镜像统治碑】"
    },
    {
      id: "mat_mv_omega",
      tier: 19,
      era: 3,
      name: "全知翡翠源质",
      color: "#F472B6",
      hueRotate: 15,
      sprite: "Art/Materials/mat_starcore",
      desc: "太初奇点终庭孕育的多元宇宙本源翡翠，用于铸造终极工程【全知翡翠奇点】"
    }
  ];

  // =========================================================================
  // 2. 原石配置（T1~T8 一周目 41 种掉落 + T9~T13 二周目 25 种宇宙掉落）
  // v3.1 扩展宽克重区间（R1: 0.45~1.35, R2: 0.60~1.80, R3: 0.70~2.10,
  // R4: 0.80~2.30, R5: 0.85~2.45），同步等比换算 unitValue 严格守恒单块均值与裸切 EV
  // =========================================================================
  const STONES = [
    {
      id: "stone_t1",
      tier: 1,
      era: 1,
      name: "溪边卵石",
      price: 5,
      windowSec: 0.9,
      cutWork: 8,
      polishSec: 5.0,
      materialId: "mat_sand",
      matMin: 1,
      matMax: 2,
      flipW1: 0.08,
      semiGrayRatio: 0.52,
      semiGreenRatio: 1.32,
      overRubPenalty: 0.04,
      isAlien: false,
      licenseTechId: null,
      debrisColor: "#A89F91",
      spritePrefix: "Art/Stones/stone_t1",
      cosmicTint: false,
      drops: [
        { id: "t1_empty", name: "空无一物", rarityRank: 0, weight: 14, minKg: 0.0, maxKg: 0.0, unitValue: 0.0, sprite: "Art/Jades/drop_empty", color: "#6B7280" },
        { id: "t1_pebble", name: "杂色碎玛瑙", rarityRank: 1, weight: 20, minKg: 0.45, maxKg: 1.35, unitValue: 2.32, sprite: "Art/Jades/drop_agate", color: "#D97706" },
        { id: "t1_agate", name: "小块红玛瑙", rarityRank: 2, weight: 31, minKg: 0.60, maxKg: 1.80, unitValue: 6.33, sprite: "Art/Jades/drop_agate", color: "#F97316" },
        { id: "t1_celadon", name: "河滩青玉块", rarityRank: 3, weight: 21, minKg: 0.70, maxKg: 2.10, unitValue: 7.83, sprite: "Art/Jades/drop_celadon", color: "#34D399" },
        { id: "t1_moss", name: "水草绿玛瑙", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 10.24, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t1_seed", name: "溪涧籽料玉", rarityRank: 5, weight: 3, minKg: 0.85, maxKg: 2.45, unitValue: 14.33, sprite: "Art/Jades/drop_imperial", color: "#10B981" }
      ]
    },
    {
      id: "stone_t2",
      tier: 2,
      era: 1,
      name: "河床青石",
      price: 50,
      windowSec: 1.1,
      cutWork: 28,
      polishSec: 5.5,
      materialId: "mat_chips",
      matMin: 2,
      matMax: 3,
      flipW1: 0.10,
      semiGrayRatio: 0.62,
      semiGreenRatio: 1.28,
      overRubPenalty: 0.04,
      isAlien: false,
      licenseTechId: "lic_t2",
      debrisColor: "#64748B",
      spritePrefix: "Art/Stones/stone_t2",
      cosmicTint: false,
      drops: [
        { id: "t2_quartz", name: "粗纹石英玉", rarityRank: 1, weight: 26, minKg: 0.45, maxKg: 1.35, unitValue: 25.33, sprite: "Art/Jades/drop_agate", color: "#CBD5E1" },
        { id: "t2_agate", name: "缠丝玛瑙芯", rarityRank: 2, weight: 27, minKg: 0.60, maxKg: 1.80, unitValue: 43.75, sprite: "Art/Jades/drop_agate", color: "#F97316" },
        { id: "t2_celadon", name: "水润青玉", rarityRank: 3, weight: 25, minKg: 0.70, maxKg: 2.10, unitValue: 53.84, sprite: "Art/Jades/drop_celadon", color: "#34D399" },
        { id: "t2_ice", name: "薄冰翠玉", rarityRank: 4, weight: 16, minKg: 0.80, maxKg: 2.30, unitValue: 61.03, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t2_emerald", name: "阳绿翡翠心", rarityRank: 5, weight: 6, minKg: 0.85, maxKg: 2.45, unitValue: 71.27, sprite: "Art/Jades/drop_imperial", color: "#10B981" }
      ]
    },
    {
      id: "stone_t3",
      tier: 3,
      era: 1,
      name: "山麓花岗矿",
      price: 500,
      windowSec: 1.3,
      cutWork: 140,
      polishSec: 7.0,
      materialId: "mat_ore_powder",
      matMin: 2,
      matMax: 4,
      flipW1: 0.12,
      semiGrayRatio: 0.62,
      semiGreenRatio: 1.30,
      overRubPenalty: 0.04,
      isAlien: false,
      licenseTechId: "lic_t3",
      debrisColor: "#78716C",
      spritePrefix: "Art/Stones/stone_t3",
      cosmicTint: false,
      drops: [
        { id: "t3_bean", name: "豆种灰玉", rarityRank: 1, weight: 30, minKg: 0.45, maxKg: 1.35, unitValue: 253.3, sprite: "Art/Jades/drop_celadon", color: "#94A3B8" },
        { id: "t3_celadon", name: "晴水青玉", rarityRank: 2, weight: 27, minKg: 0.60, maxKg: 1.80, unitValue: 428.8, sprite: "Art/Jades/drop_celadon", color: "#34D399" },
        { id: "t3_ice", name: "高冰蓝水玉", rarityRank: 3, weight: 24, minKg: 0.70, maxKg: 2.10, unitValue: 530.4, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t3_imperial", name: "正阳绿翡翠", rarityRank: 4, weight: 14, minKg: 0.80, maxKg: 2.30, unitValue: 603.2, sprite: "Art/Jades/drop_imperial", color: "#10B981" },
        { id: "t3_blood", name: "鸡血红翡", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 712.7, sprite: "Art/Jades/drop_magma", color: "#EF4444" }
      ]
    },
    {
      id: "stone_t4",
      tier: 4,
      era: 1,
      name: "老坑翡翠料",
      price: 5000,
      windowSec: 2.0,
      cutWork: 720,
      polishSec: 9.0,
      materialId: "mat_jade_marrow",
      matMin: 2,
      matMax: 5,
      flipW1: 0.14,
      semiGrayRatio: 0.60,
      semiGreenRatio: 1.32,
      overRubPenalty: 0.04,
      isAlien: false,
      licenseTechId: "lic_t4",
      debrisColor: "#4D7C5D",
      spritePrefix: "Art/Stones/stone_t4",
      cosmicTint: false,
      drops: [
        { id: "t4_dry", name: "干青种翡翠", rarityRank: 1, weight: 37, minKg: 0.45, maxKg: 1.35, unitValue: 2428.0, sprite: "Art/Jades/drop_celadon", color: "#6EE7B7" },
        { id: "t4_glutinous", name: "糯冰翠料", rarityRank: 2, weight: 27, minKg: 0.60, maxKg: 1.80, unitValue: 4244.0, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t4_glass", name: "玻璃种冰翠", rarityRank: 3, weight: 19, minKg: 0.70, maxKg: 2.10, unitValue: 5344.0, sprite: "Art/Jades/drop_ice", color: "#22D3EE" },
        { id: "t4_imperial", name: "满色帝王绿", rarityRank: 4, weight: 12, minKg: 0.80, maxKg: 2.30, unitValue: 6210.0, sprite: "Art/Jades/drop_imperial", color: "#10B981" },
        { id: "t4_royal", name: "紫罗兰春带彩", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 7509.0, sprite: "Art/Jades/drop_alien", color: "#C084FC" }
      ]
    },
    {
      id: "stone_t5",
      tier: 5,
      era: 1,
      name: "边境公盘巨石",
      price: 50000,
      windowSec: 2.2,
      cutWork: 3300,
      polishSec: 10.5,
      materialId: "mat_crystal",
      matMin: 3,
      matMax: 6,
      flipW1: 0.16,
      semiGrayRatio: 0.58,
      semiGreenRatio: 1.38,
      overRubPenalty: 0.05,
      isAlien: false,
      licenseTechId: "lic_t5",
      debrisColor: "#334155",
      spritePrefix: "Art/Stones/stone_t5",
      cosmicTint: false,
      drops: [
        { id: "t5_rough", name: "公盘暗绿料", rarityRank: 1, weight: 38, minKg: 0.45, maxKg: 1.35, unitValue: 21580.0, sprite: "Art/Jades/drop_celadon", color: "#94A3B8" },
        { id: "t5_ice", name: "高冰飘花玉", rarityRank: 2, weight: 26, minKg: 0.60, maxKg: 1.80, unitValue: 41130.0, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t5_imperial", name: "老坑帝王绿标王", rarityRank: 3, weight: 19, minKg: 0.70, maxKg: 2.10, unitValue: 54240.0, sprite: "Art/Jades/drop_imperial", color: "#10B981" },
        { id: "t5_ruby", name: "鸽血红翡王", rarityRank: 4, weight: 12, minKg: 0.80, maxKg: 2.30, unitValue: 64580.0, sprite: "Art/Jades/drop_magma", color: "#EF4444" },
        { id: "t5_dragon", name: "龙石种极品玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 82090.0, sprite: "Art/Jades/drop_starcore", color: "#F59E0B" }
      ]
    },
    {
      id: "stone_t6",
      tier: 6,
      era: 1,
      name: "地心熔岩玉核",
      price: 500000,
      windowSec: 2.4,
      cutWork: 15000,
      polishSec: 12.0,
      materialId: "mat_magma",
      matMin: 3,
      matMax: 7,
      flipW1: 0.18,
      semiGrayRatio: 0.56,
      semiGreenRatio: 1.42,
      overRubPenalty: 0.05,
      isAlien: false,
      licenseTechId: "lic_t6",
      debrisColor: "#B91C1C",
      spritePrefix: "Art/Stones/stone_t6",
      cosmicTint: false,
      drops: [
        { id: "t6_obsidian", name: "黑曜熔渣玉", rarityRank: 1, weight: 40, minKg: 0.45, maxKg: 1.35, unitValue: 190000.0, sprite: "Art/Jades/drop_agate", color: "#9CA3AF" },
        { id: "t6_ember", name: "地脉火晶玉", rarityRank: 2, weight: 25, minKg: 0.60, maxKg: 1.80, unitValue: 388600.0, sprite: "Art/Jades/drop_magma", color: "#F97316" },
        { id: "t6_blood", name: "地心熔岩血玉", rarityRank: 3, weight: 18, minKg: 0.70, maxKg: 2.10, unitValue: 554500.0, sprite: "Art/Jades/drop_magma", color: "#EF4444" },
        { id: "t6_emerald", name: "熔金祖母绿", rarityRank: 4, weight: 12, minKg: 0.80, maxKg: 2.30, unitValue: 681300.0, sprite: "Art/Jades/drop_imperial", color: "#10B981" },
        { id: "t6_core", name: "炽阳神晶核", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 899100.0, sprite: "Art/Jades/drop_starcore", color: "#FBBF24" }
      ]
    },
    {
      id: "stone_t7",
      tier: 7,
      era: 1,
      name: "坠落铁镍陨石",
      price: 5000000,
      windowSec: 2.6,
      cutWork: 70000,
      polishSec: 14.0,
      materialId: "mat_meteor",
      matMin: 4,
      matMax: 8,
      flipW1: 0.20,
      semiGrayRatio: 0.52,
      semiGreenRatio: 1.50,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: "lic_t7",
      debrisColor: "#7C3AED",
      spritePrefix: "Art/Stones/stone_t7",
      cosmicTint: false,
      drops: [
        { id: "t7_slag", name: "烧焦陨铁渣", rarityRank: 1, weight: 44, minKg: 0.45, maxKg: 1.35, unitValue: 1289000.0, sprite: "Art/Jades/drop_empty", color: "#94A3B8" },
        { id: "t7_olivine", name: "太空橄榄石", rarityRank: 2, weight: 24, minKg: 0.60, maxKg: 1.80, unitValue: 3289000.0, sprite: "Art/Jades/drop_imperial", color: "#34D399" },
        { id: "t7_cyan", name: "外星冰蓝异晶", rarityRank: 3, weight: 16, minKg: 0.70, maxKg: 2.10, unitValue: 5344000.0, sprite: "Art/Jades/drop_alien", color: "#38BDF8" },
        { id: "t7_violet", name: "暗星紫晶核", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 7403000.0, sprite: "Art/Jades/drop_alien", color: "#C084FC" },
        { id: "t7_relic", name: "异星奇点玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 10294000.0, sprite: "Art/Jades/drop_starcore", color: "#F472B6" }
      ]
    },
    {
      id: "stone_t8",
      tier: 8,
      era: 1,
      name: "深空晶簇陨石",
      price: 50000000,
      windowSec: 2.8,
      xrayWork: 3.8,
      cutWork: 320000,
      polishSec: 16.0,
      materialId: "mat_starcore",
      matMin: 5,
      matMax: 10,
      flipW1: 0.22,
      semiGrayRatio: 0.48,
      semiGreenRatio: 1.60,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: "lic_t8",
      debrisColor: "#EC4899",
      spritePrefix: "Art/Stones/stone_t8",
      cosmicTint: false,
      drops: [
        { id: "t8_dust", name: "虚空碎岩壳", rarityRank: 1, weight: 47, minKg: 0.45, maxKg: 1.35, unitValue: 8940000.0, sprite: "Art/Jades/drop_empty", color: "#9CA3AF" },
        { id: "t8_nebula", name: "星云折射玉", rarityRank: 2, weight: 22, minKg: 0.60, maxKg: 1.80, unitValue: 29900000.0, sprite: "Art/Jades/drop_alien", color: "#38BDF8" },
        { id: "t8_pulsar", name: "脉冲星翠晶", rarityRank: 3, weight: 15, minKg: 0.70, maxKg: 2.10, unitValue: 55450000.0, sprite: "Art/Jades/drop_imperial", color: "#10B981" },
        { id: "t8_nova", name: "超新星棱玉", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 81290000.0, sprite: "Art/Jades/drop_starcore", color: "#F59E0B" },
        { id: "t8_heart", name: "宇宙星核奇玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 123790000.0, sprite: "Art/Jades/drop_starcore", color: "#EC4899" }
      ]
    },
    {
      id: "stone_t9",
      tier: 9,
      era: 2,
      name: "碎星暗物质岩",
      price: 8e8,
      windowSec: 3.2,
      xrayWork: 6.5,
      cutWork: 1400000,
      polishSec: 24.0,
      materialId: "mat_voidshard",
      matMin: 5,
      matMax: 10,
      flipW1: 0.24,
      semiGrayRatio: 0.45,
      semiGreenRatio: 1.70,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#9333EA",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t9",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t9_void_slag", name: "暗物质废壳", rarityRank: 1, weight: 48, minKg: 0.45, maxKg: 1.35, unitValue: 1.2e8, sprite: "Art/Jades/drop_empty", color: "#6B7280" },
        { id: "t9_eclipse", name: "蚀月暗晶玉", rarityRank: 2, weight: 21, minKg: 0.60, maxKg: 1.80, unitValue: 4.442e8, sprite: "Art/Jades/drop_alien", color: "#818CF8" },
        { id: "t9_chrono_shard", name: "碎星时纹翠", rarityRank: 3, weight: 15, minKg: 0.70, maxKg: 2.10, unitValue: 9.0e8, sprite: "Art/Jades/drop_imperial", color: "#34D399" },
        { id: "t9_quasar", name: "类星体虹玉", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 1.3427e9, sprite: "Art/Jades/drop_starcore", color: "#C084FC" },
        { id: "t9_abyss_heart", name: "暗能星渊神玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 2.0848e9, sprite: "Art/Jades/drop_starcore", color: "#F472B6" }
      ]
    },
    {
      id: "stone_t10",
      tier: 10,
      era: 2,
      name: "折跃空间晶矿",
      price: 8e9,
      windowSec: 3.4,
      xrayWork: 12.0,
      cutWork: 6500000,
      polishSec: 28.0,
      materialId: "mat_warpcrystal",
      matMin: 6,
      matMax: 12,
      flipW1: 0.25,
      semiGrayRatio: 0.44,
      semiGreenRatio: 1.75,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: "lic_t10",
      debrisColor: "#0EA5E9",
      spritePrefix: "Art/Stones/stone_t7",
      customSprite: "Art/v3/stone_t10",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t10_warp_husk", name: "空间褶皱废壳", rarityRank: 1, weight: 48, minKg: 0.45, maxKg: 1.35, unitValue: 1.15e9, sprite: "Art/Jades/drop_empty", color: "#64748B" },
        { id: "t10_rift_jade", name: "裂隙星辉玉", rarityRank: 2, weight: 21, minKg: 0.60, maxKg: 1.80, unitValue: 4.4e9, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t10_phase_crystal", name: "相位跃迁翠", rarityRank: 3, weight: 15, minKg: 0.70, maxKg: 2.10, unitValue: 9.0e9, sprite: "Art/Jades/drop_imperial", color: "#2DD4BF" },
        { id: "t10_wormhole_prism", name: "虫洞折射棱玉", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 1.35e10, sprite: "Art/Jades/drop_alien", color: "#818CF8" },
        { id: "t10_singularity_jade", name: "曲率星核奇玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 2.09e10, sprite: "Art/Jades/drop_starcore", color: "#A855F7" }
      ]
    },
    {
      id: "stone_t11",
      tier: 11,
      era: 2,
      name: "时光琥珀星核",
      price: 8e10,
      windowSec: 3.6,
      xrayWork: 20.0,
      cutWork: 30000000,
      polishSec: 32.0,
      materialId: "mat_chronoamber",
      matMin: 6,
      matMax: 12,
      flipW1: 0.26,
      semiGrayRatio: 0.42,
      semiGreenRatio: 1.80,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: "lic_t11",
      debrisColor: "#F59E0B",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t11",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t11_time_ash", name: "凝滞时灰壳", rarityRank: 1, weight: 49, minKg: 0.45, maxKg: 1.35, unitValue: 1.08e10, sprite: "Art/Jades/drop_empty", color: "#78716C" },
        { id: "t11_amber_drop", name: "流光时珀玉", rarityRank: 2, weight: 20, minKg: 0.60, maxKg: 1.80, unitValue: 4.35e10, sprite: "Art/Jades/drop_agate", color: "#F59E0B" },
        { id: "t11_epoch_emerald", name: "纪元回溯翠", rarityRank: 3, weight: 15, minKg: 0.70, maxKg: 2.10, unitValue: 9.1e10, sprite: "Art/Jades/drop_imperial", color: "#10B981" },
        { id: "t11_eternity_prism", name: "永恒星砂晶", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 1.37e11, sprite: "Art/Jades/drop_magma", color: "#FBBF24" },
        { id: "t11_chrono_heart", name: "太初时核圣玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 2.12e11, sprite: "Art/Jades/drop_starcore", color: "#EF4444" }
      ]
    },
    {
      id: "stone_t12",
      tier: 12,
      era: 2,
      name: "混沌现实母石",
      price: 8e11,
      windowSec: 3.8,
      xrayWork: 30.0,
      cutWork: 140000000,
      polishSec: 36.0,
      materialId: "mat_chaoscore",
      matMin: 7,
      matMax: 14,
      flipW1: 0.27,
      semiGrayRatio: 0.40,
      semiGreenRatio: 1.85,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: "lic_t12",
      debrisColor: "#E11D48",
      spritePrefix: "Art/Stones/stone_t7",
      customSprite: "Art/v3/stone_t12",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t12_entropy_slag", name: "熵增混沌渣", rarityRank: 1, weight: 50, minKg: 0.45, maxKg: 1.35, unitValue: 9.8e10, sprite: "Art/Jades/drop_empty", color: "#6B7280" },
        { id: "t12_mirage_jade", name: "幻象折光玉", rarityRank: 2, weight: 20, minKg: 0.60, maxKg: 1.80, unitValue: 4.3e11, sprite: "Art/Jades/drop_alien", color: "#FB7185" },
        { id: "t12_axiom_emerald", name: "公理法则翠", rarityRank: 3, weight: 14, minKg: 0.70, maxKg: 2.10, unitValue: 9.3e11, sprite: "Art/Jades/drop_imperial", color: "#34D399" },
        { id: "t12_crimson_weaver", name: "红莲改界晶", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 1.4e12, sprite: "Art/Jades/drop_magma", color: "#F43F5E" },
        { id: "t12_genesis_core", name: "创世母核奇玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 2.13e12, sprite: "Art/Jades/drop_starcore", color: "#FBBF24" }
      ]
    },
    {
      id: "stone_t13",
      tier: 13,
      era: 2,
      name: "虚空灵魂奇点",
      price: 8e12,
      windowSec: 4.0,
      xrayWork: 42.0,
      cutWork: 650000000,
      polishSec: 40.0,
      materialId: "mat_soulessence",
      matMin: 8,
      matMax: 16,
      flipW1: 0.28,
      semiGrayRatio: 0.38,
      semiGreenRatio: 1.90,
      overRubPenalty: 0.05,
      isAlien: true,
      licenseTechId: "lic_t13",
      debrisColor: "#D946EF",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t13",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t13_void_cinder", name: "寂灭灵灰壳", rarityRank: 1, weight: 50, minKg: 0.45, maxKg: 1.35, unitValue: 9.2e11, sprite: "Art/Jades/drop_empty", color: "#52525B" },
        { id: "t13_astral_jade", name: "星灵微光玉", rarityRank: 2, weight: 19, minKg: 0.60, maxKg: 1.80, unitValue: 4.25e12, sprite: "Art/Jades/drop_alien", color: "#E879F9" },
        { id: "t13_nirvana_emerald", name: "涅槃灵脉翠", rarityRank: 3, weight: 15, minKg: 0.70, maxKg: 2.10, unitValue: 9.1e12, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t13_omni_crystal", name: "万象魂晶核", rarityRank: 4, weight: 11, minKg: 0.80, maxKg: 2.30, unitValue: 1.41e13, sprite: "Art/Jades/drop_starcore", color: "#F97316" },
        { id: "t13_primordial_soul", name: "鸿蒙归元圣玉", rarityRank: 5, weight: 5, minKg: 0.85, maxKg: 2.45, unitValue: 2.11e13, sprite: "Art/Jades/drop_starcore", color: "#F472B6" }
      ]
    },
    // ---------- Era 3：多元宇宙世界泡原石（T14~T19，按当前平行宇宙自动开放） ----------
    {
      id: "stone_t14",
      tier: 14,
      era: 3,
      universeId: "univ_1",
      name: "赤红赌神星泡",
      price: 2e14,
      windowSec: 2.0,
      xrayWork: 65.0,
      cutWork: 3.0e9,
      polishSec: 46.0,
      materialId: "mat_mv_crimson",
      matMin: 4,
      matMax: 7,
      flipW1: 0.30,
      semiGrayRatio: 0.48,
      semiGreenRatio: 2.20,
      overRubPenalty: 0.04,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#EF4444",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t12",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t14_red_slag", name: "赤焰碎渣", rarityRank: 1, weight: 28, minKg: 0.55, maxKg: 1.45, unitValue: 3.5e13, sprite: "Art/Jades/drop_empty", color: "#9CA3AF" },
        { id: "t14_blood_jade", name: "血珀红翡", rarityRank: 2, weight: 26, minKg: 0.70, maxKg: 1.90, unitValue: 1.2e14, sprite: "Art/Jades/drop_alien", color: "#F87171" },
        { id: "t14_crimson_dice", name: "炽红赌运晶", rarityRank: 3, weight: 22, minKg: 0.80, maxKg: 2.20, unitValue: 2.4e14, sprite: "Art/Jades/drop_imperial", color: "#EF4444" },
        { id: "t14_gambler_heart", name: "豪赌暴击核", rarityRank: 4, weight: 16, minKg: 0.90, maxKg: 2.40, unitValue: 4.5e14, sprite: "Art/Jades/drop_starcore", color: "#FB923C" },
        { id: "t14_crimson_crown", name: "赤帝天胡圣翡", rarityRank: 5, weight: 8, minKg: 1.00, maxKg: 2.60, unitValue: 8.2e14, sprite: "Art/Jades/drop_starcore", color: "#FDE047" }
      ]
    },
    {
      id: "stone_t15",
      tier: 15,
      era: 3,
      universeId: "univ_2",
      name: "光阴沙漏星泡",
      price: 1.5e15,
      windowSec: 1.4,
      xrayWork: 42.0,
      cutWork: 1.1e9,
      polishSec: 26.0,
      materialId: "mat_mv_chrono",
      matMin: 4,
      matMax: 7,
      flipW1: 0.22,
      semiGrayRatio: 0.50,
      semiGreenRatio: 2.00,
      overRubPenalty: 0.03,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#22D3EE",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t11",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t15_dust_tick", name: "残秒尘皮", rarityRank: 1, weight: 26, minKg: 0.55, maxKg: 1.45, unitValue: 2.2e14, sprite: "Art/Jades/drop_empty", color: "#94A3B8" },
        { id: "t15_flux_glass", name: "流秒冰翠", rarityRank: 2, weight: 26, minKg: 0.70, maxKg: 1.90, unitValue: 8.0e14, sprite: "Art/Jades/drop_ice", color: "#67E8F9" },
        { id: "t15_chrono_orb", name: "光阴折晶玉", rarityRank: 3, weight: 24, minKg: 0.80, maxKg: 2.20, unitValue: 1.55e15, sprite: "Art/Jades/drop_ice", color: "#22D3EE" },
        { id: "t15_eternal_dial", name: "瞬华时轮核", rarityRank: 4, weight: 16, minKg: 0.90, maxKg: 2.40, unitValue: 2.8e15, sprite: "Art/Jades/drop_starcore", color: "#38BDF8" },
        { id: "t15_zero_second", name: "刹那永恒圣翠", rarityRank: 5, weight: 8, minKg: 1.00, maxKg: 2.60, unitValue: 5.2e15, sprite: "Art/Jades/drop_starcore", color: "#A5F3FC" }
      ]
    },
    {
      id: "stone_t16",
      tier: 16,
      era: 3,
      universeId: "univ_3",
      name: "荒诞倒影星泡",
      price: 1.5e16,
      windowSec: 2.2,
      xrayWork: 95.0,
      cutWork: 4.2e9,
      polishSec: 95.0,
      materialId: "mat_mv_invert",
      matMin: 5,
      matMax: 9,
      flipW1: 0.20,
      semiGrayRatio: 0.55,
      semiGreenRatio: 1.85,
      overRubPenalty: 0.04,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#A3E635",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t9",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t16_supreme_trash", name: "至尊灰渣(倒置神品)", rarityRank: 1, weight: 42, minKg: 0.65, maxKg: 1.80, unitValue: 2.2e15, sprite: "Art/Jades/drop_empty", color: "#A3E635" },
        { id: "t16_odd_pebble", name: "怪诞青棉", rarityRank: 2, weight: 22, minKg: 0.70, maxKg: 1.90, unitValue: 4.5e15, sprite: "Art/Jades/drop_celadon", color: "#86EFAC" },
        { id: "t16_mirror_jade", name: "逆相冰翠", rarityRank: 3, weight: 16, minKg: 0.80, maxKg: 2.10, unitValue: 9.0e15, sprite: "Art/Jades/drop_ice", color: "#34D399" },
        { id: "t16_cheap_imperial", name: "贱卖帝王绿", rarityRank: 4, weight: 13, minKg: 0.85, maxKg: 2.30, unitValue: 1.6e16, sprite: "Art/Jades/drop_imperial", color: "#94A3B8" },
        { id: "t16_bargain_star", name: "地摊星核玉", rarityRank: 5, weight: 7, minKg: 0.95, maxKg: 2.50, unitValue: 2.5e16, sprite: "Art/Jades/drop_starcore", color: "#64748B" }
      ]
    },
    {
      id: "stone_t17",
      tier: 17,
      era: 3,
      universeId: "univ_4",
      name: "量化宽松金泡",
      price: 2e17,
      windowSec: 2.2,
      xrayWork: 110.0,
      cutWork: 4.8e9,
      polishSec: 110.0,
      materialId: "mat_mv_finance",
      matMin: 5,
      matMax: 9,
      flipW1: 0.24,
      semiGrayRatio: 0.50,
      semiGreenRatio: 2.10,
      overRubPenalty: 0.04,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#FBBF24",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t10",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t17_paper_bond", name: "废纸债券壳", rarityRank: 1, weight: 25, minKg: 0.60, maxKg: 1.50, unitValue: 3.5e16, sprite: "Art/Jades/drop_empty", color: "#9CA3AF" },
        { id: "t17_silver_note", name: "银票清玉", rarityRank: 2, weight: 26, minKg: 0.70, maxKg: 1.90, unitValue: 1.2e17, sprite: "Art/Jades/drop_celadon", color: "#FDE68A" },
        { id: "t17_gold_bullion", name: "负息金砖翠", rarityRank: 3, weight: 24, minKg: 0.80, maxKg: 2.20, unitValue: 2.5e17, sprite: "Art/Jades/drop_imperial", color: "#FBBF24" },
        { id: "t17_qe_diamond", name: "印钞奇点晶", rarityRank: 4, weight: 17, minKg: 0.90, maxKg: 2.40, unitValue: 4.8e17, sprite: "Art/Jades/drop_starcore", color: "#F59E0B" },
        { id: "t17_fed_sovereign", name: "宇宙央行圣玺", rarityRank: 5, weight: 8, minKg: 1.00, maxKg: 2.60, unitValue: 9.0e17, sprite: "Art/Jades/drop_starcore", color: "#FEF08A" }
      ]
    },
    {
      id: "stone_t18",
      tier: 18,
      era: 3,
      universeId: "univ_5",
      name: "万镜折跃星泡",
      price: 3e18,
      windowSec: 2.0,
      xrayWork: 125.0,
      cutWork: 5.4e9,
      polishSec: 120.0,
      materialId: "mat_mv_mirror",
      matMin: 6,
      matMax: 10,
      flipW1: 0.22,
      semiGrayRatio: 0.50,
      semiGreenRatio: 2.15,
      overRubPenalty: 0.03,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#C084FC",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stone_t13",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t18_glass_dust", name: "碎镜微尘", rarityRank: 1, weight: 20, minKg: 0.60, maxKg: 1.50, unitValue: 4.5e17, sprite: "Art/Jades/drop_empty", color: "#A1A1AA" },
        { id: "t18_prism_jade", name: "折光棱翠", rarityRank: 2, weight: 26, minKg: 0.70, maxKg: 1.90, unitValue: 1.5e18, sprite: "Art/Jades/drop_alien", color: "#D8B4FE" },
        { id: "t18_clone_emerald", name: "重影帝王碧", rarityRank: 3, weight: 26, minKg: 0.80, maxKg: 2.20, unitValue: 3.1e18, sprite: "Art/Jades/drop_ice", color: "#C084FC" },
        { id: "t18_kaleido_core", name: "万花裂变星核", rarityRank: 4, weight: 18, minKg: 0.90, maxKg: 2.40, unitValue: 6.2e18, sprite: "Art/Jades/drop_starcore", color: "#A855F7" },
        { id: "t18_infinite_mirror", name: "千面太虚神玉", rarityRank: 5, weight: 10, minKg: 1.00, maxKg: 2.60, unitValue: 1.15e19, sprite: "Art/Jades/drop_starcore", color: "#F0ABFC" }
      ]
    },
    {
      id: "stone_t19",
      tier: 19,
      era: 3,
      universeId: "univ_6",
      name: "太初全知奇点",
      price: 1e20,
      windowSec: 1.8,
      xrayWork: 105.0,
      cutWork: 3.2e9,
      polishSec: 72.0,
      materialId: "mat_mv_omega",
      matMin: 4,
      matMax: 7,
      flipW1: 0.15,
      semiGrayRatio: 0.60,
      semiGreenRatio: 2.50,
      overRubPenalty: 0.02,
      isAlien: true,
      licenseTechId: null,
      debrisColor: "#F472B6",
      spritePrefix: "Art/Stones/stone_t8",
      customSprite: "Art/v3/stardisk_awake",
      cosmicTint: false,
      cosmicHue: 0,
      drops: [
        { id: "t19_omni_shard", name: "奇点源皮", rarityRank: 1, weight: 12, minKg: 0.70, maxKg: 1.60, unitValue: 2.0e19, sprite: "Art/Jades/drop_alien", color: "#CBD5E1" },
        { id: "t19_law_jade", name: "六合源晶", rarityRank: 2, weight: 18, minKg: 0.80, maxKg: 2.00, unitValue: 6.5e19, sprite: "Art/Jades/drop_ice", color: "#38BDF8" },
        { id: "t19_genesis_emerald", name: "创世神翠", rarityRank: 3, weight: 28, minKg: 0.90, maxKg: 2.30, unitValue: 1.4e20, sprite: "Art/Jades/drop_imperial", color: "#34D399" },
        { id: "t19_multiverse_core", name: "多元星海帝核", rarityRank: 4, weight: 26, minKg: 1.00, maxKg: 2.50, unitValue: 2.9e20, sprite: "Art/Jades/drop_starcore", color: "#FBBF24" },
        { id: "t19_omega_jade", name: "全知太初至宝", rarityRank: 5, weight: 16, minKg: 1.10, maxKg: 2.80, unitValue: 5.8e20, sprite: "Art/Jades/drop_starcore", color: "#F472B6" }
      ]
    }
  ];

  // =========================================================================
  // 3. 线切机 5 阶换代线
  // =========================================================================
  const CUTTER_TIERS = [
    {
      tier: 1,
      id: "cutter_1",
      name: "自动手锯",
      sprite: "Art/v3/cutter_1",
      baseDps: 3.5,
      maxDps: 8.5,
      maxDurability: 45,
      repairSec: 2.2,
      autoCut: true,
      multiCutBonus: 1.0,
      maintenanceFree: false,
      techId: null,
      requiredTechLevel: 0,
      desc: "初始自动慢切手锯（松手也会稳步切割，耐久归零自动冷却恢复），按住施压享 ×2.5 暴爽加速"
    },
    {
      tier: 2,
      id: "cutter_2",
      name: "台式油压锯",
      sprite: "Art/v3/cutter_2",
      baseDps: 12.0,
      maxDps: 20.0,
      maxDurability: 75,
      repairSec: 2.0,
      autoCut: true,
      multiCutBonus: 1.0,
      maintenanceFree: false,
      techId: "tech_cutter_tier",
      requiredTechLevel: 1,
      desc: "双缸液压高速线切，轻松应对 T2 河床青石"
    },
    {
      tier: 3,
      id: "cutter_3",
      name: "金刚石线锯",
      sprite: "Art/v3/cutter_3",
      baseDps: 48.0,
      maxDps: 95.0,
      maxDurability: 160,
      repairSec: 2.5,
      autoCut: true,
      multiCutBonus: 1.0,
      maintenanceFree: false,
      techId: "tech_cutter_tier",
      requiredTechLevel: 2,
      desc: "工业金刚石锯丝，精准高效切割 T3~T4 高硬翡翠原石"
    },
    {
      tier: 4,
      id: "cutter_4",
      name: "多线并切机",
      sprite: "Art/v3/cutter_4",
      baseDps: 420.0,
      maxDps: 1850.0,
      maxDurability: 450,
      repairSec: 2.5,
      autoCut: true,
      multiCutBonus: 1.15,
      maintenanceFree: false,
      techId: "tech_cutter_tier",
      requiredTechLevel: 3,
      desc: "一石多片（15% 概率额外切出边料副片），征服边境公盘与地心熔岩玉核"
    },
    {
      tier: 5,
      id: "cutter_5",
      name: "水刀/等离子精切",
      sprite: "Art/v3/cutter_5",
      baseDps: 9500.0,
      maxDps: 42000.0,
      maxDurability: 1200,
      repairSec: 0,
      autoCut: true,
      multiCutBonus: 1.22,
      maintenanceFree: true,
      techId: "tech_cutter_tier",
      requiredTechLevel: 4,
      desc: "一石多片（22% 概率额外切出边料副片）+ 破陨石超硬装甲 + 免维护，专克深空陨石与宇宙奇矿"
    }
  ];

  // =========================================================================
  // 4. 右站加工抛光台 4 阶工艺（v3.1 收敛倍率，强化多件出货与悬赏博弈）
  // =========================================================================
  const POLISH_TIERS = [
    {
      tier: 1,
      id: "polish_1",
      name: "粗磨抛光",
      productLabel: "翡翠平安牌",
      productSprite: "Art/v3/prod_tier1_buckle",
      valueMult: 1.18,
      normalValueMult: 1.18,
      alienBonusMult: 1.18,
      timeMult: 0.75,
      baseCritRate: 0.05,
      techId: "tech_polish_tier",
      requiredTechLevel: 1,
      desc: "瓶颈①解锁：翡翠平安无事牌 / 随形把件，售价 ×1.18，开启收藏家悬赏订单"
    },
    {
      tier: 2,
      id: "polish_2",
      name: "精细车珠/雕镯",
      productLabel: "冰种玉手镯",
      productSprite: "Art/v3/prod_tier2_bangle",
      valueMult: 1.32,
      normalValueMult: 1.32,
      alienBonusMult: 1.32,
      timeMult: 1.00,
      baseCritRate: 0.10,
      techId: "tech_polish_tier",
      requiredTechLevel: 2,
      desc: "冰种手镯 / 满绿佛珠，售价 ×1.32，支持单槽独立切换快抛/精雕模式"
    },
    {
      tier: 3,
      id: "polish_3",
      name: "大师数控精雕",
      productLabel: "瑞兽山子雕",
      productSprite: "Art/v3/prod_tier3_carve",
      valueMult: 1.52,
      normalValueMult: 1.52,
      alienBonusMult: 1.52,
      timeMult: 1.15,
      baseCritRate: 0.15,
      techId: "tech_polish_tier",
      requiredTechLevel: 3,
      desc: "瓶颈②解锁：山子雕件 / 瑞兽摆件，售价 ×1.52，暴击率 15%"
    },
    {
      tier: 4,
      id: "polish_4",
      name: "陨石真空精炼",
      productLabel: "星轨圣器",
      productSprite: "Art/v3/prod_tier4_relic",
      valueMult: 1.68,
      normalValueMult: 1.68,
      alienBonusMult: 1.80,
      timeMult: 1.25,
      baseCritRate: 0.20,
      techId: "tech_polish_tier",
      requiredTechLevel: 4,
      desc: "瓶颈③解锁：异星晶核藏品 / 星轨圣器，陨石 ×1.80（普通玉 ×1.68），暴击率 20%"
    }
  ];

  // =========================================================================
  // 5. 跨阶科技树（4 常规分支 + 宇宙法则分支）
  // v3.1 调整：
  //   - 新增前期 tech_auto_sell（T2 阶段即可开启展柜/低阶毛料自动售卖）
  //   - 全面缓解 T4 老坑玉髓 (mat_jade_marrow) 拥堵（整体削减 ~31%，适度平衡现金）
  //   - 补齐 Era 2 完整宇宙牌照 lic_t10..lic_t13 与 3 条高阶圣玉法则科技
  // =========================================================================
  const TECHS = [
    // ---------- 开窗与鉴宝 (windowing) ----------
    {
      id: "tech_probe_power",
      branch: "windowing",
      era: 1,
      name: "强光/超声探窗",
      desc: "提升单次开窗信息量（10%→15%→20%→30%），每级缩短开窗耗时 10%",
      maxLevel: 3,
      requires: [],
      levels: [
        { cash: 180, matId: "mat_chips", matCost: 18, note: "强光手电：每窗 +15% 信息，耗时 -10%" },
        { cash: 34000, matId: "mat_jade_marrow", matCost: 45, note: "高频探针：每窗 +20% 信息，耗时 -20%" },
        { cash: 18000000, matId: "mat_magma", matCost: 140, note: "超声透窗：每窗 +30% 信息，耗时 -30%" }
      ]
    },
    {
      id: "tech_semi_haggle",
      branch: "windowing",
      era: 1,
      name: "半明料议价眼力",
      desc: "每级灰皮止损价 +1.5%（最高 +9%），见绿溢价 +3%（最高 +18%）",
      maxLevel: 6,
      requires: [],
      levels: [
        { cash: 25, matId: "mat_sand", matCost: 8, note: "止损 +1.5% / 见绿 +3%" },
        { cash: 220, matId: "mat_chips", matCost: 16, note: "止损 +3.0% / 见绿 +6%" },
        { cash: 2400, matId: "mat_ore_powder", matCost: 35, note: "止损 +4.5% / 见绿 +9%" },
        { cash: 55000, matId: "mat_jade_marrow", matCost: 50, note: "止损 +6.0% / 见绿 +12%" },
        { cash: 850000, matId: "mat_crystal", matCost: 95, note: "止损 +7.5% / 见绿 +15%" },
        { cash: 15000000, matId: "mat_magma", matCost: 130, note: "止损 +9.0% / 见绿 +18%" }
      ]
    },
    {
      id: "tech_smart_filter",
      branch: "windowing",
      era: 1,
      name: "智能开窗分选器",
      desc: "解锁自动开窗与分流规则：灰皮自动止损、高绿自动送切、解锁加工台后自动按品阶分送快抛/精雕（保留单石锁单）",
      maxLevel: 1,
      requires: [{ type: "tech", id: "lic_t2", level: 1 }],
      levels: [
        { cash: 180, matId: "mat_chips", matCost: 10, note: "T2 提前解锁：开启全自动开窗、止损与送切流水线闭环！" }
      ]
    },
    {
      id: "tech_weight_bias",
      branch: "windowing",
      era: 1,
      name: "高品质克重偏向",
      desc: "每级质量偏移系数 +0.10（满级均重约 +14%），稳健提升单块出肉克重与多件出货率",
      maxLevel: 8,
      requires: [],
      levels: [
        { cash: 35, matId: "mat_sand", matCost: 10, note: "克重偏移 +0.10" },
        { cash: 320, matId: "mat_chips", matCost: 22, note: "克重偏移 +0.20" },
        { cash: 3500, matId: "mat_ore_powder", matCost: 42, note: "克重偏移 +0.30" },
        { cash: 78000, matId: "mat_jade_marrow", matCost: 55, note: "克重偏移 +0.40" },
        { cash: 1200000, matId: "mat_crystal", matCost: 100, note: "克重偏移 +0.50" },
        { cash: 22000000, matId: "mat_magma", matCost: 150, note: "克重偏移 +0.60" },
        { cash: 280000000, matId: "mat_meteor", matCost: 160, note: "克重偏移 +0.70" },
        { cash: 3200000000, matId: "mat_starcore", matCost: 220, note: "克重偏移 +0.80（满级）" }
      ]
    },

    // ---------- 线切与扩建 (cutting) ----------
    {
      id: "tech_cutter_tier",
      branch: "cutting",
      era: 1,
      name: "切石机代际升级",
      desc: "依次换代台式油压锯 → 金刚石线锯 → 多线并切机 → 水刀/等离子精切",
      maxLevel: 4,
      requires: [],
      levels: [
        { cash: 55, matId: "mat_sand", matCost: 10, note: "2阶·台式油压锯（基础DPS 12，T1 即可提前升级轻松切 T2）" },
        { cash: 2400, matId: "mat_ore_powder", matCost: 90, note: "3阶·金刚石线锯（基础DPS 48，瓶颈①核心）" },
        { cash: 410000, matId: "mat_jade_marrow", matCost: 185, note: "4阶·多线并切机（基础DPS 420，15% 概率额外切出边料副片，瓶颈②核心）" },
        { cash: 120000000, matId: "mat_magma", matCost: 540, note: "5阶·水刀/等离子精切（基础DPS 9500，22% 概率额外切出边料副片，免维护，瓶颈③核心）" }
      ]
    },
    {
      id: "tech_saw_dps",
      branch: "cutting",
      era: 1,
      name: "锯丝强化与提速",
      desc: "分段强化锯丝材质与进给电机，驱动各代切石机 DPS 爬坡至当期上限",
      maxLevel: 12,
      requires: [],
      levels: [
        { cash: 20, matId: "mat_sand", matCost: 6, dpsMult: 1.25, note: "淬火手锯齿（切石 DPS ×1.25）" },
        { cash: 65, matId: "mat_sand", matCost: 14, dpsMult: 1.45, note: "高碳钢细丝（切石 DPS ×1.45）" },
        { cash: 300, matId: "mat_chips", matCost: 24, dpsMult: 1.56, note: "油压增压阀（油压锯达 14 DPS）" },
        { cash: 2600, matId: "mat_ore_powder", matCost: 38, dpsMult: 1.78, note: "镀钻微锯丝（切石 DPS ×1.78）" },
        { cash: 40000, matId: "mat_jade_marrow", matCost: 40, dpsMult: 1.98, note: "精密张力轮（金刚锯达 95 DPS）" },
        { cash: 135000, matId: "mat_jade_marrow", matCost: 70, dpsMult: 2.35, note: "双轨伺服进给（切石 DPS ×2.35）" },
        { cash: 950000, matId: "mat_crystal", matCost: 85, dpsMult: 2.95, note: "原晶复合锯线（切石 DPS ×2.95）" },
        { cash: 4800000, matId: "mat_crystal", matCost: 145, dpsMult: 3.65, note: "多轴并切调谐（切石 DPS ×3.65）" },
        { cash: 28000000, matId: "mat_magma", matCost: 180, dpsMult: 4.40, note: "耐热熔核导轮（多线锯达 1850 DPS）" },
        { cash: 240000000, matId: "mat_meteor", matCost: 130, dpsMult: 5.20, note: "陨铁高压喷嘴（切石 DPS ×5.20）" },
        { cash: 1400000000, matId: "mat_meteor", matCost: 220, dpsMult: 6.20, note: "电弧等离子聚焦（切石 DPS ×6.20）" },
        { cash: 5500000000, matId: "mat_starcore", matCost: 260, dpsMult: 7.50, note: "星核超导切割束（切石 DPS ×7.50）" }
      ]
    },
    {
      id: "tech_auto_buy",
      branch: "cutting",
      era: 1,
      name: "自动补石进货",
      desc: "开窗台出现空位时自动买入选定原石（现金不足或负债时自动安全停机）",
      maxLevel: 1,
      requires: [],
      levels: [
        { cash: 30, matId: "mat_sand", matCost: 6, note: "T1 前期即可解锁并默认开启自动补货" }
      ]
    },
    {
      id: "tech_auto_coolant",
      branch: "cutting",
      era: 1,
      name: "自动循环水冷/换丝",
      desc: "消除锯丝冷却停顿：耐久耗尽时自动瞬时换丝维护，无缝连切不停机",
      maxLevel: 1,
      requires: [{ type: "tech", id: "lic_t3", level: 1 }],
      levels: [
        { cash: 800, matId: "mat_ore_powder", matCost: 18, note: "T3 解锁：线切机免冷却瞬时自动维护" }
      ]
    },
    {
      id: "tech_expand_window",
      branch: "cutting",
      era: 1,
      name: "开窗台工位扩建",
      desc: "独立扩建左站开窗台并行工位（1 → 2 → 3 格）",
      maxLevel: 2,
      requires: [],
      levels: [
        { cash: 1100, matId: "mat_ore_powder", matCost: 35, note: "开窗台扩至 2 格" },
        { cash: 1500000, matId: "mat_crystal", matCost: 110, note: "开窗台扩至 3 格满编" }
      ]
    },
    {
      id: "tech_expand_cut",
      branch: "cutting",
      era: 1,
      name: "线切机工位扩建",
      desc: "独立扩建中站线切机并行工位（1 → 2 → 3 格）",
      maxLevel: 2,
      requires: [],
      levels: [
        { cash: 1400, matId: "mat_ore_powder", matCost: 55, note: "线切机扩至 2 格（瓶颈①核心）" },
        { cash: 2200000, matId: "mat_crystal", matCost: 130, note: "线切机扩至 3 格满编" }
      ]
    },
    {
      id: "tech_expand_polish",
      branch: "cutting",
      era: 1,
      name: "加工台工位扩建",
      desc: "独立扩建右站加工抛光台并行工位（1 → 2 → 3 格）",
      maxLevel: 2,
      requires: [{ type: "tech", id: "tech_polish_tier", level: 1 }],
      levels: [
        { cash: 16000, matId: "mat_jade_marrow", matCost: 32, note: "加工抛光台扩至 2 格" },
        { cash: 2800000, matId: "mat_crystal", matCost: 140, note: "加工抛光台扩至 3 格满编" }
      ]
    },

    // ---------- 加工与工艺 (processing) ----------
    {
      id: "tech_polish_tier",
      branch: "processing",
      era: 1,
      name: "加工台解锁与工艺升阶",
      desc: "依次解锁粗磨抛光(×1.18) → 精细雕镯(×1.32) → 大师精雕(×1.52) → 陨石真空精炼(外星×1.80/普通×1.68)",
      maxLevel: 4,
      requires: [],
      levels: [
        { cash: 2200, matId: "mat_ore_powder", matCost: 85, note: "1阶·粗磨抛光(×1.18)，开启加工台与悬赏（瓶颈①核心）" },
        { cash: 48000, matId: "mat_jade_marrow", matCost: 52, note: "2阶·精细车珠/雕镯(×1.32)，开启单槽快抛/精雕切换" },
        { cash: 350000, matId: "mat_jade_marrow", matCost: 155, note: "3阶·大师数控精雕(×1.52，暴击15%，瓶颈②核心)" },
        { cash: 95000000, matId: "mat_magma", matCost: 440, note: "4阶·陨石真空精炼(外星×1.80/普通×1.68，瓶颈③核心)" }
      ]
    },
    {
      id: "tech_polish_speed",
      branch: "processing",
      era: 1,
      name: "工坊打磨提速",
      desc: "每级加工抛光速度 +7.5%（满级提升至 ×1.60）",
      maxLevel: 8,
      requires: [{ type: "tech", id: "tech_polish_tier", level: 1 }],
      levels: [
        { cash: 3200, matId: "mat_ore_powder", matCost: 35, note: "加工速度 ×1.075" },
        { cash: 24000, matId: "mat_jade_marrow", matCost: 30, note: "加工速度 ×1.15" },
        { cash: 105000, matId: "mat_jade_marrow", matCost: 60, note: "加工速度 ×1.225" },
        { cash: 900000, matId: "mat_crystal", matCost: 85, note: "加工速度 ×1.30" },
        { cash: 4500000, matId: "mat_crystal", matCost: 140, note: "加工速度 ×1.375" },
        { cash: 25000000, matId: "mat_magma", matCost: 165, note: "加工速度 ×1.45" },
        { cash: 320000000, matId: "mat_meteor", matCost: 170, note: "加工速度 ×1.525" },
        { cash: 3500000000, matId: "mat_starcore", matCost: 240, note: "加工速度 ×1.60（满级）" }
      ]
    },
    {
      id: "tech_master_craft",
      branch: "processing",
      era: 1,
      name: "大师雕工造诣",
      desc: "每级大师暴击率额外 +2%（满级 +12%），暴击倍率从 ×1.35 升至 ×1.55",
      maxLevel: 6,
      requires: [{ type: "tech", id: "tech_polish_tier", level: 1 }],
      levels: [
        { cash: 4500, matId: "mat_ore_powder", matCost: 40, note: "暴击率 +2%，暴击倍率 ×1.38" },
        { cash: 60000, matId: "mat_jade_marrow", matCost: 46, note: "暴击率 +4%，暴击倍率 ×1.42" },
        { cash: 1100000, matId: "mat_crystal", matCost: 95, note: "暴击率 +6%，暴击倍率 ×1.45" },
        { cash: 20000000, matId: "mat_magma", matCost: 145, note: "暴击率 +8%，暴击倍率 ×1.48" },
        { cash: 260000000, matId: "mat_meteor", matCost: 160, note: "暴击率 +10%，暴击倍率 ×1.52" },
        { cash: 3000000000, matId: "mat_starcore", matCost: 220, note: "暴击率 +12%，暴击倍率 ×1.55（满级）" }
      ]
    },

    // ---------- 玉行与经营 (market) ----------
    {
      id: "lic_t2",
      branch: "market",
      era: 1,
      name: "河床采石证 (T2)",
      desc: "获准进入下游河滩收购 T2 河床青石（¥50/块）",
      maxLevel: 1,
      requires: [],
      levels: [
        { cash: 35, matId: "mat_sand", matCost: 8, note: "解锁 T2 河床青石" }
      ]
    },
    {
      id: "tech_auto_sell",
      branch: "market",
      era: 1,
      name: "自动售卖管家",
      desc: "解锁成品展柜与低阶毛料自动售卖（可勾选自动保留当前悬赏单所需成品）",
      maxLevel: 1,
      requires: [{ type: "tech", id: "lic_t2", level: 1 }],
      levels: [
        { cash: 85, matId: "mat_chips", matCost: 6, note: "T2 前期即可解锁自动变现与低阶毛料清仓" }
      ]
    },
    {
      id: "tech_auto_order",
      branch: "market",
      era: 1,
      name: "自动悬赏交单管家",
      desc: "【银行A级解锁】自动将展柜中符合条件的成品优先交付给收藏家悬赏（非悬赏需求品再交由自动售卖），稳定累积悬赏商誉永久增幅与高阶材料！",
      maxLevel: 1,
      requires: [{ type: "credit", score: 400 }],
      levels: [
        { cash: 18000000, matId: "mat_magma", matCost: 90, note: "解锁【自动先交悬赏、余料再自动售卖】全自动闭环" }
      ]
    },
    {
      id: "lic_t3",
      branch: "market",
      era: 1,
      name: "山麓采矿证 (T3)",
      desc: "获准对接山麓矿场收购 T3 山麓花岗矿（¥500/块）",
      maxLevel: 1,
      requires: [{ type: "tech", id: "lic_t2", level: 1 }],
      levels: [
        { cash: 450, matId: "mat_chips", matCost: 28, note: "解锁 T3 山麓花岗矿" }
      ]
    },
    {
      id: "lic_t4",
      branch: "market",
      era: 1,
      name: "老坑翡翠牌照 (T4)",
      desc: "获准直采老坑场口 T4 老坑翡翠料（¥5,000/块）",
      maxLevel: 1,
      requires: [
        { type: "tech", id: "lic_t3", level: 1 },
        { type: "tech", id: "tech_polish_tier", level: 1 }
      ],
      levels: [
        { cash: 8500, matId: "mat_ore_powder", matCost: 55, note: "解锁 T4 老坑翡翠料" }
      ]
    },
    {
      id: "lic_t5",
      branch: "market",
      era: 1,
      name: "边境公盘入场证 (T5)",
      desc: "需信用分 ≥ 50（D级）。进军边境公盘收购 T5 巨石（¥5万/块），开启大额杠杆运作",
      maxLevel: 1,
      requires: [
        { type: "tech", id: "lic_t4", level: 1 },
        { type: "credit", score: 50 }
      ],
      levels: [
        { cash: 360000, matId: "mat_jade_marrow", matCost: 155, note: "瓶颈②核心：解锁 T5 边境公盘巨石" }
      ]
    },
    {
      id: "lic_t6",
      branch: "market",
      era: 1,
      name: "地心熔岩勘探证 (T6)",
      desc: "获准收购深井岩脉开采的 T6 地心熔岩玉核（¥50万/块）",
      maxLevel: 1,
      requires: [{ type: "tech", id: "lic_t5", level: 1 }],
      levels: [
        { cash: 3200000, matId: "mat_crystal", matCost: 110, note: "解锁 T6 地心熔岩玉核" }
      ]
    },
    {
      id: "lic_t7",
      branch: "market",
      era: 1,
      name: "陨石打捞特许证 (T7)",
      desc: "需 A 级信用（400 分）。获准切入高危外星局，收购 T7 坠落铁镍陨石（¥500万/块）",
      maxLevel: 1,
      requires: [
        { type: "tech", id: "lic_t6", level: 1 },
        { type: "credit", score: 400 }
      ],
      levels: [
        { cash: 95000000, matId: "mat_magma", matCost: 420, note: "瓶颈③核心：解锁 T7 坠落铁镍陨石" }
      ]
    },
    {
      id: "lic_t8",
      branch: "market",
      era: 1,
      name: "深空星核采集证 (T8)",
      desc: "获准竞拍外层轨道捕获的 T8 深空晶簇陨石（¥5,000万/块）",
      maxLevel: 1,
      requires: [{ type: "tech", id: "lic_t7", level: 1 }],
      levels: [
        { cash: 650000000, matId: "mat_meteor", matCost: 180, note: "解锁 T8 深空晶簇陨石" }
      ]
    },
    {
      id: "tech_sell_premium",
      branch: "market",
      era: 1,
      name: "玉行渠道溢价",
      desc: "每级毛料与加工成品售价 +3%（严格封顶 +24%）",
      maxLevel: 8,
      requires: [],
      levels: [
        { cash: 30, matId: "mat_sand", matCost: 8, note: "全局售价 +3%" },
        { cash: 280, matId: "mat_chips", matCost: 20, note: "全局售价 +6%" },
        { cash: 3200, matId: "mat_ore_powder", matCost: 40, note: "全局售价 +9%" },
        { cash: 68000, matId: "mat_jade_marrow", matCost: 50, note: "全局售价 +12%" },
        { cash: 1000000, matId: "mat_crystal", matCost: 95, note: "全局售价 +15%" },
        { cash: 18000000, matId: "mat_magma", matCost: 140, note: "全局售价 +18%" },
        { cash: 240000000, matId: "mat_meteor", matCost: 155, note: "全局售价 +21%" },
        { cash: 2800000000, matId: "mat_starcore", matCost: 210, note: "全局售价 +24%（满级）" }
      ]
    },
    {
      id: "tech_stone_discount",
      branch: "market",
      era: 1,
      name: "矿场进货议价",
      desc: "每级原石进货折扣 -2%（严格封顶 -12%）",
      maxLevel: 6,
      requires: [{ type: "tech", id: "lic_t2", level: 1 }],
      levels: [
        { cash: 240, matId: "mat_chips", matCost: 18, note: "原石进货 -2%" },
        { cash: 3000, matId: "mat_ore_powder", matCost: 38, note: "原石进货 -4%" },
        { cash: 64000, matId: "mat_jade_marrow", matCost: 48, note: "原石进货 -6%" },
        { cash: 950000, matId: "mat_crystal", matCost: 90, note: "原石进货 -8%" },
        { cash: 16000000, matId: "mat_magma", matCost: 135, note: "原石进货 -10%" },
        { cash: 220000000, matId: "mat_meteor", matCost: 150, note: "原石进货 -12%（满级）" }
      ]
    },
    {
      id: "tech_storage_expand",
      branch: "market",
      era: 1,
      name: "托盘与展柜扩容",
      desc: "扩容毛料托盘与成品展柜（同步 12→18→24→36 格）",
      maxLevel: 3,
      requires: [],
      levels: [
        { cash: 1800, matId: "mat_ore_powder", matCost: 28, note: "毛料托盘与展柜同步扩至 18 格" },
        { cash: 52000, matId: "mat_jade_marrow", matCost: 44, note: "毛料托盘与展柜同步扩至 24 格" },
        { cash: 12000000, matId: "mat_magma", matCost: 120, note: "毛料托盘与展柜同步扩至 36 格" }
      ]
    },
    {
      id: "tech_junk_wage",
      branch: "market",
      era: 1,
      name: "垃圾场分拣熟手",
      desc: "0 现金消耗！提升垃圾场打工单次收入（¥0.5→¥2→¥6→¥18，红眼状态下再 ×2）",
      maxLevel: 3,
      requires: [],
      levels: [
        { cash: 0, matId: "mat_sand", matCost: 10, note: "垃圾场打工升至 ¥2.00 / 次" },
        { cash: 0, matId: "mat_chips", matCost: 18, note: "垃圾场打工升至 ¥6.00 / 次" },
        { cash: 0, matId: "mat_ore_powder", matCost: 30, note: "垃圾场打工升至 ¥18.00 / 次" }
      ]
    },

    // ---------- 太初宇宙法则分支 (cosmic · Era 2，解锁宙空玉前完全隐藏) ----------
    {
      id: "tech_auto_xray",
      branch: "cosmic",
      era: 2,
      name: "自动 X 光巡检仪",
      desc: "【宙空玉法则】左站自动执行 X 光透视并按稀有度分流；扫出疑似唯一圣玉信号立即鸣笛【锁定拦截】留给玩家亲手开箱！",
      maxLevel: 1,
      requires: [{ type: "gem", id: "gem_space" }],
      levels: [
        { cash: 8e9, matId: "mat_voidshard", matCost: 35, note: "解锁自动 X 光透视、分稀有度规则与圣玉拦截" }
      ]
    },
    {
      id: "tech_xray_speed",
      branch: "cosmic",
      era: 2,
      name: "宙空能谱增幅",
      desc: "【宙空玉法则】每级 X 光透视速度 +25%，并使唯一圣玉软保底步进额外 +25%",
      maxLevel: 3,
      requires: [{ type: "gem", id: "gem_space" }],
      levels: [
        { cash: 1.2e10, matId: "mat_voidshard", matCost: 45, note: "X 光速度 +25% / 圣玉保底 +25%" },
        { cash: 4.5e10, matId: "mat_voidshard", matCost: 110, note: "X 光速度 +50% / 圣玉保底 +50%" },
        { cash: 1.6e11, matId: "mat_voidshard", matCost: 220, note: "X 光速度 +75% / 圣玉保底 +75%" }
      ]
    },
    {
      id: "tech_earth_hq_boost",
      branch: "cosmic",
      era: 2,
      name: "地球控股反哺协议",
      desc: "【宙空玉法则】将星际冶炼技术反哺地球控股总部，成倍提升后台每秒现金分红",
      maxLevel: 3,
      requires: [{ type: "gem", id: "gem_space" }],
      levels: [
        { cash: 6e9, matId: "mat_voidshard", matCost: 25, note: "地球总部后台秒产 ×1.6" },
        { cash: 3e10, matId: "mat_voidshard", matCost: 85, note: "地球总部后台秒产 ×2.5" },
        { cash: 1.2e11, matId: "mat_voidshard", matCost: 180, note: "地球总部后台秒产 ×4.0" }
      ]
    },
    {
      id: "lic_t10",
      branch: "cosmic",
      era: 2,
      name: "折跃晶矿采集证 (T10)",
      desc: "【流光玉解锁】获准跃迁至高维曲率带开采 T10 折跃空间晶矿（¥80亿/块），孕育【碎星·破界玉】",
      maxLevel: 1,
      requires: [{ type: "gem", id: "gem_time" }],
      levels: [
        { cash: 4.5e10, matId: "mat_voidshard", matCost: 90, note: "解锁 T10 折跃空间晶矿" }
      ]
    },
    {
      id: "tech_time_accel",
      branch: "cosmic",
      era: 2,
      name: "刹那流光时序加速",
      desc: "【流光玉法则】加速空间站局部时间流速，全产线透视、线切与真空精炼全面暴涨",
      maxLevel: 3,
      requires: [{ type: "gem", id: "gem_time" }],
      levels: [
        { cash: 2.5e10, matId: "mat_voidshard", matCost: 60, note: "全产线流速 ×1.30" },
        { cash: 9.5e10, matId: "mat_voidshard", matCost: 150, note: "全产线流速 ×1.65" },
        { cash: 3.5e11, matId: "mat_voidshard", matCost: 300, note: "全产线流速 ×2.10" }
      ]
    },
    {
      id: "lic_t11",
      branch: "cosmic",
      era: 2,
      name: "时光星核勘探证 (T11)",
      desc: "【破界玉解锁】获准切入时间裂隙开采 T11 时光琥珀星核（¥800亿/块），孕育【造化·点金玉】",
      maxLevel: 1,
      requires: [
        { type: "gem", id: "gem_power" },
        { type: "tech", id: "lic_t10", level: 1 }
      ],
      levels: [
        { cash: 4.5e11, matId: "mat_warpcrystal", matCost: 110, note: "解锁 T11 时光琥珀星核" }
      ]
    },
    {
      id: "tech_cosmic_cutter",
      branch: "cosmic",
      era: 2,
      name: "破界星刃切割法则",
      desc: "【破界玉法则】以引力刃重构线切机，成倍暴涨宇宙切割 DPS（×5→×20→×80→×300），额外提升边料副片出率（+15%→+30%→+50%→+75%）",
      maxLevel: 4,
      requires: [{ type: "gem", id: "gem_power" }],
      levels: [
        { cash: 3.5e11, matId: "mat_warpcrystal", matCost: 60, dpsMult: 5, multiCutAdd: 0.15, note: "线切 DPS ×5 / 边料副片 +15%" },
        { cash: 2.0e12, matId: "mat_warpcrystal", matCost: 140, dpsMult: 20, multiCutAdd: 0.30, note: "线切 DPS ×20 / 边料副片 +30%" },
        { cash: 1.5e13, matId: "mat_chronoamber", matCost: 110, dpsMult: 80, multiCutAdd: 0.50, note: "线切 DPS ×80 / 边料副片 +50%" },
        { cash: 1.2e14, matId: "mat_chaoscore", matCost: 140, dpsMult: 300, multiCutAdd: 0.75, note: "线切 DPS ×300 / 边料副片 +75%" }
      ]
    },
    {
      id: "lic_t12",
      branch: "cosmic",
      era: 2,
      name: "混沌母石特许证 (T12)",
      desc: "【点金玉解锁】获准进入熵海边缘采集 T12 混沌现实母石（¥8,000亿/块），孕育【通灵·鉴心玉】",
      maxLevel: 1,
      requires: [
        { type: "gem", id: "gem_reality" },
        { type: "tech", id: "lic_t11", level: 1 }
      ],
      levels: [
        { cash: 4.5e12, matId: "mat_chronoamber", matCost: 130, note: "解锁 T12 混沌现实母石" }
      ]
    },
    {
      id: "tech_reality_luck",
      branch: "cosmic",
      era: 2,
      name: "造化点金因果改写",
      desc: "【点金玉法则】改写原石因果律：每级太初圣玉发现概率稳步抬升（+20%→+90%），并有 15%→30%→45%→60% 概率将切出的 R1 废渣点化为 R3 珍玉",
      maxLevel: 4,
      requires: [{ type: "gem", id: "gem_reality" }],
      levels: [
        { cash: 3.0e12, matId: "mat_chronoamber", matCost: 70, gemProbMult: 1.2, transmuteChance: 0.15, note: "圣玉发现率 +20% / 废渣点金 15%" },
        { cash: 1.8e13, matId: "mat_chronoamber", matCost: 160, gemProbMult: 1.4, transmuteChance: 0.30, note: "圣玉发现率 +40% / 废渣点金 30%" },
        { cash: 1.0e14, matId: "mat_chaoscore", matCost: 120, gemProbMult: 1.65, transmuteChance: 0.45, note: "圣玉发现率 +65% / 废渣点金 45%" },
        { cash: 6.0e14, matId: "mat_soulessence", matCost: 100, gemProbMult: 1.9, transmuteChance: 0.60, note: "圣玉发现率 +90% / 废渣点金 60%" }
      ]
    },
    {
      id: "lic_t13",
      branch: "cosmic",
      era: 2,
      name: "奇点鸿蒙采掘证 (T13)",
      desc: "【鉴心玉解锁】获准跃迁至奇点视界开采 T13 虚空灵魂奇点（¥8万亿/块），孕育最终【归元·鸿蒙玉】",
      maxLevel: 1,
      requires: [
        { type: "gem", id: "gem_mind" },
        { type: "tech", id: "lic_t12", level: 1 }
      ],
      levels: [
        { cash: 4.5e13, matId: "mat_chaoscore", matCost: 150, note: "解锁 T13 虚空灵魂奇点" }
      ]
    },
    {
      id: "tech_mind_empire",
      branch: "cosmic",
      era: 2,
      name: "通灵星际金融帝国",
      desc: "【鉴心玉法则】以心灵共鸣接管星际拍卖网络：每级地球总部秒产 ×3，悬赏交付额外获得 +25% 现金与材料加成",
      maxLevel: 3,
      requires: [{ type: "gem", id: "gem_mind" }],
      levels: [
        { cash: 2.5e13, matId: "mat_chaoscore", matCost: 80, hqMult: 3, orderBonus: 0.25, note: "地球总部秒产 ×3 / 悬赏加成 +25%" },
        { cash: 1.5e14, matId: "mat_chaoscore", matCost: 180, hqMult: 9, orderBonus: 0.50, note: "地球总部秒产 ×9 / 悬赏加成 +50%" },
        { cash: 8.0e14, matId: "mat_soulessence", matCost: 140, hqMult: 27, orderBonus: 0.75, note: "地球总部秒产 ×27 / 悬赏加成 +75%" }
      ]
    }
  ];

  // =========================================================================
  // 6. 收藏家悬赏订单（v3.1：12 种多样化向上兼容模板，覆盖 T3~T9 与 4 大流派）
  // 规则：凡 item.tier >= order.minStoneTier 均可向上兼容交付；
  // T3 刚解锁 1 阶粗磨时即立刻有 4 个差异化模板可供轮换，永不死锁！
  // =========================================================================
  const ORDERS = [
    {
      id: "ord_t3_bulk",
      kind: "bulk_fast",
      kindLabel: "走量批单",
      era: 1,
      title: "街市平安扣批单",
      minStoneTier: 3,
      stoneTier: 3,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 1,
      requiredCount: 5,
      rewardMult: 1.38,
      creditReward: 8,
      matId: "mat_ore_powder",
      matReward: 16,
      desc: "任意 T3+ 普玉(R2+) 粗磨及以上成品 ×5，薄利多销稳赚信用"
    },
    {
      id: "ord_t3_rare",
      kind: "master_rare",
      kindLabel: "精品大师",
      era: 1,
      title: "雕玉师冰种定制",
      minStoneTier: 3,
      stoneTier: 3,
      minRarityRank: 3,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 1,
      requiredCount: 2,
      rewardMult: 1.54,
      creditReward: 11,
      matId: "mat_ore_powder",
      matReward: 20,
      desc: "精选 T3+ 冰种(R3+) 成品 ×2，高额溢价回馈"
    },
    {
      id: "ord_t3_heavy",
      kind: "heavy_kg",
      kindLabel: "总重收购",
      era: 1,
      title: "玉坊压秤收购单",
      minStoneTier: 3,
      stoneTier: 3,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 1.60,
      minPolishTier: 1,
      requiredCount: 4,
      rewardMult: 1.46,
      creditReward: 10,
      matId: "mat_ore_powder",
      matReward: 18,
      desc: "按交付累计总重验收：T3+ 普玉(R2+) 成品合计 ≥ 1.60 kg"
    },
    {
      id: "ord_t3_general",
      kind: "general",
      kindLabel: "通用补货",
      era: 1,
      title: "老街玉行常备补货",
      minStoneTier: 3,
      stoneTier: 3,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 1,
      requiredCount: 4,
      rewardMult: 1.36,
      creditReward: 8,
      matId: "mat_ore_powder",
      matReward: 15,
      desc: "不限雕工工艺：任意 T3+ 普玉(R2+) 成品 ×4 快速回款"
    },
    {
      id: "ord_t4_bulk",
      kind: "bulk_fast",
      kindLabel: "走量批单",
      era: 1,
      title: "省城翡翠阁批量单",
      minStoneTier: 4,
      stoneTier: 4,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 1,
      requiredCount: 6,
      rewardMult: 1.44,
      creditReward: 13,
      matId: "mat_jade_marrow",
      matReward: 22,
      desc: "任意 T4+ 普玉(R2+) 成品 ×6（粗磨及以上即可），适合快抛冲量"
    },
    {
      id: "ord_t4_rare",
      kind: "master_rare",
      kindLabel: "精品大师",
      era: 1,
      title: "老坑翠镯典藏急单",
      minStoneTier: 4,
      stoneTier: 4,
      minRarityRank: 3,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 2,
      requiredCount: 3,
      rewardMult: 1.60,
      creditReward: 16,
      matId: "mat_jade_marrow",
      matReward: 26,
      desc: "精选 T4+ 冰种(R3+) 精细雕镯及以上成品 ×3"
    },
    {
      id: "ord_t5_heavy",
      kind: "heavy_kg",
      kindLabel: "总重收购",
      era: 1,
      title: "公盘珠宝商称重单",
      minStoneTier: 5,
      stoneTier: 5,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 2.20,
      minPolishTier: 2,
      requiredCount: 5,
      rewardMult: 1.56,
      creditReward: 20,
      matId: "mat_crystal",
      matReward: 28,
      desc: "按交付累计总重验收：T5+ 普玉(R2+) 精抛及以上合计 ≥ 2.20 kg"
    },
    {
      id: "ord_t5_rare",
      kind: "master_rare",
      kindLabel: "精品大师",
      era: 1,
      title: "公盘大鳄标王单",
      minStoneTier: 5,
      stoneTier: 5,
      minRarityRank: 4,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 3,
      requiredCount: 2,
      rewardMult: 1.70,
      creditReward: 24,
      matId: "mat_crystal",
      matReward: 32,
      desc: "顶级藏家专单：T5+ 高绿(R4+) 大师精雕及以上成品 ×2"
    },
    {
      id: "ord_t6_general",
      kind: "general",
      kindLabel: "通用补货",
      era: 1,
      title: "地心玉馆全系补货",
      minStoneTier: 6,
      stoneTier: 6,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 1,
      requiredCount: 5,
      rewardMult: 1.58,
      creditReward: 26,
      matId: "mat_magma",
      matReward: 34,
      desc: "不限工艺档位：任意 T6+ 普玉(R2+) 成品 ×5 稳定补仓"
    },
    {
      id: "ord_t7_bulk",
      kind: "bulk_fast",
      kindLabel: "走量批单",
      era: 1,
      title: "航天所陨晶批量单",
      minStoneTier: 7,
      stoneTier: 7,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 4,
      requiredCount: 7,
      rewardMult: 1.78,
      creditReward: 40,
      matId: "mat_meteor",
      matReward: 45,
      desc: "航天科研批量采购：T7+ 外星陨晶(R2+) 真空精炼成品 ×7"
    },
    {
      id: "ord_t8_rare",
      kind: "master_rare",
      kindLabel: "精品大师",
      era: 1,
      title: "国际拍行压轴星核",
      minStoneTier: 8,
      stoneTier: 8,
      minRarityRank: 4,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 4,
      requiredCount: 2,
      rewardMult: 1.92,
      creditReward: 55,
      matId: "mat_starcore",
      matReward: 55,
      desc: "压轴拍卖重器：T8+ 高阶星核(R4+) 真空精炼成品 ×2"
    },
    {
      id: "ord_t9_heavy",
      kind: "heavy_kg",
      kindLabel: "总重收购",
      era: 2,
      title: "星际公会暗能称重单",
      minStoneTier: 9,
      stoneTier: 9,
      minRarityRank: 3,
      minKg: 0,
      minTotalKg: 2.80,
      minPolishTier: 4,
      requiredCount: 6,
      rewardMult: 2.05,
      creditReward: 70,
      matId: "mat_voidshard",
      matReward: 65,
      desc: "星际大宗称重验收：T9+ 宇宙珍晶(R3+) 真空精炼合计 ≥ 2.80 kg"
    },
    {
      id: "ord_t10_warp",
      kind: "bulk_fast",
      kindLabel: "走量批单",
      era: 2,
      title: "星港曲率引擎批量采购",
      minStoneTier: 10,
      stoneTier: 10,
      minRarityRank: 2,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 3,
      requiredCount: 6,
      rewardMult: 2.05,
      creditReward: 85,
      matId: "mat_warpcrystal",
      matReward: 75,
      desc: "星际船坞批量补仓：T10+ 折跃晶玉(R2+) 精雕及以上成品 ×6"
    },
    {
      id: "ord_t11_amber",
      kind: "master_rare",
      kindLabel: "精品大师",
      era: 2,
      title: "时序博物馆珍藏专单",
      minStoneTier: 11,
      stoneTier: 11,
      minRarityRank: 4,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 4,
      requiredCount: 3,
      rewardMult: 2.15,
      creditReward: 100,
      matId: "mat_chronoamber",
      matReward: 85,
      desc: "顶级星际藏单：T11+ 极品时核(R4+) 星轨圣器 ×3"
    },
    {
      id: "ord_t12_chaos",
      kind: "general",
      kindLabel: "通用补货",
      era: 2,
      title: "熵海财团圣器常备单",
      minStoneTier: 12,
      stoneTier: 12,
      minRarityRank: 3,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 3,
      requiredCount: 5,
      rewardMult: 2.20,
      creditReward: 115,
      matId: "mat_chaoscore",
      matReward: 95,
      desc: "星际常备补货：T12+ 混沌珍玉(R3+) 精雕及以上成品 ×5"
    },
    {
      id: "ord_t13_soul",
      kind: "master_rare",
      kindLabel: "精品大师",
      era: 2,
      title: "奇点议会压轴神品单",
      minStoneTier: 13,
      stoneTier: 13,
      minRarityRank: 4,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 4,
      requiredCount: 3,
      rewardMult: 2.25,
      creditReward: 135,
      matId: "mat_soulessence",
      matReward: 110,
      desc: "奇点最高规格订单：T13+ 魂晶(R4+) 星轨圣器 ×3"
    },
    {
      id: "ord_mv_supply",
      kind: "bulk_fast",
      kindLabel: "位面征调",
      era: 3,
      dynamicUniverseMat: true,
      title: "多元公盘军需征调单",
      minStoneTier: 14,
      stoneTier: 14,
      minRarityRank: 1,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 2,
      requiredCount: 8,
      rewardMult: 2.35,
      creditReward: 160,
      matId: "mat_mv_crimson",
      matReward: 35,
      desc: "多元宇宙通用单（兼容倒置 R1）：T14+ 任意精制成品 ×8，直奖当前平行宇宙征服材料！"
    },
    {
      id: "ord_mv_sovereign",
      kind: "master_rare",
      kindLabel: "位面至尊",
      era: 3,
      dynamicUniverseMat: true,
      title: "平行位面至尊收藏单",
      minStoneTier: 14,
      stoneTier: 14,
      minRarityRank: 3,
      minKg: 0,
      minTotalKg: 0,
      minPolishTier: 4,
      requiredCount: 4,
      rewardMult: 2.50,
      creditReward: 200,
      matId: "mat_mv_crimson",
      matReward: 55,
      desc: "多元宇宙高倍溢价单：T14+ 珍品(R3+) 星轨圣器 ×4，直奖大量当前平行宇宙征服材料！"
    }
  ];

  // =========================================================================
  // 7. 银行信用评级曲线（D → S）
  // =========================================================================
  const CREDIT_GRADES = [
    { grade: "D", minScore: 50, maxLoan: 250000, interestRate: 0.15, durationSec: 150 },
    { grade: "C", minScore: 120, maxLoan: 1500000, interestRate: 0.12, durationSec: 180 },
    { grade: "B", minScore: 240, maxLoan: 6000000, interestRate: 0.09, durationSec: 210 },
    { grade: "A", minScore: 400, maxLoan: 35000000, interestRate: 0.07, durationSec: 240 },
    { grade: "S", minScore: 650, maxLoan: 300000000, interestRate: 0.05, durationSec: 270 }
  ];

  // =========================================================================
  // 8. 永久不重置「终局里程碑」（严格迷雾防剧透：era 2 解锁前不可见）
  // 所有材料需求统一标准化为 { matId, cost }
  // =========================================================================
  const MILESTONES = [
    {
      id: "ms_1",
      era: 1,
      step: "I",
      name: "收购滇缅翡翠公盘",
      cash: 5e8,
      materials: [{ matId: "mat_magma", cost: 350 }],
      requires: [],
      permanent: true,
      desc: "买断边境顶级公盘主控权，掌控全球高端翡翠定价渠道。",
      effectDesc: "永久：成品售价 ×1.25；所有悬赏订单现金与材料奖励 +15%"
    },
    {
      id: "ms_2",
      era: 1,
      step: "II",
      name: "建成星核精炼中心",
      cash: 5.5e9,
      materials: [
        { matId: "mat_meteor", cost: 600 },
        { matId: "mat_starcore", cost: 400 }
      ],
      requires: ["ms_1"],
      permanent: true,
      desc: "建成近地轨道级特种陨石精炼枢纽，彻底释放高端流水线吞吐力。",
      effectDesc: "永久：全流水线加工速度 +20%；毛料托盘与成品展柜上限各 +10 格"
    },
    {
      id: "ms_bank",
      era: 1,
      step: "II-B",
      name: "收购中央银行",
      cash: 1.2e10,
      materials: [
        { matId: "mat_meteor", cost: 500 },
        { matId: "mat_starcore", cost: 300 }
      ],
      requires: [{ type: "credit", score: 650 }],
      permanent: true,
      desc: "反向并购宇宙玉石中央银行！从此由你坐庄向全行业放贷收息，彻底告别催债红眼。",
      effectDesc: "永久：控股中央银行！每秒自动赚取放贷息差收益（随信用、产值与宇宙科技成长），紧急贷款 0 利息"
    },
    {
      id: "ms_3",
      era: 1,
      step: "III",
      name: "平平无奇的装饰品",
      cash: 5e10,
      materials: [{ matId: "mat_starcore", cost: 1400 }],
      requires: ["ms_2"],
      permanent: true,
      triggersSpaceGem: true,
      desc: "古怪的六孔青铜摆件，放在店里招财。摸上去微凉，似乎与深空陨石隐隐共振……",
      effectDesc: "永久：摆放在工坊正中的招财古物（似乎还有别的作用？）",
      revealedEffectDesc: "已激活【造化六合星盘】！下块切开的 T8 必出【洞玄·宙空玉】，开启 X 光透视与宇宙空间站！"
    },
    {
      id: "ms_4",
      era: 2,
      step: "IV",
      name: "地球总部跨星系上市",
      cash: 2.5e10,
      materials: [{ matId: "mat_voidshard", cost: 80 }],
      requires: ["ms_3"],
      permanent: true,
      desc: "将地球控股总部推上星际主板挂牌，为深空赌石打造源源不断的资金护城河。",
      effectDesc: "永久：地球总部后台秒产分红 ×3.0"
    },
    {
      id: "ms_5",
      era: 2,
      step: "V",
      name: "量子全息透视阵列",
      cash: 1.2e11,
      materials: [{ matId: "mat_voidshard", cost: 200 }],
      requires: ["ms_4"],
      permanent: true,
      desc: "部署多频段全息扫描矩阵，穿透暗物质壳层并锁定宇宙法则圣玉的微弱脉冲。",
      effectDesc: "永久：X 光透视速度 ×1.5，太初圣玉发现概率 +40%"
    },
    {
      id: "ms_6",
      era: 2,
      step: "VI",
      name: "星域采集舰队枢纽",
      cash: 1.5e12,
      materials: [{ matId: "mat_warpcrystal", cost: 260 }],
      requires: [
        "ms_5",
        { type: "gem", id: "gem_space" },
        { type: "gem", id: "gem_time" },
        { type: "gem", id: "gem_power" }
      ],
      permanent: true,
      desc: "集齐宙空、流光、破界三圣玉后组建跨星系采掘精炼舰队，打通深空直供航线。",
      effectDesc: "永久：全产线切割与加工速度 ×1.5；伴生材料掉落 +50%；地球总部秒产 ×2.0"
    },
    {
      id: "ms_7",
      era: 2,
      step: "VII",
      name: "太初六合星盘·满槽共鸣",
      cash: 5e14,
      materials: [{ matId: "mat_soulessence", cost: 300 }],
      requires: [
        "ms_6",
        { type: "gem", id: "gem_space" },
        { type: "gem", id: "gem_time" },
        { type: "gem", id: "gem_power" },
        { type: "gem", id: "gem_reality" },
        { type: "gem", id: "gem_mind" },
        { type: "gem", id: "gem_soul" }
      ],
      permanent: true,
      triggersEra3Teaser: true,
      desc: "六枚太初原玉全数归位满槽，以鸿蒙灵尘灌注星盘核心，撕裂宇宙视界、开启多元宇宙终极共鸣！",
      effectDesc: "二周目终极达成：唤醒【太初六合满槽共鸣】，解锁三周目【征服多元宇宙】裂隙跃迁！"
    },
    {
      id: "ms_omega",
      era: 3,
      step: "Ω",
      name: "全知翡翠奇点",
      cash: 8e24,
      materials: [{ matId: "mat_mv_omega", cost: 2200 }],
      requires: [
        { type: "era", era: 3 },
        { type: "universe", id: "univ_5" }
      ],
      permanent: true,
      triggersFinale: true,
      desc: "融汇五大平行宇宙统治碑与六大太初原玉法则，在太初奇点终庭铸就买断一切可能性的终极圣物！",
      effectDesc: "三周目终极通关：加冕【多元宇宙赌石之王】，生成全程资产红线传奇回顾图表！"
    }
  ];

  // =========================================================================
  // 8B. 三周目 · 六大奇葩规则平行宇宙（严格迷雾防剧透：仅 Era 3 可见）
  // =========================================================================
  const MULTIVERSE_UNIVERSES = [
    {
      id: "univ_1",
      index: 1,
      name: "赤红狂赌宇宙",
      subtitle: "全员常驻红眼 · 暴击 ×2~×6 狂飞",
      badge: "U1 · 狂赌法则",
      themeClass: "mv-u1",
      color: "#EF4444",
      accentColor: "#FCA5A5",
      stoneId: "stone_t14",
      matId: "mat_mv_crimson",
      monumentName: "赤红统治碑",
      ruleSummary: "常驻高能红眼（永不冷却，产线×2）；每次切石触发 ×2~×6 狂暴翻倍（35%天胡×6）；抛光大师暴击率 +50% 且暴击倍率翻倍！",
      tip: "直接进货 T14【赤红赌神星泡】，开启自动进货与 X光送切，享受满屏暴击红字！",
      goal: {
        cuts: 220,
        netWorth: 4e17,
        matId: "mat_mv_crimson",
        matCost: 1800,
        specialKey: null,
        specialTarget: 0,
        specialLabel: ""
      },
      rewardDesc: "点亮【赤红统治碑】：全宇宙产值永久 ×3.0，宇宙空间站秒产 ×5.0，永久大师暴击率 +20%"
    },
    {
      id: "univ_2",
      index: 2,
      name: "秒速光阴宇宙",
      subtitle: "光阴疾速流转 · ~0.8s 丝滑瀑布流",
      badge: "U2 · 光阴法则",
      themeClass: "mv-u2",
      color: "#22D3EE",
      accentColor: "#A5F3FC",
      stoneId: "stone_t15",
      matId: "mat_mv_chrono",
      monumentName: "光阴统治碑",
      ruleSummary: "时间法则拉满！X光、线切与抛光全面提速至丝滑可读的 ~0.8s 极速节拍（告别瞎眼卡顿），且每次出料自带时间复利 ×2！",
      tip: "保持自动进货 + 自动巡检 + 自动交单/售卖全开，畅爽丝滑爆切 480 块 T15【光阴沙漏星泡】！",
      goal: {
        cuts: 480,
        netWorth: 2.5e19,
        matId: "mat_mv_chrono",
        matCost: 3600,
        specialKey: null,
        specialTarget: 0,
        specialLabel: ""
      },
      rewardDesc: "点亮【光阴统治碑】：全流水线速度永久 ×2.0，宇宙空间站秒产 ×6.0"
    },
    {
      id: "univ_3",
      index: 3,
      name: "倒置估值宇宙",
      subtitle: "R1 废渣暴涨 ×120 · R5 沦为地摊货",
      badge: "U3 · 倒置法则",
      themeClass: "mv-u3",
      color: "#A3E635",
      accentColor: "#D9F99D",
      stoneId: "stone_t16",
      matId: "mat_mv_invert",
      monumentName: "倒置统治碑",
      ruleSummary: "反常识荒诞世界！R1 废渣被奉为至尊神品（身价暴涨 ×120 倍），R4~R5 反而贬值至 ×0.2；点金法则自动反转为把高品点化成 R1 至尊废渣！",
      tip: "⚠️ 奇葩规则小卡点：务必把 X光规则改成【R1 送切 / R4~R5 卖半明】，并关闭自动卖 R1 毛料（可点下方一键适配）！",
      goal: {
        cuts: 0,
        netWorth: 3e20,
        matId: "mat_mv_invert",
        matCost: 2000,
        specialKey: "invertedR1Count",
        specialTarget: 220,
        specialLabel: "切出并收获 R1 至尊废渣"
      },
      rewardDesc: "点亮【倒置统治碑】：全局 R1~R2 低品毛料/成品永久估值 ×10 倍（从此无废石），宇宙空间站秒产 ×8.0"
    },
    {
      id: "univ_4",
      index: 4,
      name: "负息金融宇宙",
      subtitle: "无限授信 · -80% 负利率借钱倒贴钱",
      badge: "U4 · 负息法则",
      themeClass: "mv-u4",
      color: "#FBBF24",
      accentColor: "#FEF08A",
      stoneId: "stone_t17",
      matId: "mat_mv_finance",
      monumentName: "金融统治碑",
      ruleSummary: "宇宙中央银行疯狂量化宽松！授信额度解除上限，利率为 -80%（借钱 45 秒后免还本金再白送 +50% 负息倒贴红利，满 30 秒可提前结算，永不违约），央行放贷秒产 ×25！",
      tip: "循环点击【银行帝国】或顶部【负息印钞借贷】白嫖 8 轮倒贴红利，同时爆切 T17【量化宽松金泡】攒满杠杆券！",
      goal: {
        cuts: 0,
        netWorth: 2.5e22,
        matId: "mat_mv_finance",
        matCost: 1600,
        specialKey: "negLoansSettled",
        specialTarget: 8,
        specialLabel: "完成负息超级杠杆套利"
      },
      rewardDesc: "点亮【金融统治碑】：地球总部 / 央行 / 宇宙站全部被动秒产永久 ×15.0，三周目原石进货半价 (-50%)"
    },
    {
      id: "univ_5",
      index: 5,
      name: "镜像裂变宇宙",
      subtitle: "空间折叠 · 一刀爆 8~16 块完整镜像神玉",
      badge: "U5 · 镜像法则",
      themeClass: "mv-u5",
      color: "#C084FC",
      accentColor: "#F0ABFC",
      stoneId: "stone_t18",
      matId: "mat_mv_mirror",
      monumentName: "镜像统治碑",
      ruleSummary: "空间法则轰鸣拉满！切开任意星泡必定触发空间镜像裂变，单刀瞬间爆出 8~16 块 100% 完整无衰减镜像神玉（托盘与展柜本宇宙临时扩容 +60 格）！",
      tip: "建议开启【自动交单】与【自动售成品】，欣赏一刀炸出十余块神玉刷屏变现的核爆爽感！",
      goal: {
        cuts: 0,
        netWorth: 2.5e23,
        matId: "mat_mv_mirror",
        matCost: 1800,
        specialKey: "mirrorPieces",
        specialTarget: 1800,
        specialLabel: "镜像裂变产出神玉总片数"
      },
      rewardDesc: "点亮【镜像统治碑】：永久一石多切基础保底 +3 片，全宇宙产值永久 ×5.0"
    },
    {
      id: "univ_6",
      index: 6,
      name: "太初奇点终庭",
      subtitle: "六玉法则全开合体 · 3 分钟丝滑终极冲刺",
      badge: "U6 · 终庭合体",
      themeClass: "mv-u6",
      color: "#F472B6",
      accentColor: "#FDE047",
      stoneId: "stone_t19",
      matId: "mat_mv_omega",
      monumentName: "全知翡翠奇点",
      ruleSummary: "六大太初法则与五大宇宙统治碑全开合体！常驻红眼 + 丝滑光阴节拍 + 狂赌 ×3~×8 暴击 + 镜像 4~8 连爆 + 负息超级分红 + 100% 点金升 R3+！",
      tip: "最后 3 分钟终极冲刺！爆切 200 块 T19【太初全知奇点】，攒齐 ¥8秭 与 2,200 全知翡翠源质，一键铸造【全知翡翠奇点】征服多元宇宙！",
      goal: {
        cuts: 200,
        netWorth: 8e24,
        matId: "mat_mv_omega",
        matCost: 2200,
        specialKey: null,
        specialTarget: 0,
        specialLabel: ""
      },
      rewardDesc: "加冕终极成就【多元宇宙赌石之王】，解锁全程资产成长红线史诗回顾图表！"
    }
  ];

  // =========================================================================
  // 9. 六合太初原玉（全局唯一 · 造化六合星盘 6 槽位，平滑软保底）
  // =========================================================================
  const SIX_GEMS = [
    {
      id: "gem_space",
      index: 1,
      name: "洞玄·宙空玉",
      sprite: "Art/v3/gem_space",
      law: "空间 / 透视",
      stoneTier: 8,
      color: "#38BDF8",
      baseProb: 1.0,
      pityStart: 0,
      pityStep: 0,
      desc: "建成【平平无奇的装饰品】后下一块 T8 100% 必掉。开启手动 X 光透视、宙空科技分支与二周目宇宙空间站。"
    },
    {
      id: "gem_time",
      index: 2,
      name: "刹那·流光玉",
      sprite: "Art/v3/gem_time",
      law: "时间 / 加速",
      stoneTier: 9,
      color: "#34D399",
      baseProb: 0.004,
      pityStart: 45,
      pityStep: 0.0018,
      desc: "产出自 T9 碎星暗物质岩。开启时序加速法则科技与 T10 折跃空间晶矿采集权限。"
    },
    {
      id: "gem_power",
      index: 3,
      name: "碎星·破界玉",
      sprite: "Art/v3/gem_power",
      law: "力量 / 切割",
      stoneTier: 10,
      color: "#A855F7",
      baseProb: 0.0035,
      pityStart: 55,
      pityStep: 0.0016,
      desc: "产出自 T10 折跃空间晶矿。开启破界星刃切割法则（海量 DPS 与一石多片）及 T11 时光琥珀星核权限。"
    },
    {
      id: "gem_reality",
      index: 4,
      name: "造化·点金玉",
      sprite: "Art/v3/gem_reality",
      law: "现实 / 改写",
      stoneTier: 11,
      color: "#EF4444",
      baseProb: 0.003,
      pityStart: 65,
      pityStep: 0.0015,
      desc: "产出自 T11 时光琥珀星核。开启造化点金法则（圣玉发现率抬升 + 废渣点化 R3 珍玉）及 T12 混沌母石权限。"
    },
    {
      id: "gem_mind",
      index: 5,
      name: "通灵·鉴心玉",
      sprite: "Art/v3/gem_mind",
      law: "心灵 / 商贸",
      stoneTier: 12,
      color: "#FBBF24",
      baseProb: 0.0025,
      pityStart: 75,
      pityStep: 0.0014,
      desc: "产出自 T12 混沌现实母石。开启通灵金融帝国法则（地球总部秒产成倍飙升 + 悬赏暴涨）及 T13 虚空奇点权限。"
    },
    {
      id: "gem_soul",
      index: 6,
      name: "归元·鸿蒙玉",
      sprite: "Art/v3/gem_soul",
      law: "灵魂 / 归一",
      stoneTier: 13,
      color: "#F97316",
      baseProb: 0.002,
      pityStart: 85,
      pityStep: 0.0012,
      desc: "产出自 T13 虚空灵魂奇点。六玉归位激活【太初六合星盘·满槽共鸣】，撕开三周目多元宇宙裂隙！"
    }
  ];

  // =========================================================================
  // 10. 索引表与格式化工具函数
  // =========================================================================
  const stoneMap = Object.create(null);
  const stoneByTierMap = Object.create(null);
  for (let i = 0; i < STONES.length; i++) {
    stoneMap[STONES[i].id] = STONES[i];
    stoneByTierMap[STONES[i].tier] = STONES[i];
  }

  const materialMap = Object.create(null);
  const materialByTierMap = Object.create(null);
  for (let i = 0; i < MATERIALS.length; i++) {
    materialMap[MATERIALS[i].id] = MATERIALS[i];
    materialByTierMap[MATERIALS[i].tier] = MATERIALS[i];
  }

  const techMap = Object.create(null);
  for (let i = 0; i < TECHS.length; i++) {
    techMap[TECHS[i].id] = TECHS[i];
  }

  const milestoneMap = Object.create(null);
  for (let i = 0; i < MILESTONES.length; i++) {
    milestoneMap[MILESTONES[i].id] = MILESTONES[i];
  }

  const gemMap = Object.create(null);
  for (let i = 0; i < SIX_GEMS.length; i++) {
    gemMap[SIX_GEMS[i].id] = SIX_GEMS[i];
  }

  const universeMap = Object.create(null);
  for (let i = 0; i < MULTIVERSE_UNIVERSES.length; i++) {
    universeMap[MULTIVERSE_UNIVERSES[i].id] = MULTIVERSE_UNIVERSES[i];
  }

  function getStone(id) {
    return stoneMap[id] || null;
  }

  function getStoneByTier(tier) {
    return stoneByTierMap[tier] || null;
  }

  function getMaterial(id) {
    return materialMap[id] || null;
  }

  function getMaterialByTier(tier) {
    return materialByTierMap[tier] || null;
  }

  function getTech(id) {
    return techMap[id] || null;
  }

  function getMilestone(id) {
    return milestoneMap[id] || null;
  }

  function getGem(id) {
    return gemMap[id] || null;
  }

  function getUniverse(id) {
    return universeMap[id] || null;
  }

  const BIG_UNITS = [
    { val: 1e48, unit: "极" },
    { val: 1e44, unit: "载" },
    { val: 1e40, unit: "正" },
    { val: 1e36, unit: "涧" },
    { val: 1e32, unit: "沟" },
    { val: 1e28, unit: "穰" },
    { val: 1e24, unit: "秭" },
    { val: 1e20, unit: "垓" },
    { val: 1e16, unit: "京" },
    { val: 1e12, unit: "万亿" },
    { val: 1e8, unit: "亿" },
    { val: 1e4, unit: "万" }
  ];

  function formatWithBigUnits(abs) {
    for (let i = 0; i < BIG_UNITS.length; i++) {
      if (abs >= BIG_UNITS[i].val) {
        const v = abs / BIG_UNITS[i].val;
        const str = v < 100 ? v.toFixed(2) : v < 1000 ? v.toFixed(1) : Math.round(v).toLocaleString("en-US");
        return str + BIG_UNITS[i].unit;
      }
    }
    return null;
  }

  function fmtCash(n) {
    if (typeof n !== "number" || !isFinite(n)) return "¥0.00";
    if (Math.abs(n) < 0.005) return "¥0.00";
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (abs < 100) {
      return sign + "¥" + abs.toFixed(2);
    }
    if (abs < 10000) {
      return sign + "¥" + Math.round(abs).toLocaleString("en-US");
    }
    if (abs >= 1e52) {
      return sign + "¥" + abs.toExponential(2);
    }
    return sign + "¥" + formatWithBigUnits(abs);
  }

  function fmtNum(n) {
    if (typeof n !== "number" || !isFinite(n)) return "0";
    if (Math.abs(n) < 1e-6) return "0";
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (abs < 10000) {
      return sign + (Math.abs(abs - Math.round(abs)) < 0.005 ? Math.round(abs).toLocaleString("en-US") : abs.toFixed(2));
    }
    if (abs >= 1e52) {
      return sign + abs.toExponential(2);
    }
    return sign + formatWithBigUnits(abs);
  }

  function fmtTime(sec) {
    if (typeof sec !== "number" || !isFinite(sec) || sec <= 0) return "0s";
    if (sec < 10) {
      return sec.toFixed(1) + "s";
    }
    if (sec < 60) {
      return Math.ceil(sec) + "s";
    }
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
      return h + "h " + String(m).padStart(2, "0") + "m";
    }
    return m + "m " + String(s).padStart(2, "0") + "s";
  }

  window.V3_DATA = {
    RARITY_META: RARITY_META,
    MATERIALS: MATERIALS,
    STONES: STONES,
    CUTTER_TIERS: CUTTER_TIERS,
    POLISH_TIERS: POLISH_TIERS,
    TECHS: TECHS,
    ORDERS: ORDERS,
    CREDIT_GRADES: CREDIT_GRADES,
    MILESTONES: MILESTONES,
    SIX_GEMS: SIX_GEMS,
    MULTIVERSE_UNIVERSES: MULTIVERSE_UNIVERSES,
    FORMAT: {
      fmtCash: fmtCash,
      fmtNum: fmtNum,
      fmtTime: fmtTime
    },
    fmtCash: fmtCash,
    fmtNum: fmtNum,
    fmtTime: fmtTime,
    getStone: getStone,
    getStoneByTier: getStoneByTier,
    getMaterial: getMaterial,
    getMaterialByTier: getMaterialByTier,
    getTech: getTech,
    getMilestone: getMilestone,
    getGem: getGem,
    getUniverse: getUniverse
  };
})();
