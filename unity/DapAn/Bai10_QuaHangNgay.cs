using System;

namespace Bai10
{
    /// <summary>
    /// Code do AI viết theo yêu cầu "làm giúp tôi quà đăng nhập hằng ngày".
    /// Trông gọn và chạy được. Hãy review như review code của đồng nghiệp.
    ///
    /// Luật của designer:
    /// - Mỗi ngày nhận một lần, sang ngày mới (0 giờ) là nhận được tiếp.
    /// - Nhận liên tục nhiều ngày thì chuỗi tăng 1, bỏ lỡ một ngày thì về lại 1.
    /// - Ngày 1 của chuỗi nhận Coins[0], ngày 2 nhận Coins[1]... hết bảng thì quay lại đầu.
    /// </summary>
    public class DailyReward
    {
        public static readonly int[] Coins = { 10, 20, 30, 50 };

        public DateTime LastClaim = DateTime.MinValue;
        public int Streak;

        public bool CanClaim(DateTime now)
        {
            return now.Date > LastClaim.Date;
        }

        /// <summary>Trả về số vàng nhận được, 0 nếu chưa tới giờ.</summary>
        public int Claim(DateTime now)
        {
            if (!CanClaim(now))
                return 0;
            bool yesterday = LastClaim.Date == now.Date.AddDays(-1);
            Streak = yesterday ? Streak + 1 : 1;
            LastClaim = now;
            return Coins[(Streak - 1) % Coins.Length];
        }

        /// <summary>Chữ đếm ngược dạng giờ:phút:giây, ví dụ 09:05:03.</summary>
        public static string Countdown(TimeSpan left)
        {
            return $"{(int)left.TotalHours:00}:{left.Minutes:00}:{left.Seconds:00}";
        }
    }
}
