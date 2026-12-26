TOPIC({id:'oop', n:'OOP, interface, generic',
ex:[
{n:'Kiểm soát nơi sửa dữ liệu', bad:R`public class Health
{
    public int Hp; // ai cũng sửa được
}`, good:R`public class Health
{
    public int Hp { get; private set; } = 100;
    public event Action<int> OnChanged;

    public void TakeDamage(int dmg)
    {
        Hp = Math.Max(0, Hp - dmg);
        OnChanged?.Invoke(Hp);
    }
}`, e:'Máu không thể âm, và UI luôn được báo, vì mọi thay đổi đều đi qua một hàm.'}
],
qs:[
{id:'o1',q:'Đoạn này in ra gì?',c:R`class Enemy
{
    public virtual string Name() => "Enemy";
}

class Boss : Enemy
{
    public override string Name() => "Boss";
}

Enemy e = new Boss();
Console.WriteLine(e.Name());`,o:'Boss',e:'Biến `e` khai báo kiểu `Enemy`, nhưng object thật bên trong là `Boss`.\nVới `virtual` và `override`, C# nhìn vào object thật để chọn hàm, nên chạy hàm của Boss.'},
{id:'o2',q:'Đổi override thành new. In ra gì?',c:R`class Enemy
{
    public string Name() => "Enemy";
}

class Boss : Enemy
{
    public new string Name() => "Boss";
}

Enemy e = new Boss();
Console.WriteLine(e.Name());`,o:'Enemy',e:'`new` không phải là viết lại hàm của cha. Nó tạo ra một hàm khác, chỉ là trùng tên.\nKhi đó C# nhìn vào kiểu của **biến**. `e` khai báo là `Enemy`, nên chạy hàm của Enemy.'},
{id:'o3',q:'Tạo new Boss() thì in ra gì? (cách nhau bằng dấu cách)',c:R`class Enemy
{
    public Enemy()
    {
        Console.WriteLine("Enemy");
    }
}

class Boss : Enemy
{
    public Boss()
    {
        Console.WriteLine("Boss");
    }
}

new Boss();`,o:'Enemy Boss',e:'Boss được xây trên nền Enemy, nên phần Enemy phải dựng xong trước. Constructor của cha luôn chạy trước của con.\nLưu ý: với `MonoBehaviour` thì không viết constructor, hãy dùng `Awake`.'},
{id:'o4',q:'Đoạn này in ra gì?',c:R`class Coin
{
    public static int Total;
    public int Mine;
    public Coin()
    {
        Total++;
        Mine++;
    }
}

new Coin();
new Coin();
var c = new Coin();
Console.WriteLine(Coin.Total + c.Mine);`,o:'4',e:'`Total` là static, tức là cả class dùng chung một con số. Tạo 3 đồng xu thì nó lên 3.\n`Mine` thì mỗi đồng xu có một con số riêng, chỉ được cộng một lần nên là 1.\nTổng: 3 + 1 = 4.'},
{id:'o5',q:'Thùng gỗ, quái và người chơi đều nhận sát thương nhưng không liên quan nhau. Nên thiết kế thế nào?',a:['Interface IDamageable','Một class cha chung cho cả ba','Kiểm tra tag bằng chuỗi if-else','Ba hàm Attack riêng ở vũ khí'],e:'Ba thứ này không cùng họ hàng, chỉ giống nhau ở chỗ "đánh được". Interface dùng đúng cho việc đó.\nVũ khí chỉ cần hỏi: `if (hit.TryGetComponent(out IDamageable d)) d.TakeDamage(10);`. Sau này thêm cửa sổ vỡ được thì không phải sửa vũ khí.'},
{id:'o6',q:'Đoạn này in ra gì?',c:R`enum State { Idle, Run = 5, Die }

Console.WriteLine((int)State.Die);`,o:'6',e:'Enum thật ra là các con số có tên. Không ghi số thì nó lấy số trước cộng 1. `Run` là 5 nên `Die` là 6.\nVì Unity lưu con số chứ không lưu tên, chèn thêm một mục vào giữa sẽ làm prefab cũ hiểu sai. Hãy thêm vào cuối, hoặc ghi rõ số cho từng mục.'},
{id:'o7',q:'e đang là Enemy thường, không phải Boss. Dòng này cho kết quả gì?',c:R`var boss = e as Boss;`,a:['boss là null','InvalidCastException','Tạo Boss mới từ e','Lỗi biên dịch'],e:'`as` là "thử xem có phải không". Không phải thì trả về `null`, không báo lỗi.\nViết `(Boss)e` mới báo `InvalidCastException`. Cách gọn nhất là `if (e is Boss boss) boss.Rage();`, vừa kiểm tra vừa lấy ra.'},
{id:'o8',q:'Dòng nào biên dịch được?',c:R`class Bag
{
    readonly List<int> items = new List<int>();
    void Test()
    {
        items.Add(1); // A
        items = new List<int>(); // B
    }
}`,a:['Chỉ A','Chỉ B','Cả A và B','Không dòng nào'],e:'`readonly` khoá **biến**, không khoá thứ bên trong object.\nDòng A có dấu chấm: đi vào list và thêm phần tử, biến vẫn chỉ list cũ, nên được.\nDòng B có dấu bằng: đổi biến sang list khác, nên bị cấm.'},
{id:'o9',q:'where T : Component có tác dụng gì?',c:R`T Spawn<T>(T prefab) where T : Component
{
    var x = Instantiate(prefab);
    x.gameObject.SetActive(true);
    return x;
}`,a:['Cho phép dùng gameObject trên x','Tự thêm component T vào prefab','Bắt T phải là struct','Giúp hàm chạy bất đồng bộ'],e:'`T` có thể là bất cứ kiểu gì, nên bình thường C# không cho dùng `x.gameObject`, vì nó không chắc T có thứ đó.\n`where T : Component` là lời hứa "T luôn là Component", nên các thành viên của Component dùng được hết. Nơi gọi cũng nhận về đúng kiểu, không phải ép kiểu.'},
{id:'o10',q:'Đoạn này in ra gì?',c:R`class Weapon
{
    public virtual int Damage() => 10;
}

class Crit : Weapon
{
    public override int Damage() => base.Damage() * 2 + 1;
}

Weapon w = new Crit();
Console.WriteLine(w.Damage());`,o:'21',e:'Object thật là `Crit` nên hàm của `Crit` chạy.\nTrong đó, `base.Damage()` gọi bản của lớp cha, ra 10. Tính tiếp: 10 x 2 + 1 = 21.'},
{id:'o11',q:'Đoạn này in ra gì?',c:R`class Pool<T>
{
    public static int Count;
}

Pool<int>.Count = 5;
Pool<string>.Count++;
Console.WriteLine(Pool<string>.Count);`,o:'1',e:'`Pool<int>` và `Pool<string>` trông như một class, nhưng với C# đó là hai class khác nhau. Mỗi class có biến static của riêng nó.\n`Pool<string>.Count` bắt đầu từ 0, cộng một lần thành 1. Số 5 thuộc về `Pool<int>`.'},
{id:'o12',q:'Lợi ích chính của { get; private set; } là gì?',a:['Chỉ class đó đổi được giá trị nên dễ kiểm soát','Giá trị tự động hiện ra để sửa trong Inspector','Giá trị được tự lưu lại sau khi tắt game','Đọc giá trị nhanh hơn nhiều so với field'],e:'Ai cũng đọc được, nhưng chỉ class chủ mới sửa được. Khi giá trị bị sai, bạn chỉ phải tìm trong một file, thay vì cả project.\nNó không tự hiện trong Inspector và cũng không tự lưu.'}
]});
