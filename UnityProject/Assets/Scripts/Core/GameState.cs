using System;
using System.Collections.Generic;
using UnityEngine;

namespace JadeIncremental.Core
{
    [Serializable]
    public class MechanicalArmState
    {
        public int slotIndex;
        public int tierLevel;     // 0=未安装, 1=木, 2=石, 3=铁, 4=钢, 5=钛金
        public int durability;
        public bool isJammed;
        public float attackTimer;
    }

    [Serializable]
    public class ActiveLoanState
    {
        public bool hasLoan;
        public double principal;
        public double remainingOwed;
        public float remainingSeconds;
    }

    [Serializable]
    public class ActiveOrderState
    {
        public string templateId;
        public int progressCount;
    }

    [Serializable] public class KeyInt { public string key; public int value; }

    [Serializable]
    public class GameState
    {
        public double cash;
        public double peakCash;
        public string selectedStoneId = "stone_t1";
        public bool autoBuyEnabled;
        public int creditScore = 10;
        public float armFreezeTimer;

        public List<KeyInt> materials = new List<KeyInt>();
        public List<KeyInt> techLevels = new List<KeyInt>();
        public List<MechanicalArmState> arms = new List<MechanicalArmState>();
        public ActiveLoanState loan = new ActiveLoanState();
        public List<ActiveOrderState> activeOrders = new List<ActiveOrderState>();
        public List<string> purchasedMilestones = new List<string>();
        public List<string> discoveredDrops = new List<string>();

        public int GetTech(string id) { foreach (var p in techLevels) if (p.key == id) return p.value; return 0; }
        public void SetTech(string id, int lv)
        {
            foreach (var p in techLevels) { if (p.key == id) { p.value = lv; return; } }
            techLevels.Add(new KeyInt { key = id, value = lv });
        }

        public int GetMaterial(string id) { foreach (var p in materials) if (p.key == id) return p.value; return 0; }
        public void AddMaterial(string id, int delta)
        {
            foreach (var p in materials) { if (p.key == id) { p.value = Math.Max(0, p.value + delta); return; } }
            materials.Add(new KeyInt { key = id, value = Math.Max(0, delta) });
        }
    }
}
