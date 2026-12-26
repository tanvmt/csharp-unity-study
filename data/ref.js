TOPIC({id:'ref', n:'Value, reference, ref',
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
Console.WriteLine(a.S.Hp);`,o:'7',e:'`var s = a.S` chép struct ra một bản riêng. Gán 9 cho bản đó thì `a` không đổi, vẫn là 5.\n`var b = a` chỉ chép địa chỉ, vì `Unit` là class. `a` và `b` là cùng một object, nên cộng 2 qua `b` thì `a` cũng thấy: 5 + 2 = 7.'},
{id:'rf2',q:'Gán mảng struct sang biến khác. In ra gì?',c:R`struct Slot
{
    public int Count;
}

var bag = new Slot[2];
var view = bag;
view[0].Count = 3;
Console.WriteLine(bag[0].Count);`,o:'3',e:'`Slot` là struct nên dễ tưởng `view` là bản chép. Nhưng thứ được gán ở đây là **mảng**, mà mảng nào cũng là class.\n`view` và `bag` cùng chỉ tới một mảng, nên sửa qua tên nào cũng như nhau.'},
{id:'rf3',q:'Cất một số int vào biến object. In ra gì?',c:R`int gold = 1;
object box = gold;
gold = 2;
Console.WriteLine(box);`,o:'1',e:'`object` chỉ chứa được địa chỉ. Khi gán số vào đó, C# tạo một cái hộp trên heap rồi chép số 1 vào hộp. Việc này gọi là **boxing**.\nSau đó `gold` đổi thành 2, nhưng con số trong hộp vẫn là 1.'},
{id:'rf4',q:'Slot là struct. Vì sao đoạn này không biên dịch được?',c:R`foreach (var slot in slots)
    slot.Count = 0;`,a:['slot là bản sao chỉ đọc, sửa nó là vô nghĩa','foreach chỉ dùng được với list chứa class','Phải gọi slots.ToList() trước khi duyệt','Count phải là property thì mới gán được'],e:'Mỗi vòng, `slot` là một bản chép của phần tử trong list. Sửa bản chép thì list không đổi, nên C# chặn luôn để bạn khỏi nhầm.\nCách đúng là dùng `for`: lấy `slots[i]` ra biến, sửa, rồi gán lại vào `slots[i]`.'},
{id:'rf5',q:'Dictionary có value là struct Slot. Muốn tăng Count của "gem" thì làm thế nào?',a:['Lấy ra biến, tăng Count, rồi gán lại bag["gem"]','Viết thẳng bag["gem"].Count++ là đủ','Gọi bag.TryGetValue rồi tăng Count của biến out','Đổi key từ string sang enum rồi tăng Count'],e:'`bag["gem"]` đưa cho bạn một bản chép của struct. Tăng `Count` trên bản chép thì trong Dictionary vẫn là số cũ, nên phải gán lại.\n`TryGetValue` cũng chỉ đưa ra bản chép. Nếu `Slot` là class thì không cần bước gán lại này.'},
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

Test();`,o:'4',e:'`ref var a = ref bag[0]` nghĩa là `a` chính là ô 0, chỉ khác tên gọi. Gán 4 cho `a` là gán vào mảng.\n`var b = bag[1]` thì chép ra bản riêng. Gán 6 cho `b`, ô 1 vẫn là 0.\nTổng là 4 + 0 = 4.'},
{id:'rf7',q:'Save chưa có key "gold". In ra gì?',c:R`var save = new Dictionary<string, int>();
int gold = 50; // tiền mặc định
save.TryGetValue("gold", out gold);
Console.WriteLine(gold);`,o:'0',e:'Tham số `out` luôn bị ghi đè, kể cả khi không tìm thấy khoá. Lúc đó nó nhận giá trị mặc định của kiểu, với `int` là 0. Số 50 vì vậy bị mất.\nMuốn có tiền mặc định, hãy viết: `if (!save.TryGetValue("gold", out gold)) gold = 50;`'},
{id:'rf8',q:'Lưu lại bàn cờ để undo. In ra gì?',c:R`var board = new List<int> { 1, 2, 3 };
var backup = board;
board.Clear();
Console.WriteLine(backup.Count);`,o:'0',e:'`var backup = board` không tạo ra bản lưu nào. Nó chỉ đặt thêm một cái tên cho cùng một list, nên xoá `board` là xoá luôn `backup`.\nMuốn lưu thật thì tạo list mới: `new List<int>(board)`.'},
{id:'rf9',q:'Clone một mảng chứa mảng. In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`int[][] grid = { new[] { 1 }, new[] { 2 } };
var copy = (int[][])grid.Clone();
copy[0][0] = 9;
copy[1] = new[] { 7 };
Console.WriteLine(grid[0][0]);
Console.WriteLine(grid[1][0]);`,o:'9 2',e:'`Clone` tạo mảng ngoài mới, nhưng bên trong vẫn là địa chỉ của các hàng cũ. Đây gọi là **chép nông**.\n`copy[0][0] = 9`: đi vào hàng 0, hàng này dùng chung, nên `grid` cũng thành 9.\n`copy[1] = ...`: chỉ đổi địa chỉ trong mảng `copy`, nên hàng 1 của `grid` vẫn là 2.'},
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
Console.WriteLine(crate.Hp);`,o:'3',e:'Biến kiểu interface chỉ chứa địa chỉ. Khi gán struct vào, C# chép struct vào một cái hộp trên heap (boxing).\nHai lần `Hit()` đều trừ máu của bản trong hộp. `crate` bên ngoài không bị đụng tới, vẫn là 3.'},
{id:'rf11',q:'So sánh hai struct tự viết bằng a == b thì sao?',a:['Lỗi biên dịch, trừ khi struct tự viết toán tử ==','Luôn ra true nếu mọi field bằng nhau','Luôn ra false vì đó là hai bản sao khác nhau','So địa chỉ trong bộ nhớ giống như với class'],e:'C# không tự biết hai struct của bạn thế nào là bằng nhau, nên không có sẵn phép `==`. Bạn phải tự viết nó trong struct.\nTạm thời có thể gọi `a.Equals(b)`, cách này so từng field nhưng sinh rác. Struct cần so sánh nhiều thì nên cài `IEquatable<T>`.'},
{id:'rf12',q:'enemy đang đứng ở x = 0. Sau đoạn này, hai giá trị là gì?',c:R`Transform t = enemy.transform;
Vector3 p = t.position;
enemy.transform.position = new Vector3(5f, 0f, 0f);
// p.x = ?   t.position.x = ?`,a:['p.x là 0, t.position.x là 5','p.x là 5, t.position.x là 5','p.x là 0, t.position.x là 0','p.x là 5, t.position.x là 0'],e:'`p` là `Vector3`, tức là struct: nó là tấm ảnh chụp vị trí lúc x = 0, nên không đổi theo.\n`t` là `Transform`, tức là class: nó chỉ tới đúng transform của enemy. Đọc `t.position` lúc nào thì ra vị trí lúc đó, nên là 5.'},
{id:'rf13',q:'Unit là class. In ra gì?',c:R`class Unit
{
    public int Hp;
}

var team = new List<Unit> { new Unit { Hp = 10 }, new Unit { Hp = 20 } };
var first = team[0];
team[0] = team[1];
first.Hp = 1;
Console.WriteLine(team[0].Hp);`,o:'20',e:'`first` cầm địa chỉ của con quái 10 máu.\n`team[0] = team[1]` đổi địa chỉ ở ô 0 sang con quái 20 máu. `first` không bị ảnh hưởng, vẫn cầm con cũ.\nVì vậy `first.Hp = 1` sửa con cũ, còn `team[0]` là con 20 máu.'},
{id:'rf14',q:'Boss là class. Dòng cuối cho kết quả gì?',c:R`void Prepare(Boss b)
{
    if (b == null)
        b = new Boss { Hp = 100 };
}

Boss boss = null;
Prepare(boss);
Debug.Log(boss.Hp);`,a:['NullReferenceException, vì boss vẫn là null','In ra 100, vì Boss là class nên được dùng chung','In ra 0, vì Hp chưa được gán bên ngoài hàm','Lỗi biên dịch, vì không được truyền null vào hàm'],e:'Bên ngoài, `boss` là tờ giấy trắng. Hàm nhận một tờ chép lại, cũng trắng, rồi ghi địa chỉ con boss mới lên tờ **của nó**. Tờ của bạn vẫn trắng, nên đọc `boss.Hp` là lỗi.\nSửa bằng cách cho hàm trả boss về qua `return`, hoặc dùng `ref`.'},
{id:'rf15',q:'Hai con quái nhận cùng một danh sách đồ rơi. In ra gì?',c:R`class Enemy
{
    public List<string> Drops;
}

var common = new List<string> { "gold" };
var slime = new Enemy { Drops = common };
var boss = new Enemy { Drops = common };
boss.Drops.Add("gem");
Console.WriteLine(slime.Drops.Count);`,o:'2',e:'Cả slime và boss đều cầm địa chỉ của cùng một list `common`. Thêm "gem" qua boss thì slime cũng có gem, nên list có 2 món.\nMuốn mỗi con có danh sách riêng thì chép ra: `Drops = new List<string>(common)`.'},
{id:'rf16',q:'Thứ nào hợp để viết thành struct nhất?',a:['Toạ độ hàng và cột của một ô','Con boss có máu và trạng thái','Kho đồ đang mở của người chơi','Popup nhận thưởng cuối màn'],e:'Toạ độ (3, 5) chỉ là một giá trị. Hai toạ độ giống nhau thì coi như một, không ai cần biết "đó là toạ độ nào".\nBoss, kho đồ và popup thì khác: nhiều nơi cùng dùng và phải thấy cùng một thứ đang thay đổi. Những thứ như vậy phải là class.'},
{id:'rf17',q:'Gọi hàm của struct nằm trong List. In ra gì?',c:R`struct Tile
{
    public int Hp;
    public void Damage(int n) => Hp -= n;
}

var tiles = new List<Tile> { new Tile { Hp = 10 } };
tiles[0].Damage(3);
Console.WriteLine(tiles[0].Hp);`,o:'10',e:'`tiles[0]` đưa ra một bản chép. `Damage(3)` trừ máu trên bản chép đó, rồi bản chép bị bỏ đi. Con số trong list vẫn là 10.\nLỗi này nguy hiểm vì code chạy bình thường, không báo gì. Hãy lấy ra biến, gọi hàm, rồi gán lại.'}
]});
