TOPIC({id:'ref', n:'Value, reference, ref', th:[
 '**Struct** (`int`, `Vector3`, `Color`...) là value type: gán sang biến khác hoặc truyền vào hàm là **chép toàn bộ dữ liệu**.',
 '**Class** (`List`, mảng, `string`, `MonoBehaviour`...) là reference type: biến chỉ chứa **địa chỉ** của object. Gán biến là chép địa chỉ, hai biến cùng chỉ một object.',
 'Có dấu chấm sau tên biến (`e.Hp = 0`): đi tới object và sửa nó. Dấu `=` ngay sau tên biến (`e = null`): chỉ đổi biến đó, không đụng object hay biến khác.',
 'Hàm sửa được object bạn đưa vào, nhưng không đổi được biến của bạn trỏ đi đâu, trừ khi dùng `ref` hoặc `out`. Với `ref`, tham số chính là biến gốc.',
 '`transform.position` là property trả về bản sao. Muốn sửa `x`: lấy ra biến, sửa, rồi gán lại cả `Vector3`.',
 '`List<T>` tạo từ list khác (`new List<Enemy>(a)`) là **chép nông**: có list mới, nhưng các phần tử kiểu class vẫn là những object cũ.',
 'Mảng hoặc list kiểu class mới tạo chỉ chứa các ô `null`, chưa có object nào. Kiểu struct thì mỗi ô đã có giá trị mặc định.',
 'Dùng struct khi dữ liệu nhỏ, ít thay đổi và mang nghĩa một giá trị (toạ độ, màu). Còn lại dùng class.'],
ex:[
{n:'Sửa struct nằm trong List', bad:R`var cell = cells[3];
cell.IsOpen = true; // chỉ sửa bản sao`, good:R`var cell = cells[3];
cell.IsOpen = true;
cells[3] = cell; // gán lại vào list`, e:'Đúng khi `Cell` là struct. Nếu `Cell` là class thì đoạn đầu đã đủ.'}
],
qs:[
{id:'rf1',q:'Class chứa một struct. In ra gì?',c:R`struct Stats
{
    public int Hp;
}

class Unit
{
    public Stats S;
}

var a = new Unit();
a.S.Hp = 5;
var s = a.S;
s.Hp = 9;
var b = a;
b.S.Hp += 2;
Console.WriteLine(a.S.Hp);`,o:'7',e:'`s` là bản sao nên số 9 không ảnh hưởng ai. `b` và `a` cùng chỉ một object, nên 5 + 2 = 7.'},
{id:'rf2',q:'Gán mảng struct sang biến khác. In ra gì?',c:R`struct Slot
{
    public int Count;
}

var bag = new Slot[2];
var view = bag;
view[0].Count = 3;
Console.WriteLine(bag[0].Count);`,o:'3',e:'Phần tử là struct nhưng bản thân mảng là reference type. `view` và `bag` là cùng một mảng.'},
{id:'rf3',q:'Cất một số int vào biến object. In ra gì?',c:R`int gold = 1;
object box = gold;
gold = 2;
Console.WriteLine(box);`,o:'1',e:'Đây là boxing: C# chép giá trị 1 vào một object mới trên heap. Sửa `gold` sau đó không đụng tới bản chép.'},
{id:'rf4',q:'Slot là struct. Vì sao đoạn này không biên dịch được?',c:R`foreach (var slot in slots)
    slot.Count = 0;`,a:['slot là bản sao chỉ đọc, sửa nó là vô nghĩa','foreach chỉ dùng được với list chứa class','Phải gọi slots.ToList() trước khi duyệt','Count phải là property thì mới gán được'],e:'Dùng vòng `for`, lấy phần tử ra, sửa rồi gán lại vào `slots[i]`.'},
{id:'rf5',q:'Dictionary có value là struct Slot. Muốn tăng Count của "gem" thì làm thế nào?',a:['Lấy ra biến, tăng Count, rồi gán lại bag["gem"]','Viết thẳng bag["gem"].Count++ là đủ','Gọi bag.TryGetValue rồi tăng Count của biến out','Đổi key từ string sang enum rồi tăng Count'],e:'`bag["gem"]` trả về bản sao. `TryGetValue` cũng đưa ra bản sao, nên không gán lại thì mất.'},
{id:'rf6',q:'ref var lấy chính phần tử trong mảng. In ra gì?',c:R`struct Slot
{
    public int Count;
}

void Test()
{
    var bag = new Slot[2];
    ref var a = ref bag[0];
    var b = bag[1];
    a.Count = 4;
    b.Count = 6;
    Console.WriteLine(bag[0].Count + bag[1].Count);
}

Test();`,o:'4',e:'`a` là tên khác của `bag[0]` nên sửa được mảng. `b` là bản sao nên `bag[1]` vẫn là 0.'},
{id:'rf7',q:'Save chưa có key "gold". In ra gì?',c:R`var save = new Dictionary<string, int>();
int gold = 50; // tiền mặc định
save.TryGetValue("gold", out gold);
Console.WriteLine(gold);`,o:'0',e:'`out` luôn bị gán, kể cả khi không tìm thấy: lúc đó là giá trị mặc định 0. Viết `if (!save.TryGetValue("gold", out gold)) gold = 50;`.'},
{id:'rf8',q:'Lưu lại bàn cờ để undo. In ra gì?',c:R`var board = new List<int> { 1, 2, 3 };
var backup = board;
board.Clear();
Console.WriteLine(backup.Count);`,o:'0',e:'`backup` không phải bản lưu, nó chỉ là tên thứ hai của cùng một list. Cần `new List<int>(board)`.'},
{id:'rf9',q:'Clone một mảng chứa mảng. In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`int[][] grid = { new[] { 1 }, new[] { 2 } };
var copy = (int[][])grid.Clone();
copy[0][0] = 9;
copy[1] = new[] { 7 };
Console.WriteLine(grid[0][0]);
Console.WriteLine(grid[1][0]);`,o:'9 2',e:'`Clone` chép nông: hai mảng ngoài khác nhau, nhưng hàng 0 vẫn dùng chung. Thay cả hàng 1 thì chỉ đổi bản copy.'},
{id:'rf10',q:'Struct được gọi qua interface. In ra gì?',c:R`interface IHit
{
    void Hit();
}

struct Crate : IHit
{
    public int Hp;
    public void Hit() => Hp--;
}

var crate = new Crate { Hp = 3 };
IHit target = crate;
target.Hit();
target.Hit();
Console.WriteLine(crate.Hp);`,o:'3',e:'Gán struct vào biến interface là boxing, tức là tạo bản sao trên heap. Hai cú đánh trúng bản sao đó.'},
{id:'rf11',q:'So sánh hai struct tự viết bằng a == b thì sao?',a:['Lỗi biên dịch, trừ khi struct tự viết toán tử ==','Luôn ra true nếu mọi field bằng nhau','Luôn ra false vì đó là hai bản sao khác nhau','So địa chỉ trong bộ nhớ giống như với class'],e:'Có thể gọi `a.Equals(b)`, nhưng mặc định nó gây boxing. Struct hay so sánh thì nên viết `IEquatable<T>`.'},
{id:'rf12',q:'enemy đang đứng ở x = 0. Sau đoạn này, hai giá trị là gì?',c:R`Transform t = enemy.transform;
Vector3 p = t.position;
enemy.transform.position = new Vector3(5f, 0f, 0f);
// p.x = ?   t.position.x = ?`,a:['p.x là 0, t.position.x là 5','p.x là 5, t.position.x là 5','p.x là 0, t.position.x là 0','p.x là 5, t.position.x là 0'],e:'`Transform` là class nên `t` luôn thấy vị trí mới. `Vector3` là struct nên `p` là vị trí lúc chép.'},
{id:'rf13',q:'Unit là class. In ra gì?',c:R`class Unit
{
    public int Hp;
}

var team = new List<Unit> { new Unit { Hp = 10 }, new Unit { Hp = 20 } };
var first = team[0];
team[0] = team[1];
first.Hp = 1;
Console.WriteLine(team[0].Hp);`,o:'20',e:'`team[0] = team[1]` chỉ đổi ô 0 sang con thứ hai. `first` vẫn chỉ con cũ, giờ không còn trong list.'},
{id:'rf14',q:'Boss là class. Dòng cuối cho kết quả gì?',c:R`void Prepare(Boss b)
{
    if (b == null)
        b = new Boss { Hp = 100 };
}

Boss boss = null;
Prepare(boss);
Debug.Log(boss.Hp);`,a:['NullReferenceException, vì boss vẫn là null','In ra 100, vì Boss là class nên được dùng chung','In ra 0, vì Hp chưa được gán bên ngoài hàm','Lỗi biên dịch, vì không được truyền null vào hàm'],e:'Hàm chỉ gán object mới cho biến riêng `b`. Nên trả object về bằng `return`, hoặc dùng `ref`.'},
{id:'rf15',q:'Hai con quái nhận cùng một danh sách đồ rơi. In ra gì?',c:R`class Enemy
{
    public List<string> Drops;
}

var common = new List<string> { "gold" };
var slime = new Enemy { Drops = common };
var boss = new Enemy { Drops = common };
boss.Drops.Add("gem");
Console.WriteLine(slime.Drops.Count);`,o:'2',e:'Cả hai cùng giữ một list, nên slime cũng rơi gem. Mỗi con cần `new List<string>(common)`.'},
{id:'rf16',q:'Thứ nào hợp để viết thành struct nhất?',a:['Toạ độ hàng và cột của một ô','Con boss có máu và trạng thái','Kho đồ đang mở của người chơi','Popup nhận thưởng cuối màn'],e:'Toạ độ nhỏ, ít đổi và chỉ mang nghĩa một giá trị. Ba thứ còn lại có danh tính riêng và được nhiều nơi dùng chung.'},
{id:'rf17',q:'Gọi hàm của struct nằm trong List. In ra gì?',c:R`struct Tile
{
    public int Hp;
    public void Damage(int n) => Hp -= n;
}

var tiles = new List<Tile> { new Tile { Hp = 10 } };
tiles[0].Damage(3);
Console.WriteLine(tiles[0].Hp);`,o:'10',e:'Code biên dịch bình thường nhưng `tiles[0]` trả về bản sao, nên trừ máu xong là mất. Lỗi này khó thấy vì không có cảnh báo.'}
]});
