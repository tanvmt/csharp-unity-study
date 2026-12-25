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
            Busy = true;
            Message = "";
            int coins = await Shop.BuyAsync();
            Coins += coins;
            transform.localScale = Vector3.one * 1.2f; // phóng to ăn mừng
            Busy = false;
        }
    }
}
