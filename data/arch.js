TOPIC({id:'arch', n:'Pattern và kiến trúc', th:[
 '**Observer** (event): nơi phát không cần biết ai nghe. Hợp để UI cập nhật theo gameplay.',
 '**State**: mỗi trạng thái một class, thay cho nhiều biến bool chồng chéo. **Strategy**: thay được cách làm (kiểu bắn, kiểu di chuyển) mà không sửa nơi dùng.',
 '**Command**: gói một hành động thành object có `Execute` và `Undo`, hợp để làm nút hoàn tác.',
 '**Singleton** tiện nhưng tạo phụ thuộc ngầm, khó test và khó kiểm soát thứ tự khởi tạo. **Dependency Injection** đưa phụ thuộc từ ngoài vào, nên thấy rõ và thay được.',
 'Tách luật chơi thành class C# thường, `MonoBehaviour` chỉ lo hiển thị và input. Khi đó test được mà không cần mở scene.',
 '**Factory** gom việc tạo object vào một chỗ. Sau này đổi từ `Instantiate` sang pool thì chỉ sửa một nơi.',
 'Tách UI theo kiểu MVP: View chỉ hiển thị và báo sự kiện bấm, Presenter quyết định, Model giữ dữ liệu.',
 'Đừng dùng pattern chỉ vì biết nó. Bắt đầu đơn giản, tách ra khi thấy code lặp lại hoặc khó sửa thật.'],
ex:[
{n:'Undo bằng Command', bad:R`void Move(int from, int to)
{
    board.Move(from, to); // không biết đường quay lại
}`, good:R`interface ICommand
{
    void Execute();
    void Undo();
}

class MoveCommand : ICommand
{
    readonly Board _b;
    readonly int _from, _to;
    public MoveCommand(Board b, int from, int to)
    {
        _b = b;
        _from = from;
        _to = to;
    }

    public void Execute() => _b.Move(_from, _to);
    public void Undo() => _b.Move(_to, _from);
}

void Do(ICommand c)
{
    c.Execute();
    _history.Push(c);
}

void UndoLast()
{
    if (_history.Count > 0)
        _history.Pop().Undo();
}`, e:'Nếu nước đi còn ăn quân hoặc cộng điểm, command phải nhớ cả những thay đổi đó để hoàn tác.'}
],
qs:[
{id:'k1',q:'Làm nút Undo cho game giải đố, pattern nào hợp nhất?',a:['Command','Singleton','Factory','Observer'],e:'Mỗi nước đi là một object có `Execute()` và `Undo()`, cất vào `Stack`. Bấm hoàn tác thì lấy ra và gọi `Undo()`.'},
{id:'k2',q:'Quái có isIdle, isChasing, isAttacking, isStunned và hay bị lỗi hai cái cùng true. Nên đổi sang gì?',a:['State machine','Thêm nhiều if hơn','Object pool','Singleton'],e:'State machine đảm bảo tại một thời điểm chỉ có một trạng thái. Logic vào và ra trạng thái cũng có chỗ rõ ràng.'},
{id:'k3',q:'Nhược điểm chính của Singleton là gì?',a:['Phụ thuộc ngầm, khó test và khó thay thế','Chạy chậm hơn class thường rất nhiều lần','Không dùng được chung với MonoBehaviour','Không giữ được dữ liệu khi chuyển scene'],e:'Class nào cũng có thể gọi `GameManager.Instance`, nên nhìn từ ngoài không biết nó phụ thuộc gì. Dùng ít và cho những thứ thực sự toàn cục.'},
{id:'k4',q:'Player chết thì UI, âm thanh và thành tựu đều phải phản ứng. Cách nào ít ràng buộc nhất?',a:['Player phát event, các hệ thống tự đăng ký','Player gọi lần lượt từng hệ thống','Mỗi hệ thống kiểm tra máu trong Update','Gộp tất cả vào class Player'],e:'Thêm hệ thống mới không phải sửa `Player`. Đánh đổi là khó lần theo luồng chạy hơn, nên đặt tên event rõ ràng.'},
{id:'k5',q:'Vì sao nên tách luật tính điểm ra khỏi MonoBehaviour?',a:['Test được bằng code mà không cần mở scene','MonoBehaviour không cộng trừ được số lớn','Class thường tự động chạy ở một thread riêng','Class thường không cần GC dọn khi không dùng nữa'],e:'Class C# thường tạo bằng `new`, đưa dữ liệu vào và kiểm tra kết quả ngay. Nó cũng dễ dùng lại khi đổi giao diện.'},
{id:'k6',q:'Dependency Injection là gì?',c:R`class Shop
{
    readonly IWallet _wallet;
    public Shop(IWallet wallet)
    {
        _wallet = wallet;
    }
}`,a:['Đưa phụ thuộc từ ngoài vào thay vì tự tạo bên trong','Tự động biến mọi class trong game thành singleton','Cho class con dùng lại toàn bộ code của class cha','Tìm object cần dùng trong scene bằng tên của nó'],e:'`Shop` không biết ví thật hay ví giả, nên test được bằng ví giả. Các thư viện như VContainer hay Zenject chỉ tự động hoá việc đưa vào này.'},
{id:'k7',q:'Súng có nhiều kiểu bắn (đơn, chùm, laser), đổi được lúc chơi. Pattern nào?',a:['Strategy','Command','Singleton','Observer'],e:'Mỗi kiểu bắn là một class cài `IFireMode`. Súng chỉ gọi `_mode.Fire()`, thêm kiểu mới không cần sửa súng.'},
{id:'k8',q:'Class Player dài 2000 dòng, lo cả input, máu, âm thanh, UI và lưu game. Vi phạm nguyên tắc nào rõ nhất?',a:['Single Responsibility','Liskov Substitution','Interface Segregation','Dependency Inversion'],e:'Mỗi class nên chỉ có một lý do để thay đổi. Trong Unity, tách thành `PlayerHealth`, `PlayerInput`, `PlayerAudio`.'},
{id:'k9',q:'Đoạn này in ra gì?',c:R`int hp = 10;
var undo = new Stack<Action>();
void Change(int d)
{
    hp += d;
    undo.Push(() => hp -= d);
}

Change(5);
Change(-3);
undo.Pop()();
Console.WriteLine(hp);`,o:'15',e:'10 + 5 - 3 = 12, hoàn tác bước cuối thì cộng lại 3 thành 15. Mỗi lần gọi `Change` có một `d` riêng nên lambda nhớ đúng giá trị.'},
{id:'k10',q:'Trong mô hình MVP, View nên làm gì?',a:['Hiển thị dữ liệu và báo khi người chơi bấm','Tính giá, trừ tiền rồi tự lưu vào file save','Quyết định khi nào người chơi được mua hàng','Giữ toàn bộ dữ liệu gốc của người chơi'],e:'View càng ít luật thì càng dễ thay giao diện, và luật chơi test được mà không cần UI.'},
{id:'k11',q:'Game nhỏ mới có 1 loại súng. Có nên dựng sẵn hệ thống Strategy cho 10 loại?',a:['Chưa, viết đơn giản rồi tách khi có loại thứ hai','Có, càng nhiều pattern thì code càng dễ hiểu','Có, vì sau này sẽ không thể sửa được nữa','Chưa, vì Strategy không dùng được trong Unity'],e:'Trừu tượng hoá sớm thường đoán sai nhu cầu. Khi có trường hợp thứ hai, bạn mới biết phần nào thực sự thay đổi.'}
]});
