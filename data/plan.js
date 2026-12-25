// Lộ trình theo tuần. Đừng đổi id của việc đã có, vì tiến độ lưu theo id.
globalThis.PLAN = [
{n:'Dữ liệu và hàm', topics:['ref','clo'], tasks:[
 {id:'w1-work', k:'Ở công ty', x:'Tìm các chỗ AddListener(() => ...) trong vòng lặp và giải thích vì sao đúng hoặc sai.'},
 {id:'w1-game', k:'Trong game của bạn', x:'Viết luật chơi bằng class C# thường, chưa cần Unity.', c:'Xong khi: tạo được bàn chơi, đi một nước, kiểm tra thắng, và chạy được không cần mở scene.'}]},
{n:'Event và vòng đời', topics:['evt','life'], tasks:[
 {id:'w2-work', k:'Ở công ty', x:'Chọn 3 script có += và kiểm tra có -= tương ứng không.'},
 {id:'w2-game', k:'Trong game của bạn', x:'Nút Undo bằng Command và Stack.', c:'Xong khi: hoàn tác được liên tiếp tới đầu ván, và bấm lúc không còn nước đi thì không lỗi.'}]},
{n:'Async và thiết kế class', topics:['async','oop'], tasks:[
 {id:'w3-work', k:'Ở công ty', x:'Mở một popup rồi đóng giữa animation, xem Console có lỗi không.'},
 {id:'w3-game', k:'Trong game của bạn', x:'Hệ thống popup có hàng đợi.', c:'Xong khi: gọi 3 popup cùng lúc thì hiện lần lượt, đóng giữa chừng không lỗi, mở lại không kẹt.'}]},
{n:'Dữ liệu lưu trữ và cú pháp', topics:['data','lin'], tasks:[
 {id:'w4-work', k:'Ở công ty', x:'Tìm hiểu project load và release asset ở đâu.'},
 {id:'w4-game', k:'Trong game của bạn', x:'File save có số version.', c:'Xong khi: đọc được save của version cũ, và file save hỏng thì game vẫn mở được.'}]},
{n:'Hiệu năng', topics:['gc','perf'], tasks:[
 {id:'w5-work', k:'Ở công ty', x:'Dùng Profiler xem GC Alloc của một màn hình thật.'},
 {id:'w5-game', k:'Trong game của bạn', x:'Object pool cho hiệu ứng, đo trước và sau.', c:'Xong khi: ghi lại được GC Alloc mỗi frame ở hai bản, đo trên cùng một thao tác.'}]},
{n:'Physics, kiến trúc, toán', topics:['phys','arch','math'], tasks:[
 {id:'w6-work', k:'Ở công ty', x:'Đọc một hệ thống chưa từng đụng tới và vẽ lại sơ đồ các class chính.'},
 {id:'w6-game', k:'Trong game của bạn', x:'Hoàn thiện 10 màn và build ra máy thật.', c:'Xong khi: một người khác chơi được từ đầu tới cuối mà bạn không phải giải thích.'}]},
{n:'Thuật toán và debug', topics:['algo','dbg'], tasks:[
 {id:'w7-work', k:'Ở công ty', x:'Với bug tiếp theo, viết ra 3 giả thuyết và cách kiểm từng cái trước khi sửa.'},
 {id:'w7-game', k:'Trong game của bạn', x:'Thêm nút gợi ý nước đi.', c:'Xong khi: gợi ý luôn là nước đi hợp lệ, và báo rõ khi không còn nước nào.'}]},
{n:'Mobile và phát hành', topics:['mob'], tasks:[
 {id:'w8-work', k:'Ở công ty', x:'Xem log của game trên máy Android thật bằng adb logcat.'},
 {id:'w8-game', k:'Trong game của bạn', x:'Hoàn thiện bản mobile.', c:'Xong khi: nút không bị tai thỏ che, vuốt tắt app giữa ván rồi mở lại vẫn còn tiến độ.'}]}
];
