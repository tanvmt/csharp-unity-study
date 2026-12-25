using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;

namespace Bai09
{
    /// <summary>Chỉ số có thể được cộng buff theo hệ số, ví dụ 1.5 là tăng 50%.</summary>
    public class Stat
    {
        readonly List<float> _buffs = new List<float>();

        /// <summary>Chỉ số gốc, tăng khi lên cấp.</summary>
        public int Base;
        public int Value
        {
            get
            {
                float value = Base;
                foreach (var factor in _buffs)
                    value *= factor;
                return Mathf.RoundToInt(value);
            }
        }

        public Stat(int value)
        {
            Base = value;
        }

        public void AddBuff(float factor)
        {
            _buffs.Add(factor);
        }

        public void RemoveBuff(float factor)
        {
            _buffs.Remove(factor);
        }
    }

    public class Quest
    {
        public int Progress, Target, Reward;
        public bool Claimed;
    }

    public class Wallet
    {
        public int Coins;
    }

    public class QuestBook
    {
        readonly Wallet _wallet;
        readonly Action _writeSave;

        /// <param name="writeSave">Ghi ví và nhiệm vụ hiện tại xuống máy.</param>
        public QuestBook(Wallet wallet, Action writeSave)
        {
            _wallet = wallet;
            _writeSave = writeSave;
        }

        /// <summary>Nhận thưởng. playChest là animation mở rương, người chơi có thể tắt game lúc nó đang chạy.</summary>
        public async Task Claim(Quest quest, Func<Task> playChest)
        {
            if (quest.Claimed || quest.Progress < quest.Target)
                return;
            quest.Claimed = true;
            _wallet.Coins += quest.Reward;
            _writeSave();
            await playChest(); // chỉ để nhìn, dữ liệu đã an toàn
        }
    }
}
