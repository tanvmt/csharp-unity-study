TOPIC({id:'sys', n:'Thiết kế hệ thống game', th:[
 'Trước khi viết code, trả lời 4 câu: ai được sửa dữ liệu, lưu lúc nào, bị ngắt giữa chừng thì sao, sau này phần nào hay đổi nhất.',
 'Tách 4 phần: **Config** (số liệu gốc, không đổi lúc chơi), **State** (tiến độ, được lưu), **Logic** (luật), **View** (hiển thị).',
 'Phụ thuộc đi một chiều: UI biết logic, logic không biết UI. Logic muốn báo ngược lên thì phát event.',
 'Tiền và quà chỉ thay đổi qua **một cửa** duy nhất. Trừ, cộng, lưu xong rồi mới chạy animation.',
 'Phát quà phải chịu được việc bị gọi hai lần: gắn mã cho mỗi lần nhận, thấy mã đã xử lý thì bỏ qua.',
 'Buff: giữ nguyên chỉ số gốc và một danh sách hiệu ứng, khi cần thì tính lại. Đừng nhân chia đè lên chỉ số gốc.',
 'Khởi động game theo thứ tự rõ ràng: config, save, các dịch vụ, rồi mới tới UI. Đừng trông vào thứ tự `Awake`.',
 'Tính năng mới nên có công tắc bật tắt từ xa và giá trị mặc định an toàn khi không tải được cấu hình.'],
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
Console.WriteLine(atk);`,o:'180',e:'(100 + 20) × 150 / 100. Phải chốt với designer: cộng trước hay nhân trước, các phần trăm cộng dồn hay nhân dồn. Mỗi cách ra một số khác nhau.'},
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
Console.WriteLine(atk);`,o:'9',e:'10, 15, 22, 14, 9. Sai số làm tròn khiến chỉ số không về như cũ. Giữ chỉ số gốc và tính lại thì không bị.'},
{id:'s3',q:'Nhiệm vụ "hạ 10 quái", "thắng 3 ván", "tiêu 500 vàng". Cách theo dõi nào dễ mở rộng nhất?',a:['Gameplay phát event, hệ thống nhiệm vụ lắng nghe','Quái, ván đấu và shop tự cộng vào từng nhiệm vụ','Nhiệm vụ kiểm tra lại toàn bộ dữ liệu mỗi frame','Mỗi nhiệm vụ là một scene riêng được load chồng lên'],e:'Quái không cần biết có hệ thống nhiệm vụ. Thêm nhiệm vụ mới chủ yếu là thêm config: loại event, số lượng, quà.'},
{id:'s4',q:'Người chơi mở rương, đang xem animation thì điện thoại hết pin. Thiết kế nào đúng?',a:['Cộng quà và lưu trước, sau đó mới chạy animation','Chạy animation xong mới cộng quà rồi lưu lại','Cộng quà ở giữa animation cho khớp hình ảnh','Lưu quà vào biến tạm, lần sau mở game mới hỏi'],e:'Animation chỉ để nhìn. Dữ liệu phải đúng ở mọi thời điểm app có thể bị tắt.'},
{id:'s5',q:'Mạng chập chờn, client gửi yêu cầu nhận quà hai lần. Tránh phát hai lần bằng cách nào?',a:['Gắn mã riêng cho mỗi lần nhận, trùng mã thì bỏ qua','Chờ 5 giây giữa hai lần gửi để server kịp xử lý xong','Chỉ cho nhận quà khi người chơi đang dùng Wi-Fi','Trừ lại quà ở lần mở game sau nếu thấy bị dư'],e:'Tính chất này gọi là idempotent: làm một lần hay nhiều lần cho cùng kết quả. Rất quan trọng với mua hàng thật.'},
{id:'s6',q:'Class Wallet (logic) gọi thẳng CoinText.SetText(). Vấn đề chính là gì?',a:['Logic phụ thuộc UI nên khó test và khó đổi giao diện','Text không cập nhật được từ bên ngoài class của nó','Wallet sẽ chạy chậm hơn vì phải chờ Canvas vẽ xong','UI chỉ được phép đổi nội dung ở trong LateUpdate'],e:'Đảo lại: `Wallet` phát `OnChanged`, UI đăng ký nghe. Có 3 nơi hiện số tiền thì `Wallet` cũng không cần biết.'},
{id:'s7',q:'Lúc mở game, thỉnh thoảng UI đọc save khi save chưa load xong. Sửa tận gốc thế nào?',a:['Một luồng khởi động chạy từng bước theo thứ tự','Thêm delay 0.5 giây trước khi mở UI đầu tiên','Kiểm tra null rồi hiện số 0 nếu chưa có save','Chuyển code đọc save của UI sang LateUpdate'],e:'Ví dụ: load config, load save, khởi tạo dịch vụ, rồi mở màn hình chính. Delay chỉ đúng trên máy đủ nhanh.'},
{id:'s8',q:'Sự kiện mới phát hành bị lỗi nặng, bản sửa phải chờ store duyệt. Thiết kế nào cứu được?',a:['Có công tắc tắt sự kiện từ xa, mặc định an toàn','Có thông báo yêu cầu người chơi tự xoá app cài lại','Có nhiều log hơn trong code của phần sự kiện','Có file save riêng cho phần sự kiện trên máy'],e:'Công tắc kiểu này gọi là feature flag hoặc kill switch. Nhớ thử cả trường hợp tắt khi người chơi đang ở giữa sự kiện.'},
{id:'s9',q:'Lưu túi đồ vào file save, nên lưu gì cho mỗi món?',a:['Id cố định của món đồ và số lượng','Toàn bộ config: tên, giá, mô tả, chỉ số','Vị trí của món đồ trong danh sách config','Đường dẫn tới file ảnh của món đồ đó'],e:'Lưu cả config thì đổi giá xong save cũ vẫn mang giá cũ. Lưu vị trí thì chèn thêm một món là mọi thứ lệch.'},
{id:'s10',q:'Mỗi ô chứa tối đa 99. Có 250 bình máu thì cần mấy ô?',c:R`int amount = 250, max = 99;
Console.WriteLine((amount + max - 1) / max);`,o:'3',e:'Đây là mẹo chia làm tròn lên với số nguyên: 99 + 99 + 52. Dùng cho số trang, số hàng của lưới, số ô túi đồ.'},
{id:'s11',q:'QuestSystem cần Inventory, Inventory lại cần QuestSystem. Gỡ vòng này thế nào?',a:['Một bên phát event, chỉ còn một chiều phụ thuộc','Biến cả hai thành singleton để gọi được lẫn nhau','Gộp hai class thành một class lớn duy nhất','Dùng GameObject.Find ở cả hai phía khi cần gọi'],e:'Singleton chỉ giấu cái vòng đi. Ví dụ: `Inventory` phát `OnItemAdded`, `QuestSystem` nghe. `Inventory` không còn biết tới nhiệm vụ.'},
{id:'s12',q:'Được giao làm shop. Việc nào nên làm đầu tiên?',a:['Hỏi rõ các trường hợp và ai giữ dữ liệu tiền','Dựng prefab UI của shop cho giống bản thiết kế','Chọn pattern sẽ dùng cho từng class trong shop','Viết hệ thống tổng quát cho mọi loại cửa hàng'],e:'Các câu nên hỏi: không đủ tiền thì sao, mất mạng lúc mua thì sao, giới hạn lượt mua reset lúc nào, giá lấy từ đâu.'}
]});
