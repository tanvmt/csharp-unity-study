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

        public int Hp => Data.MaxHp;

        public void TakeDamage(int damage)
        {
            Data.MaxHp -= damage;
        }
    }

    [Serializable]
    public class SaveData
    {
        // Bản 1 lưu tiền trong field coins và không có version.
        // Bản 2 đổi sang gold, thêm version.
        public int version;
        public int gold;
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
            return JsonUtility.FromJson<SaveData>(File);
        }

        public void Save(SaveData data)
        {
            File = JsonUtility.ToJson(data);
        }
    }
}
