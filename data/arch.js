TOPIC({id:'arch', n:'Pattern và kiến trúc',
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
{id:'k1',q:'Làm nút Undo cho game giải đố, pattern nào hợp nhất?',a:['Command','Singleton','Factory','Observer'],e:'Command biến mỗi nước đi thành một object biết tự làm và tự huỷ. Cất chúng vào `Stack`, bấm Undo thì lấy cái trên cùng ra và gọi `Undo()`.\nLàm vậy, bạn hoàn tác được bao nhiêu bước cũng được mà không phải chép lại cả bàn chơi.'},
{id:'k2',q:'Quái có isIdle, isChasing, isAttacking, isStunned và hay bị lỗi hai cái cùng true. Nên đổi sang gì?',a:['State machine','Thêm nhiều if hơn','Object pool','Singleton'],e:'Bốn biến bool tạo ra 16 tổ hợp, trong đó phần lớn là vô lý, như vừa choáng vừa tấn công. Thêm `if` để chặn từng cái thì không bao giờ hết.\nState machine chỉ có đúng một trạng thái tại một lúc, nên tình huống vô lý không thể xảy ra.'},
{id:'k3',q:'Nhược điểm chính của Singleton là gì?',a:['Phụ thuộc ngầm, khó test và khó thay thế','Chạy chậm hơn class thường rất nhiều lần','Không dùng được chung với MonoBehaviour','Không giữ được dữ liệu khi chuyển scene'],e:'Class nào cũng có thể gọi `GameManager.Instance` ở giữa thân hàm. Nhìn từ ngoài, bạn không biết nó cần gì, và khi test cũng không thay bằng đồ giả được.\nSingleton không chậm, và vẫn dùng được với `MonoBehaviour`. Vấn đề là ở việc khó kiểm soát.'},
{id:'k4',q:'Player chết thì UI, âm thanh và thành tựu đều phải phản ứng. Cách nào ít ràng buộc nhất?',a:['Player phát event, các hệ thống tự đăng ký','Player gọi lần lượt từng hệ thống','Mỗi hệ thống kiểm tra máu trong Update','Gộp tất cả vào class Player'],e:'`Player` chỉ phát tin "tôi đã chết". UI, âm thanh, thành tựu tự nghe và tự làm phần của mình. Thêm hệ thống thứ tư thì không phải mở file `Player`.\nCái giá là khó lần theo code hơn, nên hãy đặt tên event thật rõ.'},
{id:'k5',q:'Vì sao nên tách luật tính điểm ra khỏi MonoBehaviour?',a:['Test được bằng code mà không cần mở scene','MonoBehaviour không cộng trừ được số lớn','Class thường tự động chạy ở một thread riêng','Class thường không cần GC dọn khi không dùng nữa'],e:'Muốn test một `MonoBehaviour` thì phải mở scene, tạo object, bấm Play. Class C# thường thì chỉ cần `new`, đưa số vào, xem kết quả, mất chưa tới một giây.\nĐổi giao diện sau này cũng không ảnh hưởng tới luật tính điểm.'},
{id:'k6',q:'Dependency Injection là gì?',c:R`class Shop
{
    readonly IWallet _wallet;
    public Shop(IWallet wallet)
    {
        _wallet = wallet;
    }
}`,a:['Đưa phụ thuộc từ ngoài vào thay vì tự tạo bên trong','Tự động biến mọi class trong game thành singleton','Cho class con dùng lại toàn bộ code của class cha','Tìm object cần dùng trong scene bằng tên của nó'],e:'`Shop` cần một cái ví, nhưng nó không tự tạo. Người tạo ra `Shop` sẽ đưa ví vào qua constructor.\nNhờ vậy khi test bạn đưa ví giả có sẵn 1000 vàng. Các thư viện như VContainer hay Zenject chỉ làm giúp việc "đưa vào" này.'},
{id:'k7',q:'Súng có nhiều kiểu bắn (đơn, chùm, laser), đổi được lúc chơi. Pattern nào?',a:['Strategy','Command','Singleton','Observer'],e:'Mỗi kiểu bắn là một class riêng, cùng cài interface `IFireMode`. Súng chỉ gọi `_mode.Fire()` và không cần biết đang là kiểu nào.\nĐổi kiểu bắn là thay object `_mode`. Thêm kiểu mới là thêm một class, không phải sửa súng.'},
{id:'k8',q:'Class Player dài 2000 dòng, lo cả input, máu, âm thanh, UI và lưu game. Vi phạm nguyên tắc nào rõ nhất?',a:['Single Responsibility','Liskov Substitution','Interface Segregation','Dependency Inversion'],e:'Single Responsibility nói rằng mỗi class chỉ nên lo một việc. Ở đây sửa âm thanh cũng phải mở `Player`, sửa cách lưu game cũng phải mở `Player`, và rất dễ làm hỏng phần khác.\nHãy tách thành `PlayerHealth`, `PlayerInput`, `PlayerAudio`.'},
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
Console.WriteLine(hp);`,o:'15',e:'`Change(5)`: hp = 15.\n`Change(-3)`: hp = 12.\n`Pop` lấy ra bước cuối, nó nhớ d = -3. Hoàn tác là 12 - (-3) = 15.\nMỗi lần gọi `Change` có một `d` riêng, nên lambda của từng bước nhớ đúng số của nó.'},
{id:'k10',q:'Trong mô hình MVP, View nên làm gì?',a:['Hiển thị dữ liệu và báo khi người chơi bấm','Tính giá, trừ tiền rồi tự lưu vào file save','Quyết định khi nào người chơi được mua hàng','Giữ toàn bộ dữ liệu gốc của người chơi'],e:'View là người đứng quầy: đưa thông tin cho khách xem và chuyển lời khách vào trong. Quyết định bán hay không là việc của Presenter.\nView càng ít luật thì càng dễ thay giao diện, và luật thì test được mà không cần UI.'},
{id:'k11',q:'Game nhỏ mới có 1 loại súng. Có nên dựng sẵn hệ thống Strategy cho 10 loại?',a:['Chưa, viết đơn giản rồi tách khi có loại thứ hai','Có, càng nhiều pattern thì code càng dễ hiểu','Có, vì sau này sẽ không thể sửa được nữa','Chưa, vì Strategy không dùng được trong Unity'],e:'Mới có một loại súng thì bạn chưa biết loại thứ hai sẽ khác ở chỗ nào. Dựng sẵn hệ thống lúc này là đoán, và thường đoán sai.\nCứ viết đơn giản. Khi loại thứ hai xuất hiện, bạn sẽ thấy rõ phần nào cần tách.'}
]});
