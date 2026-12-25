using System;
using System.Collections.Generic;
using UnityEngine;

namespace Bai04
{
    /// <summary>Thông số gốc, nhiều con quái dùng chung một asset.</summary>
    public class EnemyData : ScriptableObject
    {
        public int MaxHp = 30;
    }

    public class Enemy : MonoBehaviour
    {
        public EnemyData Data; // được gán trước khi object bật lên

        public int Hp { get; private set; }

        void Awake()
        {
            Hp = Data.MaxHp;
        }

        public void TakeDamage(int damage)
        {
            Hp -= damage;
        }
    }

    [Serializable]
    public class SaveData
    {
        // Bản 1 lưu tiền trong field coins và không có version.
        // Bản 2 đổi sang gold, thêm version.
        public int version;
        public int gold;
        public int coins; // chỉ để đọc save bản 1
        public List<string> skins = new List<string>();
    }

    public class SaveStore
    {
        /// <summary>Nội dung file save trên máy.</summary>
        public string File = "";
        /// <summary>Bản sao của file hỏng, để còn gửi về cho đội hỗ trợ.</summary>
        public string Backup = "";

        public SaveData Load()
        {
            if (string.IsNullOrEmpty(File))
                return new SaveData { version = 2 };
            SaveData data;
            try
            {
                data = JsonUtility.FromJson<SaveData>(File);
            }
            catch (ArgumentException)
            {
                Backup = File; // giữ lại trước khi bị ghi đè
                return new SaveData { version = 2 };
            }
            if (data.version < 2)
            {
                data.gold = data.coins;
                data.coins = 0;
                data.version = 2;
            }
            return data;
        }

        public void Save(SaveData data)
        {
            File = JsonUtility.ToJson(data);
        }
    }
}
