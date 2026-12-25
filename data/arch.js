TOPIC({id:'arch', n:'Pattern và kiến trúc', th:[
 '**Observer** (event): nơi phát không cần biết ai nghe. Hợp để UI cập nhật theo gameplay.',
 '**State**: mỗi trạng thái một class, thay cho nhiều biến bool chồng chéo. **Strategy**: thay được cách làm (kiểu bắn, kiểu di chuyển) mà không sửa nơi dùng.',
 '**Command**: gói một hành động thành object có `Execute` và `Undo`, hợp để làm nút hoàn tác.',
 '**Singleton** tiện nhưng tạo phụ thuộc ngầm, khó test và khó kiểm soát thứ tự khởi tạo. **Dependency Injection** đưa phụ thuộc từ ngoài vào, nên thấy rõ và thay được.',
 'Tách luật chơi thành class C# thường, `MonoBehaviour` chỉ lo hiển thị và input. Khi đó test được mà không cần mở scene.'],
qs:[
{id:'k1',q:'Làm nút Undo cho game giải đố, pattern nào hợp nhất?',a:['Command','Singleton','Factory','Observer'],e:'Mỗi nước đi là một object có `Execute()` và `Undo()`, cất vào `Stack`. Bấm hoàn tác thì lấy ra và gọi `Undo()`.'},
{id:'k2',q:'Quái có isIdle, isChasing, isAttacking, isStunned và hay bị lỗi hai cái cùng true. Nên đổi sang gì?',a:['State machine','Thêm nhiều if hơn','Object pool','Singleton'],e:'State machine đảm bảo tại một thời điểm chỉ có một trạng thái. Logic vào và ra trạng thái cũng có chỗ rõ ràng.'},
{id:'k3',q:'Nhược điểm chính của Singleton là gì?',a:['Phụ thuộc ngầm, khó test và khó thay thế','Chạy chậm hơn class thường nhiều','Không dùng được với MonoBehaviour','Không lưu được dữ liệu'],e:'Class nào cũng có thể gọi `GameManager.Instance`, nên nhìn từ ngoài không biết nó phụ thuộc gì. Dùng ít và cho những thứ thực sự toàn cục.'},
{id:'k4',q:'Player chết thì UI, âm thanh và thành tựu đều phải phản ứng. Cách nào ít ràng buộc nhất?',a:['Player phát event, các hệ thống tự đăng ký','Player gọi lần lượt từng hệ thống','Mỗi hệ thống kiểm tra máu trong Update','Gộp tất cả vào class Player'],e:'Thêm hệ thống mới không phải sửa `Player`. Đánh đổi là khó lần theo luồng chạy hơn, nên đặt tên event rõ ràng.'},
{id:'k5',q:'Vì sao nên tách luật tính điểm ra khỏi MonoBehaviour?',a:['Test được bằng code mà không cần mở scene','MonoBehaviour không tính toán được','Class thường chạy trên GPU','Để giảm số draw call'],e:'Class C# thường tạo bằng `new`, đưa dữ liệu vào và kiểm tra kết quả ngay. Nó cũng dễ dùng lại khi đổi giao diện.'},
{id:'k6',q:'Dependency Injection là gì?',c:R`class Shop
{
    readonly IWallet _wallet;
    public Shop(IWallet wallet) { _wallet = wallet; }
}`,a:['Đưa phụ thuộc từ ngoài vào thay vì tự tạo bên trong','Tự động tạo singleton cho mọi class','Kế thừa từ interface','Load class từ Addressables'],e:'`Shop` không biết ví thật hay ví giả, nên test được bằng ví giả. Các thư viện như VContainer hay Zenject chỉ tự động hoá việc đưa vào này.'},
{id:'k7',q:'Súng có nhiều kiểu bắn (đơn, chùm, laser), đổi được lúc chơi. Pattern nào?',a:['Strategy','Command','Singleton','Observer'],e:'Mỗi kiểu bắn là một class cài `IFireMode`. Súng chỉ gọi `_mode.Fire()`, thêm kiểu mới không cần sửa súng.'},
{id:'k8',q:'Class Player dài 2000 dòng, lo cả input, máu, âm thanh, UI và lưu game. Vi phạm nguyên tắc nào rõ nhất?',a:['Single Responsibility','Liskov Substitution','Interface Segregation','Dependency Inversion'],e:'Mỗi class nên chỉ có một lý do để thay đổi. Trong Unity, tách thành `PlayerHealth`, `PlayerInput`, `PlayerAudio`.'}
]});
