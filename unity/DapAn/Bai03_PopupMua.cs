using System;
using System.Threading.Tasks;
using UnityEngine;

namespace Bai03
{
    public interface IShop
    {
        /// <summary>Gọi server, trả về số vàng nhận được. Mất mạng thì ném exception.</summary>
        Task<int> BuyAsync();
    }

    public class BuyPopup : MonoBehaviour
    {
        public IShop Shop;
        public bool Busy;
        public int Coins;
        public string Message = "";

        /// <summary>Được gắn vào nút Mua.</summary>
        public async void OnClickBuy()
        {
            if (Busy)
                return;
            Busy = true;
            Message = "";
            try
            {
                int coins = await Shop.BuyAsync();
                Coins += coins;
                if (this == null)
                    return; // popup đã đóng, không đụng vào transform nữa
                transform.localScale = Vector3.one * 1.2f; // phóng to ăn mừng
            }
            catch (Exception)
            {
                Message = "Không mua được, hãy thử lại.";
            }
            finally
            {
                Busy = false;
            }
        }
    }
}
