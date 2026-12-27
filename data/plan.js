// Lộ trình. Mỗi tuần: đọc lý thuyết, làm câu hỏi, một bài thực hành nhỏ (doing), tự giải thích (ask).
// doing: g = mục đích, how = việc cần làm và cách thử, hints = câu hỏi gợi mở (ẩn sẵn), c = khi nào là xong.
// Đề chỉ nói cần làm gì và phải thấy gì. Không đưa code hay lời giải, để người học tự nghĩ.
// Đừng đổi id đã có, vì tiến độ lưu theo id.
globalThis.PLAN = [
{n:'Dữ liệu và hàm', topics:['ref','clo'], goal:'Đoán đúng kết quả của một phép gán hoặc một lambda trước khi chạy.',
 doing:{id:'p1-do', x:'Phòng thí nghiệm copy và closure', g:'Kiểm tra xem bạn có đoán đúng khi nào dữ liệu bên ngoài bị đổi, và lambda nhớ cái gì.',
  how:[
  '**Chuẩn bị:** một struct và một class, mỗi cái chỉ cần một field `Hp`, và một `List<int>`.',
  '**Phần 1, copy:** viết 3 hàm, mỗi hàm nhận một thứ ở trên. Trong hàm làm 2 việc theo thứ tự: sửa nội dung của tham số, rồi gán tham số sang một object mới có giá trị khác hẳn.',
  'Gọi cả 3 hàm rồi in lại biến ở bên ngoài. **Ghi 3 dự đoán ra giấy trước khi bấm Play.**',
  'Thêm `ref` vào cả 3 hàm. Đoán lại, rồi chạy lại.',
  '**Phần 2, closure:** đặt 5 nút lên Canvas, dùng vòng lặp `for` để gắn việc cho từng nút: bấm nút nào thì in số thứ tự của nút đó. Lần đầu dùng thẳng biến đếm trong lambda, xem kết quả, rồi sửa cho đúng.'],
  hints:[
  'Đoán sai ở phần 1 thì vẽ ra giấy: biến bên ngoài và tham số là hai ô riêng, mỗi ô đang chứa gì, trỏ tới đâu?',
  'Ở phần 2, cả 5 lambda đang dùng chung mấy biến?'],
  c:'Đoán đúng cả hai lượt của phần 1, và nói được vì sao bản sai của phần 2 nút nào cũng in ra 5.'},
 ask:{id:'p1-ask', list:['Vì sao sửa e.Hp thì bên ngoài thấy, còn e = null thì không?','Lambda giữ biến hay giữ giá trị?','Khi nào cần dùng ref?']}},
{n:'Event và vòng đời', topics:['evt','life'], goal:'Đăng ký và gỡ event không bao giờ bị trùng hoặc bị sót.',
 doing:{id:'p2-do', x:'Thanh máu nghe event', g:'Tự thấy thứ tự vòng đời, và làm một thanh máu không bị cập nhật trùng.',
  how:[
  '**Phần 1, vòng đời:** một script in log ở `Awake`, `OnEnable`, `Start`, `OnDisable`, `OnDestroy`. Đoán thứ tự, rồi thử: Play, tắt object, bật lại, xoá object.',
  '**Phần 2, dữ liệu:** class `Health` giữ máu, có hàm trừ máu và phát event `OnChanged`. Class này không được biết tới UI.',
  '**Phần 2, hiển thị:** một thanh máu nằm trên object riêng, nghe event đó rồi cập nhật. Mỗi lần cập nhật in một dòng log để đếm.',
  '**Thử phá:** bật tắt thanh máu 3 lần rồi trừ máu một lần, đếm số dòng log. Sau đó tắt thanh máu, trừ máu, bật lại: số hiện ra có đúng không?'],
  hints:[
  'Log ra nhiều dòng cho một lần trừ máu: mỗi lần đăng ký đã có một lần gỡ tương ứng chưa?',
  'Bật lại mà hiện số cũ: event đã phát lúc thanh máu đang tắt, vậy lấy số hiện tại ở đâu?'],
  c:'Mỗi lần trừ máu chỉ có một dòng log dù đã bật tắt bao nhiêu lần, và vừa bật lên là thanh máu hiện đúng số.'},
 ask:{id:'p2-ask', list:['Vì sao đăng ký ở OnEnable và gỡ ở OnDisable?','Vì sao -= với lambda không gỡ được?','Vì sao ?. nguy hiểm với object của Unity?']}},
{n:'Async và thiết kế class', topics:['async','oop'], goal:'Viết code chờ đợi mà không lỗi khi người chơi thoát giữa chừng.',
 doing:{id:'p3-do', x:'Popup tải dữ liệu giả', g:'Làm một popup chờ dữ liệu mà người chơi bấm lung tung cũng không hỏng.',
  how:[
  'Một nút **Mở**, một popup có nút **Đóng** và một nút **Nhận**.',
  'Mở popup thì hiện "Đang tải", 2 giây sau mới hiện nội dung. Dùng async để chờ, chưa cần mạng thật.',
  'Bấm **Nhận** thì chờ thêm 1 giây rồi cộng 10 vàng và in log. Trong lúc chờ không được nhận lần nữa.',
  '**Thử phá:** đóng khi đang tải; đóng rồi mở lại ngay; bấm Nhận hai lần thật nhanh; xoá object popup khi đang chờ; cho phần chờ của nút Nhận ném lỗi.',
  'Ghi lại cách phá nào gây lỗi, đoán nguyên nhân, rồi mới sửa.'],
  hints:[
  'Đóng popup rồi thì lần tải cũ có tự dừng không? Ai báo cho nó dừng?',
  'Nếu lỗi xảy ra giữa chừng, dòng mở khoá nút có còn được chạy không?'],
  c:'Cả 5 cách phá đều không làm nút bị kẹt, không cộng vàng hai lần, và Console không có lỗi ngoài lỗi bạn cố tình ném.'},
 ask:{id:'p3-ask', list:['SetActive(false) ảnh hưởng coroutine và async khác nhau thế nào?','Vì sao mở khoá nút phải đặt trong finally?','Khi nào chọn interface, khi nào chọn abstract class?']}},
{n:'Dữ liệu và cú pháp', topics:['data','lin'], goal:'Phân biệt dữ liệu gốc với dữ liệu lúc chơi, và lưu chúng an toàn.',
 doing:{id:'p4-do', x:'Quái từ ScriptableObject và file save', g:'Tách dữ liệu gốc khỏi dữ liệu lúc chơi, và làm file save chịu được thay đổi.',
  how:[
  '**Phần 1, quái:** một ScriptableObject chứa tên và máu tối đa. Sinh 3 con quái dùng chung nó, rồi đánh một con.',
  'Kiểm tra: hai con kia còn đầy máu, và sau khi tắt Play thì số trong asset không đổi.',
  '**Phần 2, save:** lưu số vàng và số `version` ra file JSON, bật lại game thì đọc lên. Giữ lại một bản copy của file này.',
  'Thêm field `gem`, người chơi cũ được tặng 5 gem. Tăng version, rồi đọc file cũ vừa giữ.',
  '**Thử phá:** xoá file save; mở file ra xoá bớt một nửa nội dung. Game vẫn phải vào được.'],
  hints:[
  'Máu hiện tại của từng con đang nằm ở đâu: trong asset dùng chung hay trong chính con quái đó?',
  'File hỏng mà game lưu đè ngay lên thì người chơi còn cơ hội cứu dữ liệu không?'],
  c:'File cũ đọc được và có đủ 5 gem. File hỏng không làm game dừng, và vẫn còn một bản để cứu.'},
 ask:{id:'p4-ask', list:['Vì sao đổi giá trị mặc định trong code mà prefab không đổi?','LINQ chạy lúc nào, và vì sao nên gọi ToList một lần?','Save cũ gặp field mới thì chuyện gì xảy ra?']}},
{n:'Hiệu năng', topics:['gc','perf'], goal:'Đo trước, sửa sau, và chứng minh được là đã nhanh hơn.',
 doing:{id:'p5-do', x:'Tự gây rác rồi dọn', g:'Tập đo trước rồi mới sửa, và chứng minh bằng số.',
  how:[
  'Viết một `Update` cố tình tệ, mỗi frame làm 3 việc: ghép chuỗi điểm số, dùng LINQ lọc danh sách 500 phần tử, và gán text lên UI.',
  'Mở Profiler, tìm đúng dòng `Update` của bạn. Ghi lại GC Alloc và thời gian mỗi frame.',
  'Đoán xem việc nào sinh rác nhiều nhất, rồi tắt từng việc một để kiểm tra.',
  'Sửa từng việc, **mỗi lần chỉ sửa một thứ rồi đo lại**. Màn hình vẫn phải hiện đúng như trước.',
  'Lập bảng: việc gì, trước khi sửa, sau khi sửa.'],
  hints:[
  'Điểm số không đổi thì frame này có cần ghép lại chuỗi không?',
  'Kết quả lọc có thể ghi vào một List dùng lại nhiều lần không?'],
  c:'Có bảng số trước và sau. GC Alloc của Update về 0 ở những frame không có gì thay đổi.'},
 ask:{id:'p5-ask', list:['Ba nguồn sinh rác hay gặp trong Update là gì?','Vì sao đổi một dòng chữ có thể làm cả Canvas tính lại?','Lấy object từ pool ra cần làm gì trước khi dùng?']}},
{n:'Physics, toán, pattern', topics:['phys','arch','math'], goal:'Ghép được chuyển động, va chạm và thiết kế class trong một cảnh nhỏ.',
 doing:{id:'p6-do', x:'Bãi tập bắn', g:'Ghép chuyển động, va chạm và thiết kế class trong một cảnh nhỏ.',
  how:[
  '**Súng:** có 2 kiểu bắn, ví dụ một viên và chùm 3 viên. Bấm phím để đổi lúc đang chơi. Dùng Strategy.',
  '**Đạn:** lấy từ pool và trả về khi trúng hoặc bay quá lâu. Đặt một bức tường mỏng, cho đạn bay thật nhanh, không viên nào được xuyên qua.',
  '**Bia:** khi trúng, in "trước" hoặc "sau" tuỳ người bắn đứng phía nào của bia. Dùng Dot.',
  '**Thử phá:** bắn liên tục 30 giây xem số object có tăng mãi không, và viên đạn lấy lại từ pool có bay lệch không.',
  'Cuối cùng thêm kiểu bắn thứ ba.'],
  hints:[
  'Giữa hai lần tính physics, viên đạn đi được bao xa so với độ dày bức tường?',
  'Viên đạn vừa trả về pool còn giữ lại những gì của lần bắn trước?',
  'Dot cần hai hướng: hướng mặt của bia, và hướng từ đâu tới đâu?'],
  c:'Thêm kiểu bắn thứ ba mà không phải sửa class súng, và đạn không xuyên tường.'},
 ask:{id:'p6-ask', list:['Vì sao đạn nhanh lại xuyên tường?','Vì sao phải nhân với deltaTime?','Command, Strategy và State khác nhau ở mục đích nào?']}},
{n:'Thuật toán và debug', topics:['algo','dbg'], goal:'Tìm lỗi bằng bằng chứng, không bằng đoán.',
 doing:{id:'p7-do', x:'Lưới tô màu', g:'Tự viết BFS, rồi tập tìm lỗi bằng bằng chứng.',
  how:[
  '**Phần 1, tô màu:** lưới 8 x 8 ô, 4 màu ngẫu nhiên. Bấm một ô thì cả vùng cùng màu dính liền với nó (trên, dưới, trái, phải) đổi sang màu đang chọn. Dùng BFS.',
  'Thử các trường hợp dễ sai: ô ở góc, vùng chỉ có một ô, chọn đúng màu ô đang có.',
  '**Phần 2, tìm lỗi:** lưu lại bản đang chạy đúng, rồi nhờ bạn bè hoặc AI cài một lỗi vào code mà không nói cho bạn.',
  'Ghi ra ít nhất 2 giả thuyết trước khi sửa. Dùng breakpoint hoặc log để loại từng cái. Không so với bản cũ cho tới khi tìm xong.'],
  hints:[
  'Game bị treo khi bấm: có ô nào được đưa vào hàng đợi nhiều lần không?',
  'Chọn trường hợp nhỏ nhất còn thấy lỗi, rồi đi từng bước từ ô được bấm.'],
  c:'Chỉ ra đúng dòng lỗi, giải thích được nó gây ra triệu chứng thế nào, và có ghi lại giả thuyết đã loại.'},
 ask:{id:'p7-ask', list:['Vì sao BFS tìm được đường ngắn nhất?','Quên đánh dấu ô đã thăm thì sao?','Nhìn stack trace thì đọc dòng nào trước?']}},
{n:'Mobile và build', topics:['mob'], goal:'Đưa được một cảnh chạy đúng lên máy thật.',
 doing:{id:'p8-do', x:'Đưa một bài cũ lên điện thoại', g:'Gặp và xử lý những thứ chỉ xảy ra trên máy thật.',
  how:[
  'Chọn lưới tô màu hoặc bãi tập bắn, build **Development Build** rồi cài lên máy Android.',
  'Đưa các nút vào trong safe area. Thử máy có tai thỏ, hoặc dùng Device Simulator.',
  'Lưu trạng thái đang chơi khi app bị đưa xuống nền, mở lại thì khôi phục.',
  'Thêm một nút cố tình ném exception. Bấm nó trên máy, rồi tìm lỗi đó bằng `adb logcat`.',
  '**Thử phá:** về màn hình chính rồi vuốt tắt app, có cuộc gọi tới, tắt màn hình khi đang chơi.'],
  hints:[
  'Khi app bị vuốt tắt, hàm nào chắc chắn đã được gọi trước đó?',
  'Log quá nhiều thì lọc theo tag `Unity`.'],
  c:'Vuốt tắt app rồi mở lại vẫn còn trạng thái, và chỉ ra được tên lỗi trong log của máy.'},
 ask:{id:'p8-ask', list:['Vì sao không chỉ lưu game ở OnApplicationQuit?','Vì sao code chạy ở Editor lại mất trong bản IL2CPP?','Vì sao phải dùng InvariantCulture khi đọc số?']}},
{n:'Thiết kế hệ thống', topics:['sys','pat'], goal:'Nghĩ xong thiết kế trên giấy trước khi viết code.',
 doing:{id:'p9-do', x:'Hệ thống nhiệm vụ nhỏ', g:'Thiết kế trên giấy trước, rồi làm một hệ thống dễ mở rộng.',
  how:[
  '**Trên giấy, nửa trang:** có những class nào, ai giữ dữ liệu, lưu lúc nào, bị tắt giữa chừng thì sao. Xong mới mở Unity.',
  'Làm 3 nhiệm vụ đọc từ config, ví dụ diệt 5 quái, nhặt 10 vàng, thắng 1 ván. Dùng nút bấm để giả làm các việc đó.',
  'Tiến độ tăng nhờ event. Nút "diệt quái" không được biết là có hệ thống nhiệm vụ.',
  'Đủ tiến độ thì hiện nút **Nhận**: cộng quà và chạy một animation ngắn. Mỗi nhiệm vụ chỉ nhận một lần.',
  '**Thử phá:** tắt Play ngay lúc animation đang chạy rồi mở lại; bấm Nhận hai lần thật nhanh.',
  'So với tờ giấy ban đầu: chỗ nào phải đổi, vì sao?'],
  hints:[
  'Nếu app tắt ngay sau dòng này thì trong file save đang có gì? Hỏi câu đó cho từng dòng của hàm nhận quà.',
  'Phải sửa code mới thêm được nhiệm vụ: thông tin nào đáng ra phải nằm trong config?'],
  c:'Thêm nhiệm vụ thứ tư cùng loại chỉ bằng config. Tắt app lúc nhận quà không mất quà và không nhận được hai lần.'},
 ask:{id:'p9-ask', list:['Config, State, Logic, View khác nhau thế nào?','Vì sao logic không nên biết tới UI?','Khi nào thì không nên dùng pattern?']}},
{n:'Review code AI', topics:['rev'], goal:'Tìm ra lỗi trong code trông có vẻ ổn.',
 doing:{id:'p10-do', x:'Nhờ AI viết, bạn làm người review', g:'Tập đọc code AI như một người review, không tin chỉ vì nó chạy được.',
  how:[
  'Nhờ AI viết một popup nhận quà có đếm ngược. Chỉ mô tả một hai câu như bình thường.',
  'Đọc code trước khi chạy. Dùng danh sách trong phần lý thuyết, ghi lại từng lỗi: dòng nào, khi nào xảy ra, hậu quả gì. **Chưa hỏi lại AI.**',
  'Chạy thử để kiểm tra từng lỗi bạn đã ghi: cái nào có thật, cái nào bạn nghĩ nhầm?',
  'Viết lại yêu cầu, nói rõ những điều lần đầu bạn bỏ sót. Mở một cuộc trò chuyện mới, gửi yêu cầu này rồi review lại.',
  'So sánh hai bản: lỗi nào mất, lỗi nào còn?'],
  hints:[
  'Thử nghĩ về: đóng popup khi đang đếm, đổi giờ trên máy, bấm hai lần, mở lại lần hai.',
  'Gặp hàm lạ thì tra tài liệu Unity xem nó có thật không.'],
  c:'Giải thích được từng dòng bạn giữ lại, và biết yêu cầu lần hai rõ hơn ở điểm nào.'},
 ask:{id:'p10-ask', list:['Năm trường hợp biên bạn luôn thử là gì?','Vì sao try/catch rỗng nguy hiểm hơn là để lỗi hiện ra?','Dấu hiệu nào cho thấy AI bịa ra một hàm?']}}
];
