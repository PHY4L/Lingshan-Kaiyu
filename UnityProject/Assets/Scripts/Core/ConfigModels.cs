using System;
using System.Collections.Generic;
using UnityEngine;

namespace JadeIncremental.Core
{
    [Serializable]
    public class BalanceConfig
    {
        public string version;
        public string gameTitle;
        public double startingCash;
        public int maxTableSlots;
        public JunkyardConfig junkyard;
        public BreakingConfig breaking;
        public ArmsGlobalConfig arms;
        public EconomyGlobalConfig economy;
    }

    [Serializable] public class JunkyardConfig { public double baseWage; public float cooldownSec; }
    [Serializable] public class BreakingConfig { public float baseClickIntervalSec; public float minClickIntervalSec; public float clickIntervalStepSec; public int clickEfficiencyMaxLevel; public double baseClickPower; }
    [Serializable] public class ArmsGlobalConfig { public double systemUnlockCost; public float baseIntervalSec; public float minIntervalSec; public float intervalStepSec; public double baseDamageRatioToPlayer; public double maxDamageRatioToPlayer; public double damageSyncStep; public float repairBotCheckIntervalSec; }
    [Serializable] public class EconomyGlobalConfig { public double maxStoneDiscountPct; public double sellPriceBonusPerLevel; public double qualityBiasPerLevel; public double rarityShiftPerLevel; }

    [Serializable] public class MaterialConfigFile { public List<MaterialConfig> materials = new List<MaterialConfig>(); }
    [Serializable] public class MaterialConfig { public string id; public int tier; public string name; public string colorHex; public string sprite; public string desc; }

    [Serializable] public class ArmConfigFile { public List<ArmTierConfig> armTiers = new List<ArmTierConfig>(); public List<double> slotInstallCostMultiplier = new List<double>(); }
    [Serializable]
    public class ArmTierConfig
    {
        public string id;
        public int level;
        public string name;
        public double upgradeCostCash;
        public string materialId;
        public int materialCost;
        public double damageMultiplier;
        public int maxDurability;
        public string colorHex;
        public string sprite;
    }

    [Serializable] public class StoneConfigFile { public List<StoneConfig> stones = new List<StoneConfig>(); }
    [Serializable]
    public class StoneConfig
    {
        public string id;
        public int tier;
        public string name;
        public double price;
        public double maxHp;
        public bool isAlien;
        public string materialId;
        public int materialYieldMin;
        public int materialYieldMax;
        public string debrisColorHex;
        public string spritePrefix;
        public List<StoneDropConfig> drops = new List<StoneDropConfig>();
    }

    [Serializable]
    public class StoneDropConfig
    {
        public string id;
        public string name;
        public double weight;
        public double minKg;
        public double maxKg;
        public double unitValue;
        public int rarityRank;
        public string sprite;
        public string colorHex;
    }

    [Serializable] public class TechTreeConfigFile { public List<TechBranchConfig> branches = new List<TechBranchConfig>(); public List<TechNodeConfig> nodes = new List<TechNodeConfig>(); }
    [Serializable] public class TechBranchConfig { public string id; public string name; }
    [Serializable]
    public class TechLevelCostOverride
    {
        public double cash;
        public string materialId;
        public int materialCost;
    }

    [Serializable]
    public class TechNodeConfig
    {
        public string id;
        public string branch;
        public string name;
        public string description;
        public int maxLevel;
        public double cashBaseCost;
        public double cashGrowth;
        public string materialId;
        public int materialBaseCost;
        public double materialGrowth;
        public List<TechLevelCostOverride> levelCosts = new List<TechLevelCostOverride>();
        public List<string> prerequisites = new List<string>();
    }

    [Serializable]
    public class BankAndOrdersConfigFile
    {
        public List<CreditGradeConfig> creditGrades = new List<CreditGradeConfig>();
        public DefaultPenaltyConfig defaultPenalty;
        public List<OrderTemplateConfig> orderTemplates = new List<OrderTemplateConfig>();
        public List<EmpireMilestoneConfig> empireMilestones = new List<EmpireMilestoneConfig>();
    }

    [Serializable] public class CreditGradeConfig { public string grade; public int minScore; public double maxLoan; public double interestRate; public float durationSec; }
    [Serializable] public class DefaultPenaltyConfig { public int creditScoreLoss; public float armFreezeDurationSec; public double cashSeizeRatio; }
    [Serializable] public class OrderTemplateConfig { public string id; public string title; public int stoneTier; public int minRarityRank; public double minKg; public int requiredCount; public double rewardMult; public int creditReward; }
    [Serializable] public class EmpireMilestoneConfig { public string id; public string name; public double cashCost; public string materialId; public int materialCost; public string bonusDesc; }

    public class GameConfigDatabase
    {
        public BalanceConfig Balance { get; private set; }
        public List<MaterialConfig> Materials { get; private set; }
        public List<ArmTierConfig> ArmTiers { get; private set; }
        public List<double> ArmSlotCostMults { get; private set; }
        public List<StoneConfig> Stones { get; private set; }
        public List<TechNodeConfig> TechNodes { get; private set; }
        public BankAndOrdersConfigFile BankAndOrders { get; private set; }

        public Dictionary<string, StoneConfig> StoneMap { get; } = new Dictionary<string, StoneConfig>();
        public Dictionary<string, TechNodeConfig> TechMap { get; } = new Dictionary<string, TechNodeConfig>();
        public Dictionary<string, MaterialConfig> MaterialMap { get; } = new Dictionary<string, MaterialConfig>();

        public void LoadAll()
        {
            Balance = LoadJson<BalanceConfig>("Configs/balance");
            Materials = LoadJson<MaterialConfigFile>("Configs/materials").materials;
            var armFile = LoadJson<ArmConfigFile>("Configs/arms");
            ArmTiers = armFile.armTiers;
            ArmSlotCostMults = armFile.slotInstallCostMultiplier;
            Stones = LoadJson<StoneConfigFile>("Configs/stones").stones;
            TechNodes = LoadJson<TechTreeConfigFile>("Configs/tech_tree").nodes;
            BankAndOrders = LoadJson<BankAndOrdersConfigFile>("Configs/bank_and_orders");

            StoneMap.Clear(); foreach (var s in Stones) StoneMap[s.id] = s;
            TechMap.Clear(); foreach (var t in TechNodes) TechMap[t.id] = t;
            MaterialMap.Clear(); foreach (var m in Materials) MaterialMap[m.id] = m;
        }

        private static T LoadJson<T>(string path) where T : new()
        {
            var ta = Resources.Load<TextAsset>(path);
            return ta != null ? JsonUtility.FromJson<T>(ta.text) : new T();
        }
    }
}
