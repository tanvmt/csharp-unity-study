using System.Globalization;
using UnityEngine;

namespace Bai08
{
    public static class SafeArea
    {
        /// <summary>Đổi vùng an toàn (tính bằng pixel) sang anchor từ 0 tới 1.</summary>
        public static (Vector2 min, Vector2 max) ToAnchors(Rect safe, int screenWidth, int screenHeight)
        {
            var min = new Vector2(safe.x / screenWidth, safe.y / screenHeight);
            var max = new Vector2(safe.xMax / screenWidth, safe.yMax / screenHeight);
            return (min, max);
        }
    }

    public static class EnemyConfig
    {
        /// <summary>Đọc một dòng config từ server, ví dụ "slime;2.5" là slime có tốc độ 2.5.</summary>
        public static float ReadSpeed(string line)
        {
            return float.Parse(line.Split(';')[1], CultureInfo.InvariantCulture);
        }
    }

    /// <summary>Tự lưu khi người chơi rời game.</summary>
    public class AutoSave : MonoBehaviour
    {
        public int SaveCount;

        void OnApplicationPause(bool paused)
        {
            if (paused)
                Save();
        }

        void OnApplicationQuit()
        {
            Save();
        }

        void Save()
        {
            SaveCount++;
        }
    }
}
