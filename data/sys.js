TOPIC({id:'sys', n:'Thiết kế hệ thống game',
ex:[
{n:'Nhận quà: lưu trước, diễn sau', bad:R`async Task Claim(Reward r)
{
    await PlayChestAnimation(); // tắt app ở đây là mất quà
    wallet.Add(r.Coins);
    save.Write();
}`, good:R`async Task Claim(Reward r)
{
    if (!state.Claimed.Add(r.Id))
        return; // đã nhận rồi
    wallet.Add(r.Coins);
    save.Write();
    await PlayChestAnimation(); // chỉ để nhìn
}`, e:'Số tiền trên màn hình có thể chạy từ từ theo animation, nhưng dữ liệu thật đã xong từ trước.'},
{n:'Buff cộng dồn', bad:R`void AddBuff(float k)
{
    attack *= k;
}

void RemoveBuff(float k)
{
    attack /= k; // lệch dần, sai khi lên cấp giữa chừng
}`, good:R`readonly List<float> _buffs = new List<float>();
public float Attack
{
    get
    {
        float v = baseAttack;
        foreach (var k in _buffs)
            v *= k;
        return v;
    }
}`, e:'Gỡ buff chỉ là bỏ khỏi danh sách. Chỉ số gốc đổi lúc nào cũng cho kết quả đúng.'}
],
qs:[
{id:'s1',q:'Chỉ số gốc 100, cộng 20 điểm rồi mới tăng 50%. Kết quả là bao nhiêu?',c:R`int baseAtk = 100;
var flat = new List<int> { 20 };
var percent = new List<int> { 30, 20 };

int atk = (baseAtk + flat.Sum()) * (100 + percent.Sum()) / 100;
Console.WriteLine(atk);`,o:'180',e:'Cộng điểm trước: 100 + 20 = 120.\nGộp phần trăm: 30 + 20 = 50%, tức là nhân 150 rồi chia 100.\n120 x 150 / 100 = 180.\nĐổi thứ tự cộng và nhân sẽ ra số khác, nên phải chốt cách tính với designer trước khi viết code.'},
{id:'s2',q:'Bật buff hai lần rồi tắt hai lần. Công còn bao nhiêu?',c:R`int atk = 10;
void Buff()
{
    atk = atk * 3 / 2;
}

void Unbuff()
{
    atk = atk * 2 / 3;
}

Buff();
Buff();
Unbuff();
Unbuff();
Console.WriteLine(atk);`,o:'9',e:'Bật hai lần: 10 thành 15, rồi 15 x 3 / 2 = 22 (mất phần lẻ 0.5).\nTắt hai lần: 22 x 2 / 3 = 14, rồi 14 x 2 / 3 = 9. Ban đầu là 10, giờ còn 9.\nMỗi lần nhân chia lại mất một chút. Hãy giữ nguyên số gốc và tính lại từ danh sách buff đang có.'},
{id:'s3',q:'Nhiệm vụ "hạ 10 quái", "thắng 3 ván", "tiêu 500 vàng". Cách theo dõi nào dễ mở rộng nhất?',a:['Gameplay phát event, hệ thống nhiệm vụ lắng nghe','Quái, ván đấu và shop tự cộng vào từng nhiệm vụ','Nhiệm vụ kiểm tra lại toàn bộ dữ liệu mỗi frame','Mỗi nhiệm vụ là một scene riêng được load chồng lên'],e:'Quái chết thì phát tin "có quái chết". Hệ thống nhiệm vụ nghe được và tự cộng. Quái không cần biết nhiệm vụ là gì.\nThêm nhiệm vụ mới khi đó chủ yếu là thêm một dòng config: nghe tin nào, cần bao nhiêu, thưởng gì.'},
{id:'s4',q:'Người chơi mở rương, đang xem animation thì điện thoại hết pin. Thiết kế nào đúng?',a:['Cộng quà và lưu trước, sau đó mới chạy animation','Chạy animation xong mới cộng quà rồi lưu lại','Cộng quà ở giữa animation cho khớp hình ảnh','Lưu quà vào biến tạm, lần sau mở game mới hỏi'],e:'Animation chỉ để cho đẹp, còn dữ liệu phải đúng tại mọi thời điểm app có thể tắt. Cộng quà và lưu xong thì máy có hết pin cũng không mất gì.\nLàm ngược lại, để cộng sau animation, thì tắt máy đúng lúc đó là mất quà.'},
{id:'s5',q:'Mạng chập chờn, client gửi yêu cầu nhận quà hai lần. Tránh phát hai lần bằng cách nào?',a:['Gắn mã riêng cho mỗi lần nhận, trùng mã thì bỏ qua','Chờ 5 giây giữa hai lần gửi để server kịp xử lý xong','Chỉ cho nhận quà khi người chơi đang dùng Wi-Fi','Trừ lại quà ở lần mở game sau nếu thấy bị dư'],e:'Mạng chậm, app tưởng chưa gửi được nên gửi lại. Server nhận hai yêu cầu giống hệt. Có mã riêng, server thấy "mã này xử lý rồi" thì bỏ qua lần hai.\nTính chất làm nhiều lần vẫn như một lần gọi là **idempotent**. Với mua hàng bằng tiền thật thì bắt buộc phải có.'},
{id:'s6',q:'Class Wallet (logic) gọi thẳng CoinText.SetText(). Vấn đề chính là gì?',a:['Logic phụ thuộc UI nên khó test và khó đổi giao diện','Text không cập nhật được từ bên ngoài class của nó','Wallet sẽ chạy chậm hơn vì phải chờ Canvas vẽ xong','UI chỉ được phép đổi nội dung ở trong LateUpdate'],e:'Ví chỉ nên biết về tiền. Nó gọi thẳng `CoinText` thì muốn test ví cũng phải có UI, và đổi giao diện là phải sửa ví.\nHãy đảo chiều: `Wallet` phát `OnChanged`, UI tự nghe. Có 1 hay 3 nơi hiện số tiền thì ví cũng không cần quan tâm.'},
{id:'s7',q:'Lúc mở game, thỉnh thoảng UI đọc save khi save chưa load xong. Sửa tận gốc thế nào?',a:['Một luồng khởi động chạy từng bước theo thứ tự','Thêm delay 0.5 giây trước khi mở UI đầu tiên','Kiểm tra null rồi hiện số 0 nếu chưa có save','Chuyển code đọc save của UI sang LateUpdate'],e:'Gốc của lỗi là không ai quy định cái gì xong trước. Hãy viết một hàm khởi động: tải config, xong thì đọc save, xong thì bật dịch vụ, cuối cùng mới mở UI.\nChờ 0.5 giây chỉ đúng trên máy đủ nhanh. Máy chậm vẫn lỗi như cũ.'},
{id:'s8',q:'Sự kiện mới phát hành bị lỗi nặng, bản sửa phải chờ store duyệt. Thiết kế nào cứu được?',a:['Có công tắc tắt sự kiện từ xa, mặc định an toàn','Có thông báo yêu cầu người chơi tự xoá app cài lại','Có nhiều log hơn trong code của phần sự kiện','Có file save riêng cho phần sự kiện trên máy'],e:'Bản sửa phải chờ store duyệt có khi cả ngày. Có công tắc trên server thì tắt sự kiện được ngay, người chơi không cần cập nhật. Cách này gọi là **feature flag**.\nNhớ thử cả trường hợp bị tắt khi người chơi đang ở giữa sự kiện.'},
{id:'s9',q:'Lưu túi đồ vào file save, nên lưu gì cho mỗi món?',a:['Id cố định của món đồ và số lượng','Toàn bộ config: tên, giá, mô tả, chỉ số','Vị trí của món đồ trong danh sách config','Đường dẫn tới file ảnh của món đồ đó'],e:'Chỉ lưu những gì thuộc về người chơi: họ có món nào, bao nhiêu cái. Tên, giá, mô tả là của game, luôn đọc từ config mới nhất.\nLưu cả giá thì sau này đổi giá, save cũ vẫn mang giá cũ. Lưu vị trí thì chèn thêm một món vào danh sách là lệch hết.'},
{id:'s10',q:'Mỗi ô chứa tối đa 99. Có 250 bình máu thì cần mấy ô?',c:R`int amount = 250, max = 99;
Console.WriteLine((amount + max - 1) / max);`,o:'3',e:'250 bình xếp thành 99 + 99 + 52, cần 3 ô. Phép chia thường ra 2 vì bị cắt phần lẻ.\nCộng thêm `max - 1` trước khi chia là mẹo làm tròn **lên** với số nguyên: (250 + 98) / 99 = 3. Dùng cho số trang, số hàng, số ô túi đồ.'},
{id:'s11',q:'QuestSystem cần Inventory, Inventory lại cần QuestSystem. Gỡ vòng này thế nào?',a:['Một bên phát event, chỉ còn một chiều phụ thuộc','Biến cả hai thành singleton để gọi được lẫn nhau','Gộp hai class thành một class lớn duy nhất','Dùng GameObject.Find ở cả hai phía khi cần gọi'],e:'Hai class cần nhau thì không sửa được cái này mà không đụng cái kia. Hãy cắt một chiều: `Inventory` phát tin "vừa thêm đồ", `QuestSystem` nghe. Giờ `Inventory` không cần biết nhiệm vụ là gì.\nDùng singleton thì code chạy được, nhưng cái vòng vẫn còn đó, chỉ là khó thấy hơn.'},
{id:'s12',q:'Được giao làm shop. Việc nào nên làm đầu tiên?',a:['Hỏi rõ các trường hợp và ai giữ dữ liệu tiền','Dựng prefab UI của shop cho giống bản thiết kế','Chọn pattern sẽ dùng cho từng class trong shop','Viết hệ thống tổng quát cho mọi loại cửa hàng'],e:'Vẽ UI trước thì rất nhanh có hình, nhưng câu hỏi khó vẫn nằm đó: không đủ tiền thì sao, mất mạng lúc đang mua thì sao, lượt mua reset lúc nào, giá lấy từ đâu.\nTrả lời sớm thì chỉ tốn một buổi nói chuyện. Trả lời muộn thì phải viết lại code.'}
]});
