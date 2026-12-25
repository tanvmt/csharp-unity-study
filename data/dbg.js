TOPIC({id:'dbg', n:'Debug và đọc lỗi', th:[
 'Đọc **lỗi đầu tiên** trong Console trước. Các lỗi phía sau thường chỉ là hậu quả của nó.',
 'Stack trace đọc từ trên xuống: dòng trên cùng là nơi lỗi xảy ra, các dòng dưới là ai đã gọi tới đó. Tìm dòng đầu tiên thuộc code của bạn.',
 'Quy trình: tái hiện được, liệt kê giả thuyết, đo để loại bớt, chỉ sửa khi đã hiểu nguyên nhân. Đừng sửa thử rồi hy vọng.',
 '`Debug.Log(msg, this)` bấm vào dòng log là Unity chỉ ra đúng object trong Hierarchy.',
 'Bản trước còn chạy, bản này hỏng: `git bisect` tìm ra commit gây lỗi bằng cách chia đôi dần.',
 'Lỗi chỉ có trên máy thật: bật Development Build, xem log Android bằng `adb logcat -s Unity`.'],
ex:[
{n:'Đừng che lỗi', bad:R`try
{
    LoadLevel(id);
}
catch { } // lỗi biến mất, game kẹt không rõ vì sao`, good:R`try
{
    LoadLevel(id);
}
catch (Exception e)
{
    Debug.LogException(e, this);
    ShowRetryPopup();
}`, e:'Chỉ bắt lỗi khi bạn biết phải làm gì với nó, và luôn để lại log.'}
],
qs:[
{id:'b1',q:'Lỗi thật sự xảy ra trong hàm nào?',c:R`NullReferenceException: Object reference not set to an instance of an object
  at Inventory.AddItem (Item item) (at Assets/Scripts/Inventory.cs:42)
  at Chest.Open () (at Assets/Scripts/Chest.cs:18)
  at Player.Interact () (at Assets/Scripts/Player.cs:77)`,a:['Inventory.AddItem, dòng 42','Chest.Open, dòng 18','Player.Interact, dòng 77','Không thể biết từ log này'],e:'Dòng trên cùng là nơi ném lỗi. Nhưng nguyên nhân có thể ở dưới: ví dụ `Chest.Open` truyền vào `item` bằng null.'},
{id:'b2',q:'Dòng này báo NullReferenceException. Thứ gì có thể đang null?',c:R`player.Weapon.Fire(10);`,a:['player hoặc player.Weapon','Chỉ có thể là biến player','Hàm Fire hoặc tham số 10','Chỉ có thể là hàm Fire'],e:'Mọi thứ đứng trước dấu chấm đều có thể null. Tách ra hai dòng hoặc đặt breakpoint để biết là cái nào. Lỗi cũng có thể nằm bên trong `Fire`, khi đó dòng trên cùng của stack trace là hàm `Fire`.'},
{id:'b3',q:'Console có 200 lỗi đỏ sau khi bấm Play. Nên xem lỗi nào trước?',a:['Lỗi đầu tiên theo thời gian','Lỗi cuối cùng, vì mới nhất','Lỗi lặp lại nhiều lần nhất','Lỗi có nội dung dài nhất'],e:'Một lỗi trong `Awake` có thể làm hàng trăm lần `Update` sau đó lỗi theo. Bật Error Pause để game dừng ngay ở lỗi đầu.'},
{id:'b4',q:'Tuần trước không lỗi, hôm nay lỗi, ở giữa có 64 commit. git bisect cần thử tối đa khoảng mấy lần? (gõ một số)',o:'6',e:'Mỗi lần thử loại một nửa: 64, 32, 16, 8, 4, 2, 1. Điều kiện là bạn có cách tái hiện lỗi chắc chắn.'},
{id:'b5',q:'Bug chỉ xảy ra khi quái thứ 57 xuất hiện. Cách dừng đúng lúc tiện nhất?',a:['Đặt breakpoint có điều kiện như index == 57','Đặt breakpoint thường rồi bấm Continue 56 lần','Thêm Thread.Sleep vào chỗ sinh quái để kịp nhìn','Xoá 56 con quái đầu khỏi config rồi thử lại'],e:'IDE nào cũng hỗ trợ điều kiện cho breakpoint. Xoá bớt dữ liệu có thể làm bug biến mất luôn.'},
{id:'b6',q:'Game chạy tốt trong Editor nhưng màn hình đen trên Android. Bước đầu tiên hợp lý?',a:['Xem log trên máy bằng adb logcat để tìm exception','Tăng chất lượng đồ hoạ trong Quality Settings','Xoá thư mục Library rồi build lại nhiều lần','Thêm null check vào tất cả script trong scene'],e:'Có log mới biết là thiếu asset, lỗi shader hay code bị cắt khi build. Đoán mò tốn một lượt build cho mỗi lần thử.'},
{id:'b7',q:'Sửa thử một chỗ theo phỏng đoán nhưng bug vẫn còn. Nên làm gì?',a:['Hoàn tác thay đổi đó rồi thu thêm bằng chứng','Giữ lại và sửa thêm một chỗ nữa cho chắc','Thêm delay nửa giây xem bug có mất không','Thêm try catch bao quanh để lỗi không hiện'],e:'Các bản sửa trật chồng lên nhau làm bug thật khó thấy hơn, và có thể tạo ra bug mới.'}
]});
