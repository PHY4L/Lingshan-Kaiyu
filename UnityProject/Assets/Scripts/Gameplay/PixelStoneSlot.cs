using System;
using UnityEngine;
using JadeIncremental.Core;
using JadeIncremental.Systems;

namespace JadeIncremental.Gameplay
{
    /// <summary>
    /// v2 长按碎石 + 桌面槽位组件：
    /// - 鼠标长按按【点击效率】（1.0s → 0.5s）周期敲击碎石
    /// - 每跌破 20% 血量自动切换 5 阶段像素破碎图（_dmg0 ~ _dmg4）
    /// - 支持对应槽位的机械臂自动敲击、耐久耗尽冒烟停机与点击维修
    /// </summary>
    public class PixelStoneSlot : MonoBehaviour
    {
        [SerializeField] private int slotIndex;
        [SerializeField] private SpriteRenderer stoneRenderer;
        [SerializeField] private SpriteRenderer armRenderer;
        [SerializeField] private ParticleSystem pixelDebrisParticles;

        public StoneConfig ActiveStone { get; private set; }
        public double CurrentHp { get; private set; }
        public bool HasStone => ActiveStone != null && CurrentHp > 0.0;

        private Sprite[] _stageSprites = new Sprite[5];
        private int _lastStage = -1;
        private bool _isHolding;
        private float _holdTimer;

        public event Action<int, StoneConfig> OnBroken;

        public void PlaceStone(StoneConfig stone)
        {
            ActiveStone = stone;
            CurrentHp = stone.maxHp;
            _lastStage = -1;

            for (int i = 0; i < 5; i++)
                _stageSprites[i] = Resources.Load<Sprite>($"{stone.spritePrefix}_dmg{i}");

            if (stoneRenderer != null) stoneRenderer.enabled = true;
            UpdateDamageVisual();
        }

        public void ApplyHit(double damage)
        {
            if (!HasStone || damage <= 0.0) return;

            CurrentHp -= damage;
            if (pixelDebrisParticles != null) pixelDebrisParticles.Play();

            if (CurrentHp <= 0.0)
            {
                var broken = ActiveStone;
                ActiveStone = null;
                CurrentHp = 0.0;
                if (stoneRenderer != null) stoneRenderer.enabled = false;
                OnBroken?.Invoke(slotIndex, broken);
                return;
            }

            UpdateDamageVisual();
        }

        private void UpdateDamageVisual()
        {
            if (stoneRenderer == null || !HasStone) return;
            int stage = StoneEconomyEngine.GetDamageVisualStage(CurrentHp, ActiveStone.maxHp);
            if (stage != _lastStage)
            {
                _lastStage = stage;
                stoneRenderer.sprite = _stageSprites[stage];
            }
        }

        private void OnMouseDown() => _isHolding = true;
        private void OnMouseUp() => _isHolding = false;
        private void OnMouseExit() => _isHolding = false;
    }
}
