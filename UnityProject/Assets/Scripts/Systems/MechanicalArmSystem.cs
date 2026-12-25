using System;
using JadeIncremental.Core;

namespace JadeIncremental.Systems
{
    /// <summary>
    /// 10 槽位独立机械臂系统：
    /// - 每条机械臂独立安装与升级（木→石→铁→钢→钛金）
    /// - 每次自动敲击消耗耐久，耐久归零进入冒烟停机状态，需手动点击维修或由【自动维修机器人】修复
    /// </summary>
    public class MechanicalArmSystem
    {
        private readonly GameConfigDatabase _db;
        private readonly StoneEconomyEngine _eco;

        private float _repairBotTimer;

        public MechanicalArmSystem(GameConfigDatabase db, StoneEconomyEngine eco)
        {
            _db = db;
            _eco = eco;
        }

        public bool IsSystemUnlocked(GameState s) => s.GetTech("tech_unlock_arms") > 0;

        public ArmTierConfig GetTierConfig(int tierLevel)
        {
            if (tierLevel <= 0 || tierLevel > _db.ArmTiers.Count) return null;
            return _db.ArmTiers[tierLevel - 1];
        }

        public (double cashCost, string matId, int matCost) GetNextUpgradeCost(int slotIndex, int currentTier)
        {
            if (currentTier >= _db.ArmTiers.Count) return (0, "", 0);
            var next = _db.ArmTiers[currentTier];
            double slotMult = slotIndex < _db.ArmSlotCostMults.Count ? _db.ArmSlotCostMults[slotIndex] : 1.0;
            double cash = currentTier == 0
                ? Math.Round(next.upgradeCostCash * slotMult)
                : Math.Round(next.upgradeCostCash * Math.Pow(slotMult, 0.55));
            int mat = currentTier == 0 ? (int)Math.Ceiling(next.materialCost * Math.Pow(slotMult, 0.45)) : next.materialCost;
            return (cash, next.materialId, mat);
        }

        public bool TryUpgradeArm(GameState s, int slotIndex)
        {
            if (!IsSystemUnlocked(s) || slotIndex < 0 || slotIndex >= s.arms.Count) return false;
            var arm = s.arms[slotIndex];
            if (arm.tierLevel >= _db.ArmTiers.Count) return false;

            var (cashCost, matId, matCost) = GetNextUpgradeCost(slotIndex, arm.tierLevel);
            if (s.cash < cashCost || s.GetMaterial(matId) < matCost) return false;

            s.cash = Math.Round(s.cash - cashCost, 2);
            s.AddMaterial(matId, -matCost);
            arm.tierLevel++;
            var cfg = GetTierConfig(arm.tierLevel);
            arm.durability = cfg.maxDurability;
            arm.isJammed = false;
            return true;
        }

        public bool ManualRepairArm(GameState s, int slotIndex)
        {
            if (slotIndex < 0 || slotIndex >= s.arms.Count) return false;
            var arm = s.arms[slotIndex];
            var cfg = GetTierConfig(arm.tierLevel);
            if (cfg == null) return false;

            arm.durability = cfg.maxDurability;
            arm.isJammed = false;
            return true;
        }

        public void TickArms(GameState s, float dt, Func<int, bool> slotHasStone, Action<int, double> hitSlot)
        {
            if (!IsSystemUnlocked(s)) return;
            if (s.armFreezeTimer > 0f)
            {
                s.armFreezeTimer = Math.Max(0f, s.armFreezeTimer - dt);
                return;
            }

            // 自动维修机器人巡检
            if (s.GetTech("tech_repair_bot") > 0)
            {
                _repairBotTimer += dt;
                if (_repairBotTimer >= _db.Balance.arms.repairBotCheckIntervalSec)
                {
                    _repairBotTimer = 0f;
                    foreach (var arm in s.arms)
                    {
                        if (arm.tierLevel > 0 && arm.isJammed)
                        {
                            ManualRepairArm(s, arm.slotIndex);
                            break; // 每次巡检修复 1 台，呈现机器人逐台奔波维修的生动感
                        }
                    }
                }
            }

            float interval = _eco.GetArmIntervalSec(s);
            for (int i = 0; i < s.arms.Count; i++)
            {
                var arm = s.arms[i];
                if (arm.tierLevel <= 0 || arm.isJammed || !slotHasStone(i)) continue;

                arm.attackTimer += dt;
                if (arm.attackTimer >= interval)
                {
                    arm.attackTimer = 0f;
                    var cfg = GetTierConfig(arm.tierLevel);
                    hitSlot(i, _eco.GetArmDamage(s, cfg));

                    arm.durability--;
                    if (arm.durability <= 0)
                    {
                        arm.durability = 0;
                        arm.isJammed = true;
                    }
                }
            }
        }
    }
}
