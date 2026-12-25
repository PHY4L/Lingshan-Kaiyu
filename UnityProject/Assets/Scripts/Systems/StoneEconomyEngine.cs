using System;
using System.Collections.Generic;
using JadeIncremental.Core;

namespace JadeIncremental.Systems
{
    public struct DropOutcome
    {
        public StoneDropConfig drop;
        public double massKg;
        public double intrinsicValue; // 物品恒定基础价值 = massKg * unitValue
        public double finalSellPrice; // 受玉行售价科技/订单加成的最终售价
        public string materialId;
        public int materialCount;
        public bool fulfilledOrder;
    }

    /// <summary>
    /// v2 核心数值与赌石结算系统：
    /// 严控通胀，分离【物品恒定基础价值】与【科技概率/售价/折扣加成】，保留真实风险与破产回垃圾场的博弈。
    /// </summary>
    public class StoneEconomyEngine
    {
        private readonly GameConfigDatabase _db;
        private readonly Random _rng = new Random();

        public StoneEconomyEngine(GameConfigDatabase db) => _db = db;

        public float GetClickIntervalSec(GameState s)
        {
            var b = _db.Balance.breaking;
            int lv = Math.Min(b.clickEfficiencyMaxLevel, s.GetTech("tech_click_eff"));
            return Math.Max(b.minClickIntervalSec, b.baseClickIntervalSec - lv * b.clickIntervalStepSec);
        }

        public double GetClickDamage(GameState s)
        {
            int lv = s.GetTech("tech_click_power");
            // 温和分段指数，匹配 T1(8HP) -> T8(300K HP) 曲线
            return Math.Round(_db.Balance.breaking.baseClickPower * Math.Pow(1.48, lv), 1);
        }

        public double GetJunkyardWage(GameState s)
        {
            double[] wages = { 0.5, 1.5, 3.5, 8.0 };
            int lv = Math.Min(wages.Length - 1, s.GetTech("tech_junk_wage"));
            return wages[lv];
        }

        public float GetArmIntervalSec(GameState s)
        {
            var a = _db.Balance.arms;
            int lv = s.GetTech("tech_arm_speed");
            return Math.Max(a.minIntervalSec, a.baseIntervalSec - lv * a.intervalStepSec);
        }

        public double GetArmDamage(GameState s, ArmTierConfig armTier)
        {
            var a = _db.Balance.arms;
            double syncRatio = Math.Min(a.maxDamageRatioToPlayer, a.baseDamageRatioToPlayer + s.GetTech("tech_arm_sync") * a.damageSyncStep);
            double empMult = s.purchasedMilestones.Contains("emp_3") ? 1.5 : 1.0;
            return GetClickDamage(s) * syncRatio * armTier.damageMultiplier * empMult;
        }

        public double GetEffectiveStonePrice(GameState s, StoneConfig stone)
        {
            double disc = Math.Min(_db.Balance.economy.maxStoneDiscountPct, s.GetTech("tech_stone_discount") * 0.03);
            if (s.purchasedMilestones.Contains("emp_2")) disc += 0.08;
            return Math.Round(stone.price * (1.0 - disc), 2);
        }

        public double GetSellMultiplier(GameState s)
        {
            double bonus = s.GetTech("tech_jade_sell") * _db.Balance.economy.sellPriceBonusPerLevel;
            if (s.purchasedMilestones.Contains("emp_1")) bonus += 0.10;
            return 1.0 + bonus;
        }

        /// <summary>
        /// 计算石头 5 阶段破碎图索引（0=100%~81%, 1=80%~61%, 2=60%~41%, 3=40%~21%, 4=20%~1%）
        /// </summary>
        public static int GetDamageVisualStage(double currentHp, double maxHp)
        {
            double ratio = maxHp > 0 ? currentHp / maxHp : 0.0;
            if (ratio > 0.80) return 0;
            if (ratio > 0.60) return 1;
            if (ratio > 0.40) return 2;
            if (ratio > 0.20) return 3;
            return 4;
        }

        public DropOutcome ResolveBreak(GameState s, StoneConfig stone)
        {
            double rarityShift = s.GetTech("tech_rarity_prob") * _db.Balance.economy.rarityShiftPerLevel;
            double qualityBias = s.GetTech("tech_quality_prob") * _db.Balance.economy.qualityBiasPerLevel;

            // 1. 按科技权重偏移抽取掉落品类（高价值品类权重提升，空石/最低阶略降）
            double totalW = 0.0;
            var weights = new double[stone.drops.Count];
            for (int i = 0; i < stone.drops.Count; i++)
            {
                var d = stone.drops[i];
                double factor = d.rarityRank == 0
                    ? Math.Max(0.25, 1.0 - rarityShift * 0.28)
                    : Math.Pow(1.0 + rarityShift, (d.rarityRank - 1) * 0.35);
                weights[i] = d.weight * factor;
                totalW += weights[i];
            }

            double r = _rng.NextDouble() * totalW;
            StoneDropConfig picked = stone.drops[stone.drops.Count - 1];
            double acc = 0.0;
            for (int i = 0; i < stone.drops.Count; i++)
            {
                acc += weights[i];
                if (r <= acc) { picked = stone.drops[i]; break; }
            }

            // 2. 随机质量（克重）：品质概率科技将随机分布向高克重端偏移
            double mass = 0.0;
            if (picked.maxKg > 0)
            {
                double u = Math.Pow(_rng.NextDouble(), 1.0 / (1.0 + qualityBias));
                mass = Math.Round(picked.minKg + u * (picked.maxKg - picked.minKg), 2);
            }

            double intrinsic = Math.Round(mass * picked.unitValue, 2);
            double sellPrice = Math.Round(intrinsic * GetSellMultiplier(s), 2);

            // 3. 伴生阶段材料（即使切空/亏本也稳定掉落，用于科技长线积累）
            int matCount = _rng.Next(stone.materialYieldMin, stone.materialYieldMax + 1);
            s.AddMaterial(stone.materialId, matCount);

            if (!s.discoveredDrops.Contains(picked.id)) s.discoveredDrops.Add(picked.id);
            s.cash = Math.Round(s.cash + sellPrice, 2);
            if (s.cash > s.peakCash) s.peakCash = s.cash;

            return new DropOutcome
            {
                drop = picked,
                massKg = mass,
                intrinsicValue = intrinsic,
                finalSellPrice = sellPrice,
                materialId = stone.materialId,
                materialCount = matCount
            };
        }
    }
}
