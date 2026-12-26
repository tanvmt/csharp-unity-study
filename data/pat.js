TOPIC({id:'pat', n:'Pattern nâng cao',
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
{id:'t1',q:'Khác biệt chính giữa State và Strategy là gì?',a:['State tự chuyển qua lại, Strategy do bên ngoài chọn','State dùng interface, Strategy phải dùng kế thừa','State chỉ dùng cho quái, Strategy chỉ dùng cho UI','State chạy trong Update, Strategy chạy trong Start'],e:'Quái đang tuần tra, thấy người chơi thì **tự** chuyển sang đuổi: đó là State. Người chơi mở menu và **chọn** kiểu bắn chùm: đó là Strategy.\nCode hai bên gần như giống nhau. Khác nhau ở chỗ ai quyết định việc đổi.'},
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
Console.WriteLine(weapon.Damage());`,o:'30',e:'Tính từ trong ra ngoài.\nKiếm: 10.\nBọc lửa: 10 + 5 = 15.\nBọc nhân đôi: 15 x 2 = 30.\nBọc ngược lại, nhân đôi trước rồi mới lửa, thì ra 25. Thứ tự bọc có ảnh hưởng.'},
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
fsm.Change("Run");`,o:'+Idle -Idle +Run',e:'Lần 1: chưa có trạng thái cũ, chỉ in +Idle.\nLần 2: đang ở Idle rồi nên bỏ qua.\nLần 3: rời Idle (-Idle) rồi vào Run (+Run).\nLuôn thoát trạng thái cũ trước rồi mới vào trạng thái mới, để hiệu ứng cũ được dọn sạch.'},
{id:'t4',q:'Hoàn tác sai thứ tự: x ban đầu là 2. Cuối cùng x bằng bao nhiêu?',c:R`int x = 2;
x += 3; // bước 1
x *= 4; // bước 2

x -= 3; // hoàn tác bước 1 trước
x /= 4; // rồi mới tới bước 2
Console.WriteLine(x);`,o:'4',e:'x = 2, cộng 3 thành 5, nhân 4 thành 20.\nHoàn tác sai thứ tự: 20 - 3 = 17, rồi 17 / 4 = 4 (bỏ phần lẻ).\nĐúng ra phải gỡ bước cuối trước: 20 / 4 = 5, rồi 5 - 3 = 2. Giống mặc áo: áo khoác mặc sau thì phải cởi trước. Vì vậy Undo dùng `Stack`.'},
{id:'t5',q:'Công ty đổi SDK analytics, phải sửa 120 chỗ gọi. Pattern nào đáng lẽ đã tránh được?',a:['Adapter','Command','Flyweight','Decorator'],e:'Adapter là một lớp ở giữa: cả game chỉ gọi interface của mình, và chỉ một class biết SDK thật. Đổi SDK thì viết lại một class, thay vì sửa 120 chỗ.\nQuy tắc dễ nhớ: thứ gì không do mình viết và có thể bị đổi thì nên bọc lại.'},
{id:'t6',q:'Nhược điểm lớn nhất của event bus toàn cục là gì?',a:['Khó lần ra ai phát, ai nghe và theo thứ tự nào','Chỉ gửi được tối đa một event trong mỗi frame','Không gửi kèm được dữ liệu theo từng event','Chỉ hoạt động khi mọi hệ thống ở cùng một scene'],e:'Event bus như bảng tin không ghi tên người dán. Thấy tin sai, bạn khó biết ai dán và ai đã đọc.\nHãy dùng một kiểu riêng cho mỗi event thay vì chuỗi tên, để IDE tìm được nơi dùng. Hai class vốn đã biết nhau thì cứ gọi thẳng.'},
{id:'t7',q:'Một viên đạn bị trả về pool hai lần. Hậu quả hay gặp?',a:['Hai nơi cùng nhận một viên đạn và giành nhau điều khiển','Pool tự nhận ra và bỏ qua lần trả thứ hai trong mọi trường hợp','Viên đạn bị destroy nên pool chứa một ô null ở giữa','Unity dừng game lại và báo lỗi tràn bộ nhớ ngay'],e:'Viên đạn bị cất hai lần nên có tên hai lần trong kho. Lần sau, súng A và súng B cùng lấy ra đúng một viên, và nó nhảy qua nhảy lại giữa hai bên.\n`ObjectPool<T>` của Unity có tuỳ chọn `collectionCheck` để báo lỗi này trong Editor.'},
{id:'t8',q:'Màn thắng cần: tắt nhạc nền, phát tiếng thắng, rung máy, bắn pháo giấy. 12 nơi đều chép đoạn này. Nên làm gì?',a:['Gom vào một hàm của một class, 12 nơi gọi hàm đó','Tạo 12 class kế thừa từ một class cha chung duy nhất','Chuyển từng dòng thành một Command rồi cất vào Stack','Giữ nguyên, vì chép code giúp mỗi nơi được độc lập'],e:'Hãy viết một hàm như `PlayWin()` chứa cả bốn việc, rồi 12 nơi gọi hàm đó. Mai mốt muốn thêm hiệu ứng thì sửa đúng một chỗ.\nĐây là Facade ở dạng đơn giản nhất. Pattern không cần phải to, một hàm đặt đúng chỗ là đủ.'},
{id:'t9',q:'AudioManager dùng DontDestroyOnLoad, có sẵn trong scene Menu. Quay lại Menu thì nhạc bị chồng đôi. Vì sao?',a:['Scene load lại tạo thêm một bản, bản cũ vẫn còn sống','DontDestroyOnLoad làm nhạc phát lại từ đầu mỗi scene','Nhạc nền bị cả hai loa của điện thoại phát lệch nhau','Awake của bản cũ được gọi lại một lần nữa khi load'],e:'Bản đầu tiên được giữ lại khi đổi scene. Quay về Menu, scene nạp lại từ đầu và tạo thêm bản thứ hai. Hai bản cùng phát nhạc.\nTrong `Awake`, hãy kiểm tra: đã có `Instance` khác mình thì `Destroy(gameObject); return;`. Hoặc đặt nó ở một scene khởi động chỉ nạp một lần.'},
{id:'t10',q:'1000 con quái cùng loại, mỗi con giữ bản riêng của tên, mô tả, bảng chỉ số 50 cấp. Nên sửa thế nào?',a:['Dùng chung một config, mỗi con chỉ giữ máu và cấp','Chuyển class Enemy thành struct để tiết kiệm hơn','Xoá bớt mô tả và chỉ số không dùng ở các cấp thấp','Nén bảng chỉ số thành chuỗi JSON trong từng con'],e:'1000 con cùng loại thì tên, mô tả, bảng chỉ số giống hệt nhau. Lưu một bản cho cả đàn dùng chung là đủ, mỗi con chỉ giữ phần của riêng nó. Cách này gọi là **Flyweight**.\nĐổi sang struct không giúp gì, vì mỗi con vẫn mang theo một bản dữ liệu.'},
{id:'t11',q:'Nút bật tắt âm thanh được làm bằng 6 file: Command, Factory, Presenter, Service, Interface, Event. Nhận xét nào hợp lý nhất?',a:['Quá mức cần thiết, một hàm và một biến lưu là đủ','Đúng chuẩn, nút nào trong game cũng nên làm vậy','Thiếu, cần thêm State machine cho bật và tắt','Đúng, vì nhiều file hơn thì game chạy nhanh hơn'],e:'Mỗi file thêm vào là thêm một thứ người khác phải đọc. Bật tắt âm thanh chỉ cần một biến được lưu và một hàm.\nPattern là để giải quyết một vấn đề đang có thật. Chưa có vấn đề thì nó chỉ làm code khó hiểu hơn.'}
]});
