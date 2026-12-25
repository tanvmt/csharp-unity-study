TOPIC({id:'oop', n:'OOP, interface, generic', th:[
 '`virtual` + `override`: hàm được chọn theo **kiểu thật** của object. Dùng `new` để che hàm thì chọn theo **kiểu của biến**, dễ gây nhầm.',
 'Interface mô tả "làm được gì" (`IDamageable`), một class cài được nhiều interface. Abstract class là lớp cha có thể chứa sẵn field và code chung, mỗi class chỉ kế thừa được một.',
 'Ràng buộc generic `where T : Component` cho phép dùng các thành viên của `Component` trên `T`.',
 '`const` cố định lúc biên dịch. `readonly` chỉ gán được khi khai báo hoặc trong constructor, nhưng nội dung của object nó trỏ tới vẫn sửa được.',
 'Ép kiểu bằng `(Boss)e` sai kiểu thì ném exception, còn `e as Boss` trả về `null`.',
 'Property `public int Hp { get; private set; }` cho bên ngoài đọc nhưng chỉ class đó được sửa. Lỗi về máu sẽ dễ tìm vì chỉ có một nơi thay đổi.',
 'Extension method là hàm static có `this` ở tham số đầu, giúp gọi như hàm có sẵn: `transform.ResetLocal()`.',
 'Ưu tiên ghép nhiều component nhỏ hơn là kế thừa nhiều tầng. Unity vốn được thiết kế theo cách ghép này.'],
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
Console.WriteLine(e.Name());`,o:'Boss',e:'`override` chọn hàm theo kiểu thật của object (Boss), không theo kiểu của biến.'},
{id:'o2',q:'Đổi override thành new. In ra gì?',c:R`class Enemy
{
    public string Name() => "Enemy";
}

class Boss : Enemy
{
    public new string Name() => "Boss";
}

Enemy e = new Boss();
Console.WriteLine(e.Name());`,o:'Enemy',e:'`new` chỉ che hàm của lớp cha. Hàm được chọn theo kiểu của biến, ở đây là `Enemy`.'},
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

new Boss();`,o:'Enemy Boss',e:'Constructor của lớp cha chạy trước. Lưu ý: với `MonoBehaviour` thì không dùng constructor, hãy dùng `Awake`.'},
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
Console.WriteLine(Coin.Total + c.Mine);`,o:'4',e:'`Total` là static nên dùng chung cho mọi object, bằng 3. `Mine` là của riêng từng object, bằng 1.'},
{id:'o5',q:'Thùng gỗ, quái và người chơi đều nhận sát thương nhưng không liên quan nhau. Nên thiết kế thế nào?',a:['Interface IDamageable','Một class cha chung cho cả ba','Kiểm tra tag bằng chuỗi if-else','Ba hàm Attack riêng ở vũ khí'],e:'Vũ khí chỉ cần `if (hit.TryGetComponent(out IDamageable d)) d.TakeDamage(10);`, không cần biết đó là gì.'},
{id:'o6',q:'Đoạn này in ra gì?',c:R`enum State { Idle, Run = 5, Die }

Console.WriteLine((int)State.Die);`,o:'6',e:'Giá trị không ghi rõ bằng giá trị trước cộng 1. Vì Unity lưu enum bằng số, chèn thêm giá trị vào giữa có thể làm sai dữ liệu đã lưu trong prefab.'},
{id:'o7',q:'e đang là Enemy thường, không phải Boss. Dòng này cho kết quả gì?',c:R`var boss = e as Boss;`,a:['boss là null','InvalidCastException','Tạo Boss mới từ e','Lỗi biên dịch'],e:'`(Boss)e` mới ném `InvalidCastException`. Cách gọn: `if (e is Boss boss) boss.Rage();`.'},
{id:'o8',q:'Dòng nào biên dịch được?',c:R`class Bag
{
    readonly List<int> items = new List<int>();
    void Test()
    {
        items.Add(1); // A
        items = new List<int>(); // B
    }
}`,a:['Chỉ A','Chỉ B','Cả A và B','Không dòng nào'],e:'`readonly` cấm đổi biến trỏ sang object khác, không cấm sửa object. Lại là phân biệt giữa dấu chấm và dấu gán.'},
{id:'o9',q:'where T : Component có tác dụng gì?',c:R`T Spawn<T>(T prefab) where T : Component
{
    var x = Instantiate(prefab);
    x.gameObject.SetActive(true);
    return x;
}`,a:['Cho phép dùng gameObject trên x','Tự thêm component T vào prefab','Bắt T phải là struct','Giúp hàm chạy bất đồng bộ'],e:'Không có ràng buộc thì compiler không biết `T` có `gameObject`. Nhờ generic, nơi gọi nhận đúng kiểu mà không cần ép.'},
{id:'o10',q:'Đoạn này in ra gì?',c:R`class Weapon
{
    public virtual int Damage() => 10;
}

class Crit : Weapon
{
    public override int Damage() => base.Damage() * 2 + 1;
}

Weapon w = new Crit();
Console.WriteLine(w.Damage());`,o:'21',e:'`override` được gọi theo kiểu thật, và `base.Damage()` gọi bản của lớp cha: 10 × 2 + 1.'},
{id:'o11',q:'Đoạn này in ra gì?',c:R`class Pool<T>
{
    public static int Count;
}

Pool<int>.Count = 5;
Pool<string>.Count++;
Console.WriteLine(Pool<string>.Count);`,o:'1',e:'Mỗi kiểu `T` tạo ra một class riêng với biến static riêng. `Pool<int>` và `Pool<string>` không dùng chung `Count`.'},
{id:'o12',q:'Lợi ích chính của { get; private set; } là gì?',a:['Chỉ class đó đổi được giá trị nên dễ kiểm soát','Giá trị tự động hiện ra để sửa trong Inspector','Giá trị được tự lưu lại sau khi tắt game','Đọc giá trị nhanh hơn nhiều so với field'],e:'Khi giá trị sai, bạn chỉ cần tìm trong một class thay vì cả project.'}
]});
