// Bài thực hành trong Unity (thư mục unity/). Mỗi tuần một bài.
// see = triệu chứng, hints = gợi ý mở dần, why = giải thích sau khi đã tự sửa.
// Sửa file này xong hãy chạy node tools/lab.js để cập nhật bảng bài tập bên trong Unity.
globalThis.LAB = [
{id:'bai01', w:1, file:'Bai01_TuiDo', name:'Túi đồ và kệ hàng',
 see:['Nhặt thêm món đã có trong túi nhưng số lượng không tăng.','Bấm hoàn tác thì túi đồ trống trơn.','Bấm nút nào trên kệ hàng cũng báo lỗi.'],
 hints:['`Slot` là struct. Dòng `var slot = _slots[i]` cho bạn món đồ thật hay một bản sao?','`Snapshot` đang trả về đúng danh sách mà `Restore` sắp xoá. Có mấy danh sách trong bộ nhớ?','Các nút dùng chung một biến `i`. Tới lúc người chơi bấm nút thì `i` đang bằng bao nhiêu?'],
 why:['Lấy struct ra khỏi List là lấy bản sao, sửa xong phải gán ngược lại `_slots[i] = slot`.','Muốn chụp lại trạng thái thì phải tạo List mới. Gán hoặc trả về List cũ chỉ là thêm một tên gọi cho cùng một danh sách.','Lambda giữ biến chứ không giữ giá trị. Với `for`, hãy chép `i` ra biến riêng trong thân vòng lặp, hoặc dùng `foreach`.']},
{id:'bai02', w:2, file:'Bai02_ThanhMau', name:'Thanh máu',
 see:['Thanh máu luôn chậm một nhịp: mất máu rồi mà vẫn hiện số cũ.','Vừa bật lên thì thanh máu hiện 0, dù nhân vật còn máu.','Mở và đóng menu vài lần thì mỗi cú đánh làm thanh máu cập nhật nhiều lần.'],
 hints:['Trong `TakeDamage`, event được phát trước hay sau khi `Hp` đổi?','Thanh máu chỉ nghe được thay đổi kể từ lúc đăng ký. Giá trị hiện tại thì lấy ở đâu?','Hai lambda viết giống hệt nhau có phải là cùng một delegate không? Lệnh `-=` có tìm thấy cái cần gỡ không?'],
 why:['Đổi dữ liệu xong mới phát event, để người nghe luôn thấy trạng thái mới.','Đăng ký xong thì tự vẽ một lần bằng giá trị hiện tại.','Mỗi lambda viết ra là một delegate khác nhau, nên gỡ bằng lambda mới không có tác dụng. Hãy dùng tên hàm: `+= Refresh` và `-= Refresh`.']},
{id:'bai03', w:3, file:'Bai03_PopupMua', name:'Popup mua vàng',
 see:['Bấm nút Mua hai lần thật nhanh thì mua hai lần.','Mất mạng một lần là nút Mua bị khoá luôn, không báo gì cho người chơi.','Đóng popup lúc đang chờ server thì Console hiện `MissingReferenceException`.'],
 hints:['Biến `Busy` được bật lên nhưng có ai kiểm tra nó chưa?','Khi `await` ném exception thì dòng `Busy = false` có chạy không? Khối nào luôn chạy dù có lỗi?','Sau `await`, popup có thể đã bị Destroy. Kiểm tra bằng cách nào trước khi dùng `transform`?'],
 why:['Chặn ngay ở đầu hàm: đang bận thì thoát.','Mở khoá trong `finally`. Hàm `async void` không ai bắt lỗi giúp, nên phải tự `catch` và báo cho người chơi.','Sau mỗi `await` hãy hỏi lại: object này còn sống không? `this == null` trả lời được vì Unity định nghĩa lại phép so sánh đó.']},
{id:'bai04', w:4, file:'Bai04_LuuGame', name:'Dữ liệu quái và file save',
 see:['Đánh một con quái thì mọi con cùng loại đều mất máu.','Người chơi cũ cập nhật game xong thì mất sạch vàng.','File save bị hỏng thì game lỗi ngay lúc mở, không vào được nữa.'],
 hints:['`EnemyData` là một asset dùng chung. Máu hiện tại nên nằm ở đâu?','Save bản 1 dùng tên `coins`. `JsonUtility` làm gì với một tên không có trong class?','Bắt lỗi khi đọc JSON, giữ nội dung hỏng vào `Backup`, rồi trả về save mới. Vì sao không nên chỉ xoá đi?'],
 why:['ScriptableObject chứa thông số gốc. Trạng thái thay đổi lúc chơi phải nằm trong từng con quái.','Đổi tên field là đổi định dạng save. Đọc `version`, thấy bản cũ thì chuyển dữ liệu sang field mới đúng một lần.','File từ bên ngoài luôn có thể hỏng. Đừng để nó chặn người chơi, nhưng cũng đừng lặng lẽ vứt đi.']},
{id:'bai05', w:5, file:'Bai05_DonRac', name:'Dọn rác bộ nhớ',
 see:['Bảng điểm tạo rác ở mỗi khung hình dù điểm không đổi.','Hàm đếm quân còn sống cũng tạo rác mỗi lần gọi.','Đạn lấy lại từ pool vẫn gọi hàm của lần bắn trước.'],
 hints:['Chỉ cần ghép chuỗi khi nào? Hãy nhớ lại điểm đã hiện lần trước.','`Where` và `ToList` đều tạo object mới. Một vòng `for` có cần gì thêm không?','Khi trả đạn về pool, những gì của lần dùng cũ còn dính lại? Chỉ class `Bullet` mới xoá được event của nó.'],
 why:['Ghép chuỗi là tạo string mới. Chỉ làm khi giá trị thật sự đổi.','Trong hàm chạy mỗi khung hình, vòng `for` thường rẻ hơn LINQ và không tạo rác.','Pool trả lại object cũ nên phải dọn sạch trạng thái, kể cả event.']},
{id:'bai06', w:6, file:'Bai06_BaiBan', name:'Bãi bắn',
 see:['Đạn bay nhanh thì xuyên qua tường mỏng.','Quái ở sau lưng vẫn bị coi là ở phía trước.','Đi chéo nhanh hơn đi thẳng.'],
 hints:['Một bước đi 2 mét mà tường dày 0.2 mét. Kiểm tra ở điểm đến có đủ không? Hãy quét cả đoạn đường bằng `Physics.Raycast`.','`target` là vị trí hay là hướng? Muốn có hướng từ mình tới mục tiêu thì tính thế nào?','Vector (1, 1) dài bao nhiêu? Lưu ý gạt cần nhẹ vẫn phải đi chậm, nên `normalized` chưa đúng. Xem `Vector2.ClampMagnitude`.'],
 why:['Vật đi nhanh thì phải kiểm tra cả quãng đường, không chỉ điểm dừng.','`Dot` so hai hướng, nên phải lấy vị trí mục tiêu trừ vị trí của mình.','Giới hạn độ dài ở mức 1 để đi chéo không nhanh hơn, mà gạt nhẹ vẫn chậm.']},
{id:'bai07', w:7, file:'Bai07_ToMau', name:'Tô màu cả vùng',
 see:['Lưới không vuông thì đọc nhầm ô.','Tô tới mép lưới thì báo lỗi vượt chỉ số.','Số ô đã tô bị đếm nhiều hơn thực tế.','Tô bằng đúng màu đang có thì vòng lặp chạy mãi.'],
 hints:['Các ô xếp lần lượt từng hàng. Xuống một hàng là nhảy qua bao nhiêu ô?','Lưới rộng 3 thì x lớn nhất là mấy?','Một ô có thể được cho vào hàng đợi bởi hai ô hàng xóm. Nên đánh dấu nó lúc nào?','Nếu màu mới bằng màu cũ thì ô đã tô có còn được coi là "chưa tô" không?'],
 why:['Chỉ số của ô là `y * Width + x`.','Chỉ số hợp lệ là từ 0 tới `Width - 1`, nên phải dùng `>=`.','Đánh dấu ngay lúc cho vào hàng đợi, không đợi tới lúc lấy ra.','Màu mới trùng màu cũ thì thoát sớm. Đây là trường hợp biên hay bị quên nhất của bài này.']},
{id:'bai08', w:8, file:'Bai08_LenDienThoai', name:'Lên điện thoại thật',
 see:['Trên điện thoại dài, giao diện bị đẩy ra ngoài màn hình.','Máy để ngôn ngữ tiếng Việt thì quái chạy nhanh gấp mười lần.','Vuốt tắt app trên điện thoại thì mất tiến độ.'],
 hints:['Trục dọc đang chia cho kích thước nào của màn hình?','Tiếng Việt dùng dấu phẩy cho số thập phân. `float.Parse` đang đọc theo quy tắc của máy hay của file?','Trên điện thoại, `OnApplicationQuit` không chắc được gọi. Sự kiện nào báo app bị đưa xuống nền? Bài này chấm bằng `OnApplicationPause`.'],
 why:['x chia cho chiều rộng, y chia cho chiều cao. Màn hình vuông trong Editor che mất lỗi này.','Dữ liệu cho máy đọc thì luôn dùng `CultureInfo.InvariantCulture`.','Lưu khi app xuống nền (`paused` là true), vì hệ điều hành có thể tắt app sau đó mà không báo.']},
{id:'bai09', w:9, file:'Bai09_NhiemVu', name:'Buff và nhiệm vụ',
 see:['Cộng buff rồi gỡ buff thì chỉ số bị hụt đi.','Lên cấp trong lúc có buff thì chỉ số không tăng.','Tắt game lúc rương đang mở thì mất thưởng.','Bấm nhận hai lần thì được thưởng hai lần, và nhiệm vụ chưa xong cũng nhận được.'],
 hints:['Nhân rồi chia với số nguyên có trả về đúng số cũ không? Thử giữ danh sách buff và tính lại từ `Base`.','Animation mất vài giây. Dữ liệu nên được ghi trước hay sau nó?','Lúc `_writeSave` chạy, `Claimed` đã là true chưa? Nếu chưa thì file save ghi gì?','Đặt mọi điều kiện từ chối ở đầu hàm.'],
 why:['Đừng sửa dồn lên kết quả. Giữ giá trị gốc và danh sách buff, cần thì tính lại.','Đổi dữ liệu, lưu, rồi mới diễn. Animation chỉ kể lại chuyện đã xảy ra.','Đánh dấu đã nhận và cộng tiền phải nằm trong cùng một lần lưu.','Đánh dấu trước khi `await` thì lần bấm thứ hai tự bị chặn.']},
{id:'bai10', w:10, file:'Bai10_QuaHangNgay', name:'Review code AI: quà hằng ngày',
 see:['Tối qua nhận quà lúc 20 giờ, sáng nay vào thì chưa nhận được.','Nghỉ một tuần mà chuỗi ngày vẫn tăng tiếp.','Ngày đầu tiên nhận 20 vàng thay vì 10.','Đồng hồ đếm ngược hiện `9:5:3`.'],
 hints:['"Ngày mới" và "đủ 24 giờ" có giống nhau không? Xem `DateTime.Date`.','Chuỗi chỉ tăng khi lần nhận trước là đúng ngày hôm qua.','Sau `Streak++` ở ngày đầu, `Streak` bằng mấy? Phần tử đầu của mảng là số mấy?','Định dạng `:00` luôn in đủ hai chữ số.'],
 why:['Code AI thường đúng cú pháp nhưng hiểu lệch luật. Hãy so từng luật của designer với từng dòng code.','Viết ra ví dụ cụ thể có ngày giờ là cách nhanh nhất để thấy chỗ sai.','Khi chạy thật còn một lỗ hổng nữa: người chơi chỉnh giờ trên máy. Muốn chặn thì phải lấy giờ từ server.']},
];
// Mã hoàn thành: Unity và web cùng tính một công thức (FNV-1a 32 bit) nên không cần mạng.
globalThis.labCode = id => {
  let h = 0x811c9dc5;
  for (const c of id + '|phong-tap') h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(36).toUpperCase().padStart(7, '0');
};
