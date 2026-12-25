using System;
using System.Collections.Generic;

namespace Bai05
{
    /// <summary>Tick được gọi ở mỗi khung hình.</summary>
    public class ScoreHud
    {
        public int Score;
        public string Text = "";
        int _shown = int.MinValue;

        public void Tick()
        {
            if (Score == _shown)
                return;
            _shown = Score;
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
            int count = 0;
            for (int i = 0; i < Units.Count; i++)
                if (Units[i].Alive)
                    count++;
            return count;
        }
    }

    public class Bullet
    {
        public event Action OnHit;
        public void Hit() => OnHit?.Invoke();
        public void Clear() => OnHit = null;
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
            bullet.Clear();
            _free.Push(bullet);
        }
    }
}
