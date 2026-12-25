using System;
using System.Threading.Tasks;
using UnityEngine;

namespace Bai09
{
    /// <summary>Chỉ số có thể được cộng buff theo hệ số, ví dụ 1.5 là tăng 50%.</summary>
    public class Stat
    {
        int _value;

        /// <summary>Chỉ số gốc, tăng khi lên cấp.</summary>
        public int Base;
        public int Value => _value;

        public Stat(int value)
        {
            Base = value;
            _value = value;
        }

        public void AddBuff(float factor)
        {
            _value = (int)(_value * factor);
        }

        public void RemoveBuff(float factor)
        {
            _value = (int)(_value / factor);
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
            await playChest();
            _wallet.Coins += quest.Reward;
            _writeSave();
            quest.Claimed = true;
        }
    }
}
