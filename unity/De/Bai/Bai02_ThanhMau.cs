using System;
using UnityEngine;

namespace Bai02
{
    public class Health
    {
        public event Action<int> OnChanged;
        public int Hp { get; private set; } = 100;

        public void TakeDamage(int damage)
        {
            OnChanged?.Invoke(Hp);
            Hp = Mathf.Max(0, Hp - damage);
        }
    }

    /// <summary>Thanh máu. Có thể bị tắt rồi bật lại nhiều lần khi mở và đóng menu.</summary>
    public class HealthBar : MonoBehaviour
    {
        public Health Target; // được gán trước khi object bật lên
        public int Shown;
        public int RefreshCount;

        void OnEnable()
        {
            Target.OnChanged += hp => Refresh(hp);
        }

        void OnDisable()
        {
            Target.OnChanged -= hp => Refresh(hp);
        }

        void Refresh(int hp)
        {
            Shown = hp;
            RefreshCount++;
        }
    }
}
