TOPIC({id:'perf', n:'UI và tối ưu', th:[
 'Một phần tử UI thay đổi có thể khiến cả Canvas phải dựng lại mesh và gộp batch. Tách phần hay đổi ra sub-canvas.',
 'Tắt `Raycast Target` ở ảnh và chữ không cần bấm để giảm việc kiểm tra input.',
 'Lực và Rigidbody xử lý ở `FixedUpdate`. Input dạng bấm một lần đọc ở `Update`, vì `FixedUpdate` có thể bỏ lỡ frame đó.',
 'Object sinh và huỷ liên tục (đạn, hiệu ứng) nên dùng pool. Nhớ reset trạng thái khi lấy ra dùng lại.',
 'Đo bằng Profiler trước khi tối ưu, và đo trên máy thật.',
 '`Frame Debugger` cho xem từng lệnh vẽ của một frame và lý do không gộp được batch.',
 'Texture không nén RGBA32 tốn 4 byte mỗi pixel: 2048 × 2048 là 16 MB. Trên mobile nên dùng ASTC.',
 '`Animator` trên UI làm Canvas dựng lại liên tục kể cả khi giá trị không đổi. Hiệu ứng ngắn nên dùng tween.'],
ex:[
{n:'Ẩn popup bằng CanvasGroup', bad:R`group.alpha = 0f; // vẫn chặn bấm`, good:R`group.alpha = 0f;
group.interactable = false;
group.blocksRaycasts = false;`, e:'Popup ẩn lâu thì nên tắt hẳn component Canvas hoặc `SetActive(false)` để không tốn chi phí vẽ.'}
],
qs:[
{id:'p1',q:'Một text đếm giờ nằm chung Canvas lớn, đổi liên tục. Xử lý thế nào?',a:['Đặt text trong sub-canvas riêng','Tăng Sorting Order của Canvas lớn','Chuyển code đổi text sang LateUpdate','Tắt rồi bật lại Canvas sau mỗi giây'],e:'Sub-canvas cô lập việc dựng lại mesh, nên phần UI còn lại không phải làm lại.'},
{id:'p2',q:'Đọc Input.GetKeyDown trong FixedUpdate có vấn đề gì?',a:['Có thể bỏ lỡ hoặc nhận trùng lần bấm','Không vấn đề gì, hai hàm chạy cùng nhịp','Lỗi khi chạy, Input chỉ dùng được ở Update','Input luôn bị trễ đúng một giây so với lúc bấm'],e:'`GetKeyDown` chỉ đúng trong một frame, còn `FixedUpdate` có thể chạy 0, 1 hoặc nhiều lần trong frame đó. Đọc input ở `Update`, lưu lại, rồi áp lực ở `FixedUpdate`.'},
{id:'p3',q:'Lấy viên đạn từ pool ra, đôi khi nó bay lệch hướng. Nghi điều gì trước?',a:['Chưa reset velocity và trạng thái cũ','Pool quá nhỏ nên phải tạo thêm đạn mới','Awake chạy lại và ghi đè hướng bay mới','GC đã dọn mất một phần của viên đạn đó'],e:'Object trong pool giữ nguyên trạng thái lần dùng trước. `Awake` và `Start` không chạy lại, nên phải reset khi lấy ra.'},
{id:'p4',q:'Game bị giật trên máy yếu. Làm gì đầu tiên?',a:['Mở Profiler đo trên máy thật','Đổi hết sang object pool','Giảm chất lượng ảnh','Thay LINQ bằng for ở mọi nơi'],e:'Nguyên nhân có thể là CPU, GPU, GC hoặc load asset. Đo rồi mới sửa đúng chỗ.'},
{id:'p5',q:'Vì sao nhân với Time.deltaTime?',c:R`transform.position += Vector3.right * speed * Time.deltaTime;`,a:['Để tốc độ như nhau dù FPS khác nhau','Để chuyển động nhanh hơn trên máy yếu','Để vị trí luôn khớp với bước của physics','Để tránh tạo Vector3 mới trên heap mỗi frame'],e:'`deltaTime` là số giây của frame vừa qua, nên `speed` có nghĩa là đơn vị mỗi giây. Thiếu nó thì máy 120 FPS chạy nhanh gấp đôi máy 60 FPS.'},
{id:'p6',q:'Gộp nhiều icon UI vào một Sprite Atlas để làm gì?',a:['Dùng chung texture nên gộp được draw call','Tăng độ phân giải nên ảnh hiển thị nét hơn','Giúp ảnh tự co giãn theo tỉ lệ màn hình','Giảm số lần Canvas phải tính lại layout'],e:'Các ảnh cùng texture và material, không bị phần tử khác chen giữa, thì vẽ được trong một lần.'},
{id:'p7',q:'CanvasGroup.alpha = 0 thì popup còn chặn bấm không?',a:['Còn, phải tắt cả blocksRaycasts','Không, alpha bằng 0 là tự bỏ qua bấm','Chỉ chặn khi popup có component Button','Chỉ chặn khi chạy thử trong Editor'],e:'Trong suốt không có nghĩa là không nhận bấm. Lỗi hay gặp: popup vô hình phủ màn hình làm mọi nút bên dưới "liệt".'},
{id:'p8',q:'Overdraw là gì?',a:['Một pixel bị vẽ nhiều lần do các lớp chồng nhau','Các vật nằm ngoài màn hình vẫn được gửi đi vẽ','Một object bị gọi hàm Update nhiều lần mỗi frame','Texture có độ phân giải cao hơn kích thước hiển thị'],e:'Nhiều ảnh trong suốt chồng nhau (panel, hiệu ứng, particle) rất tốn GPU trên mobile. Giảm số lớp phủ toàn màn hình.'},
{id:'p9',q:'Danh sách 1000 dòng trong ScrollRect bị giật. Cách tốt nhất?',a:['Chỉ tạo đủ dòng đang thấy và tái sử dụng khi cuộn','Dùng nhiều Layout Group lồng nhau để tự chia dòng','Tạo sẵn cả 1000 dòng trong Awake để khỏi tạo lúc cuộn','Bật tắt SetActive cho cả 1000 dòng ở mỗi frame khi cuộn'],e:'Gọi là danh sách ảo hoá, hay recycling scroll view. Nó giảm cả thời gian tạo, bộ nhớ và chi phí dựng lại Canvas.'},
{id:'p10',q:'Game đạt 60 FPS thì mỗi frame có bao nhiêu mili giây? (làm tròn số nguyên gần nhất)',o:'17',e:'1000 / 60 là khoảng 16.67 ms. Toàn bộ code, physics và render của một frame phải xong trong khoảng đó.'},
{id:'p11',q:'Ảnh 1024 × 1024, RGBA32, không nén, không mipmap. Tốn bao nhiêu MB bộ nhớ? (gõ một số)',o:'4',e:'1024 × 1024 × 4 byte = 4 MB. Kích thước file PNG trên ổ đĩa không nói lên bộ nhớ lúc chạy.'},
{id:'p12',q:'Muốn biết vì sao hai icon không được vẽ chung một lần, mở công cụ nào?',a:['Frame Debugger, xem từng lệnh vẽ','Console, lọc các dòng cảnh báo','Animator, xem các trạng thái','Package Manager, xem phiên bản'],e:'Frame Debugger cho biết lý do ngắt batch: khác texture, khác material, hoặc có phần tử khác chen giữa.'},
{id:'p13',q:'Vì sao nên hạn chế lồng nhiều Layout Group và Content Size Fitter?',a:['Một thay đổi nhỏ có thể kéo theo tính lại nhiều tầng','Chúng làm texture của mọi ảnh con bị nhân đôi','Chúng chỉ chạy đúng trên màn hình tỉ lệ 16:9','Chúng khiến mọi nút con không nhận được bấm'],e:'Danh sách ít thay đổi có thể tắt Layout Group sau khi xếp xong, hoặc tự tính vị trí.'}
]});
