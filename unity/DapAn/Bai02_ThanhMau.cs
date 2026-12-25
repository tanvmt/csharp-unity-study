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
            Hp = Mathf.Max(0, Hp - damage);
            OnChanged?.Invoke(Hp);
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
            Target.OnChanged += Refresh;
            Refresh(Target.Hp);
        }

        void OnDisable()
        {
            Target.OnChanged -= Refresh;
        }

        void Refresh(int hp)
        {
            Shown = hp;
            RefreshCount++;
        }
    }
}
