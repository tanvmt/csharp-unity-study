TOPIC({id:'pat', n:'Pattern nâng cao', th:[
 '**State** và **Strategy** viết gần giống nhau. State tự chuyển qua lại theo tình huống, Strategy do bên ngoài chọn cách làm.',
 '**Adapter** bọc SDK bên ngoài (quảng cáo, analytics) sau interface của mình. Đổi SDK chỉ sửa một class.',
 '**Facade** là một cửa đơn giản che nhiều hệ thống phức tạp phía sau, như `audio.Play("win")`.',
 '**Decorator** bọc một object để thêm hành vi mà không sửa nó, chồng được nhiều lớp. Thứ tự bọc ảnh hưởng tới kết quả.',
 '**Flyweight** dùng chung phần dữ liệu giống nhau. ScriptableObject chứa chỉ số quái chính là cách này.',
 '**Event bus** giúp các hệ thống không biết nhau, đổi lại khó lần theo ai phát, ai nghe. Dùng cho sự kiện toàn game, đừng dùng cho hai class cạnh nhau.',
 'Dấu hiệu lạm dụng: phải mở 5 file mới hiểu một nút bấm, interface chỉ có đúng một class cài và không để test.'],
ex:[
{n:'Adapter cho SDK quảng cáo', bad:R`// gọi thẳng SDK ở 30 chỗ trong game
SomeAdSdk.ShowRewarded("level_end", ok =>
{
    if (ok)
        GiveCoins();
});`, good:R`public interface IAds
{
    void ShowRewarded(string place, Action<bool> done);
}

public class SomeSdkAds : IAds
{
    public void ShowRewarded(string place, Action<bool> done)
        => SomeAdSdk.ShowRewarded(place, done);
}

public class FakeAds : IAds // dùng trong Editor và khi test
{
    public void ShowRewarded(string place, Action<bool> done) => done(true);
}`, e:'`SomeAdSdk` là tên ví dụ. Ngoài việc dễ đổi SDK, bạn còn test được luồng nhận thưởng mà không cần xem quảng cáo.'},
{n:'State machine gọn', good:R`public interface IState
{
    void Enter();
    void Tick();
    void Exit();
}

public class StateMachine
{
    IState _current;
    public void Change(IState next)
    {
        if (next == _current)
            return;
        _current?.Exit();
        _current = next;
        _current?.Enter();
    }
    public void Tick() => _current?.Tick();
}`, e:'Dọn dẹp để hết trong `Exit`: tắt hiệu ứng, gỡ event, trả lại tốc độ. Khi đó chuyển từ đâu sang đâu cũng sạch.'}
],
qs:[
{id:'t1',q:'Khác biệt chính giữa State và Strategy là gì?',a:['State tự chuyển qua lại, Strategy do bên ngoài chọn','State dùng interface, Strategy phải dùng kế thừa','State chỉ dùng cho quái, Strategy chỉ dùng cho UI','State chạy trong Update, Strategy chạy trong Start'],e:'Quái tự chuyển từ đuổi sang đánh là State. Người chơi chọn kiểu bắn là Strategy. Code nhìn giống nhau, ý định khác nhau.'},
{id:'t2',q:'Bọc kiếm bằng lửa rồi nhân đôi. Sát thương là bao nhiêu?',c:R`interface IWeapon
{
    int Damage();
}

class Sword : IWeapon
{
    public int Damage() => 10;
}

class Fire : IWeapon
{
    readonly IWeapon _w;
    public Fire(IWeapon w)
    {
        _w = w;
    }

    public int Damage() => _w.Damage() + 5;
}
class Double : IWeapon
{
    readonly IWeapon _w;
    public Double(IWeapon w)
    {
        _w = w;
    }

    public int Damage() => _w.Damage() * 2;
}

IWeapon weapon = new Double(new Fire(new Sword()));
Console.WriteLine(weapon.Damage());`,o:'30',e:'Tính từ trong ra: 10 + 5 = 15, rồi × 2. Nếu bọc ngược lại, `new Fire(new Double(...))`, thì ra 25.'},
{id:'t3',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`class Fsm
{
    string _cur;
    public void Change(string next)
    {
        if (next == _cur)
            return;
        if (_cur != null)
            Console.WriteLine("-" + _cur);
        _cur = next;
        Console.WriteLine("+" + _cur);
    }
}

var fsm = new Fsm();
fsm.Change("Idle");
fsm.Change("Idle");
fsm.Change("Run");`,o:'+Idle -Idle +Run',e:'Lần gọi thứ hai bị bỏ qua vì đang ở `Idle`. Khi chuyển, luôn thoát trạng thái cũ trước rồi mới vào trạng thái mới.'},
{id:'t4',q:'Hoàn tác sai thứ tự: x ban đầu là 2. Cuối cùng x bằng bao nhiêu?',c:R`int x = 2;
x += 3; // bước 1
x *= 4; // bước 2

x -= 3; // hoàn tác bước 1 trước
x /= 4; // rồi mới tới bước 2
Console.WriteLine(x);`,o:'4',e:'Đúng ra phải hoàn tác bước 2 trước: 20 / 4 = 5, rồi 5 - 3 = 2. Đây là lý do Undo dùng `Stack`: vào sau thì ra trước.'},
{id:'t5',q:'Công ty đổi SDK analytics, phải sửa 120 chỗ gọi. Pattern nào đáng lẽ đã tránh được?',a:['Adapter','Command','Flyweight','Decorator'],e:'Cả game chỉ gọi interface của mình, một class duy nhất biết tới SDK. Quy tắc thực dụng: thứ gì không do mình kiểm soát thì nên bọc lại.'},
{id:'t6',q:'Nhược điểm lớn nhất của event bus toàn cục là gì?',a:['Khó lần ra ai phát, ai nghe và theo thứ tự nào','Chỉ gửi được tối đa một event trong mỗi frame','Không gửi kèm được dữ liệu theo từng event','Chỉ hoạt động khi mọi hệ thống ở cùng một scene'],e:'Dùng một kiểu riêng cho mỗi event (thay vì chuỗi tên) để IDE tìm được nơi dùng. Hai class vốn đã biết nhau thì cứ gọi thẳng.'},
{id:'t7',q:'Một viên đạn bị trả về pool hai lần. Hậu quả hay gặp?',a:['Hai nơi cùng nhận một viên đạn và giành nhau điều khiển','Pool tự nhận ra và bỏ qua lần trả thứ hai trong mọi trường hợp','Viên đạn bị destroy nên pool chứa một ô null ở giữa','Unity dừng game lại và báo lỗi tràn bộ nhớ ngay'],e:'Viên đạn nằm hai chỗ trong pool nên được phát ra hai lần. `ObjectPool<T>` của Unity có `collectionCheck` để báo lỗi này khi chạy trong Editor.'},
{id:'t8',q:'Màn thắng cần: tắt nhạc nền, phát tiếng thắng, rung máy, bắn pháo giấy. 12 nơi đều chép đoạn này. Nên làm gì?',a:['Gom vào một hàm của một class, 12 nơi gọi hàm đó','Tạo 12 class kế thừa từ một class cha chung duy nhất','Chuyển từng dòng thành một Command rồi cất vào Stack','Giữ nguyên, vì chép code giúp mỗi nơi được độc lập'],e:'Đó là Facade ở dạng đơn giản nhất. Pattern không nhất thiết phải to: một hàm đặt đúng chỗ là đủ.'},
{id:'t9',q:'AudioManager dùng DontDestroyOnLoad, có sẵn trong scene Menu. Quay lại Menu thì nhạc bị chồng đôi. Vì sao?',a:['Scene load lại tạo thêm một bản, bản cũ vẫn còn sống','DontDestroyOnLoad làm nhạc phát lại từ đầu mỗi scene','Nhạc nền bị cả hai loa của điện thoại phát lệch nhau','Awake của bản cũ được gọi lại một lần nữa khi load'],e:'Trong `Awake`: nếu `Instance` đã có và khác mình thì `Destroy(gameObject); return;`. Hoặc đặt nó ở một scene khởi động chỉ load một lần.'},
{id:'t10',q:'1000 con quái cùng loại, mỗi con giữ bản riêng của tên, mô tả, bảng chỉ số 50 cấp. Nên sửa thế nào?',a:['Dùng chung một config, mỗi con chỉ giữ máu và cấp','Chuyển class Enemy thành struct để tiết kiệm hơn','Xoá bớt mô tả và chỉ số không dùng ở các cấp thấp','Nén bảng chỉ số thành chuỗi JSON trong từng con'],e:'Đó là Flyweight: tách phần giống nhau (dùng chung) khỏi phần riêng của từng con.'},
{id:'t11',q:'Nút bật tắt âm thanh được làm bằng 6 file: Command, Factory, Presenter, Service, Interface, Event. Nhận xét nào hợp lý nhất?',a:['Quá mức cần thiết, một hàm và một biến lưu là đủ','Đúng chuẩn, nút nào trong game cũng nên làm vậy','Thiếu, cần thêm State machine cho bật và tắt','Đúng, vì nhiều file hơn thì game chạy nhanh hơn'],e:'Pattern có giá là số file phải đọc. Chỉ trả giá đó khi nó giải quyết một vấn đề đang có thật.'}
]});
