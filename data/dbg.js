TOPIC({id:'dbg', n:'Debug và đọc lỗi',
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
  at Player.Interact () (at Assets/Scripts/Player.cs:77)`,a:['Inventory.AddItem, dòng 42','Chest.Open, dòng 18','Player.Interact, dòng 77','Không thể biết từ log này'],e:'Dòng trên cùng luôn là nơi lỗi nổ ra. Các dòng dưới cho biết ai đã gọi tới đó: `Player` gọi `Chest`, `Chest` gọi `Inventory`.\nNơi nổ chưa chắc là nơi có lỗi. Có thể `Chest.Open` đã đưa vào một `item` bằng null.'},
{id:'b2',q:'Dòng này báo NullReferenceException. Thứ gì có thể đang null?',c:R`player.Weapon.Fire(10);`,a:['player hoặc player.Weapon','Chỉ có thể là biến player','Hàm Fire hoặc tham số 10','Chỉ có thể là hàm Fire'],e:'Thứ đứng trước mỗi dấu chấm đều có thể null. Ở đây có hai dấu chấm: `player.` và `player.Weapon.`. Số 10 và tên hàm thì không bao giờ null.\nĐể biết là cái nào, hãy đặt breakpoint hoặc log từng biến. Nếu lỗi nằm bên trong `Fire` thì dòng trên cùng của stack trace sẽ ghi hàm `Fire`.'},
{id:'b3',q:'Console có 200 lỗi đỏ sau khi bấm Play. Nên xem lỗi nào trước?',a:['Lỗi đầu tiên theo thời gian','Lỗi cuối cùng, vì mới nhất','Lỗi lặp lại nhiều lần nhất','Lỗi có nội dung dài nhất'],e:'Lỗi giống quân domino: một `Awake` hỏng làm biến bị null, rồi mỗi frame `Update` lại lỗi thêm một lần. Sửa quân đầu tiên thì cả hàng sau hết theo.\nBật **Error Pause** trong Console để game dừng ngay ở lỗi đầu.'},
{id:'b4',q:'Tuần trước không lỗi, hôm nay lỗi, ở giữa có 64 commit. git bisect cần thử tối đa khoảng mấy lần? (gõ một số)',o:'6',e:'Mỗi lần thử bỏ đi một nửa số commit: 64, 32, 16, 8, 4, 2, 1. Từ 64 xuống còn 1 phải chia đôi 6 lần.\nThử lần lượt có thể mất 64 lần. Điều kiện là bạn có một cách chắc chắn để biết bản nào bị lỗi.'},
{id:'b5',q:'Bug chỉ xảy ra khi quái thứ 57 xuất hiện. Cách dừng đúng lúc tiện nhất?',a:['Đặt breakpoint có điều kiện như index == 57','Đặt breakpoint thường rồi bấm Continue 56 lần','Thêm Thread.Sleep vào chỗ sinh quái để kịp nhìn','Xoá 56 con quái đầu khỏi config rồi thử lại'],e:'Breakpoint có điều kiện chỉ dừng khi điều kiện đúng. Bấm chuột phải vào chấm đỏ rồi gõ `index == 57`.\nXoá 56 con quái đầu nghe nhanh, nhưng dữ liệu đã khác đi nên bug có thể biến mất, và bạn không còn gì để điều tra.'},
{id:'b6',q:'Game chạy tốt trong Editor nhưng màn hình đen trên Android. Bước đầu tiên hợp lý?',a:['Xem log trên máy bằng adb logcat để tìm exception','Tăng chất lượng đồ hoạ trong Quality Settings','Xoá thư mục Library rồi build lại nhiều lần','Thêm null check vào tất cả script trong scene'],e:'Màn hình đen chỉ là triệu chứng. Có thể thiếu asset, shader lỗi, hoặc code bị cắt khi build. Log trên máy sẽ nói rõ là cái nào.\nĐoán rồi build lại thì mỗi lần thử mất cả chục phút. Cắm máy vào và chạy `adb logcat -s Unity` trước.'},
{id:'b7',q:'Sửa thử một chỗ theo phỏng đoán nhưng bug vẫn còn. Nên làm gì?',a:['Hoàn tác thay đổi đó rồi thu thêm bằng chứng','Giữ lại và sửa thêm một chỗ nữa cho chắc','Thêm delay nửa giây xem bug có mất không','Thêm try catch bao quanh để lỗi không hiện'],e:'Bản sửa không trúng thì không phải bản sửa, nó là thêm một thay đổi lạ trong code. Để lại rồi sửa tiếp, bạn sẽ không còn biết cái nào có tác dụng.\nTrả code về như cũ, rồi thêm log để tìm bằng chứng. `delay` hay `try catch` chỉ giấu bug đi.'}
]});
