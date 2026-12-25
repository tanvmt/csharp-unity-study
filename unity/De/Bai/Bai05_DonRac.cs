using System;
using System.Collections.Generic;
using System.Linq;

namespace Bai05
{
    /// <summary>Tick được gọi ở mỗi khung hình.</summary>
    public class ScoreHud
    {
        public int Score;
        public string Text = "";

        public void Tick()
        {
            Text = "Điểm: " + Score;
        }
    }

    public class Unit
    {
        public bool Alive = true;
    }

    public class Squad
    {
        public readonly List<Unit> Units = new List<Unit>();

        /// <summary>AI gọi hàm này ở mỗi khung hình.</summary>
        public int AliveCount()
        {
            return Units.Where(u => u.Alive).ToList().Count;
        }
    }

    public class Bullet
    {
        public event Action OnHit;
        public void Hit() => OnHit?.Invoke();
    }

    public class BulletPool
    {
        readonly Stack<Bullet> _free = new Stack<Bullet>();

        public Bullet Get()
        {
            return _free.Count > 0 ? _free.Pop() : new Bullet();
        }

        public void Release(Bullet bullet)
        {
            _free.Push(bullet);
        }
    }
}
