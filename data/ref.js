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
cells[3] = cell;    // gán lại vào list`, e:'Đúng khi `Cell` là struct. Nếu `Cell` là class thì đoạn đầu đã đủ.'}
],
qs:[
{id:'r1',q:'Đoạn này in ra gì?',c:R`struct Enemy { public int Hp; }

var list = new List<Enemy> { new Enemy { Hp = 10 } };
var e = list[0];
e.Hp = 5;
Console.WriteLine(list[0].Hp);`,o:'10',e:'`Enemy` là struct nên `e` là bản sao. Muốn sửa phần tử trong list phải gán lại `list[0] = e;`.'},
{id:'r2',q:'Đoạn này in ra gì?',c:R`class Enemy { public int Hp; }

void Hit(Enemy e)   { e.Hp = 5; }
void Reset(Enemy e) { e = new Enemy { Hp = 100 }; }

var a = new Enemy { Hp = 10 };
Hit(a);
Reset(a);
Console.WriteLine(a.Hp);`,o:'5',e:'`Hit` sửa object chung nên `a.Hp` thành 5. `Reset` chỉ cho biến `e` trỏ sang object mới, `a` không đổi.'},
{id:'r3',q:'Giống câu trên nhưng Enemy là struct. In ra gì?',c:R`struct Enemy { public int Hp; }

void Hit(Enemy e)   { e.Hp = 5; }
void Reset(Enemy e) { e = new Enemy { Hp = 100 }; }

var a = new Enemy { Hp = 10 };
Hit(a);
Reset(a);
Console.WriteLine(a.Hp);`,o:'10',e:'Struct truyền vào hàm là chép toàn bộ. Cả hai hàm chỉ sửa bản sao của mình.'},
{id:'r4',q:'Đoạn này in ra gì?',c:R`void Change(List<int> list)
{
    list.Add(4);
    list.Add(5);
    list = new List<int>();
    list.Add(99);
}

var nums = new List<int> { 1, 2, 3 };
Change(nums);
Console.WriteLine(nums.Count);`,o:'5',e:'Hai lần `Add` đầu sửa list gốc, từ 3 lên 5 phần tử. Sau đó `list` trỏ sang list mới, còn `nums` vẫn trỏ list cũ.'},
{id:'r5',q:'Sau khi gọi Shoot(), target thế nào?',c:R`class Enemy { public int Hp = 10; }
Enemy target = new Enemy();

void Shoot() { Kill(target); }

void Kill(Enemy e)
{
    e.Hp = 0;
    e = null;
}`,a:['Vẫn trỏ tới con quái cũ, Hp = 0','Bằng null','Vẫn trỏ tới con quái cũ, Hp = 10','Gây NullReferenceException'],e:'`e.Hp = 0` có dấu chấm nên sửa object chung. `e = null` chỉ làm biến `e` không trỏ vào đâu nữa, không xoá object và không đụng `target`.'},
{id:'r6',q:'In ra 3 dòng gì? (gõ cách nhau bằng dấu cách)',c:R`void Change(Enemy a, Enemy b, ref Enemy c) // Enemy là class
{
    a.Hp = 0;
    b = null;
    c = null;
}

var x = new Enemy { Hp = 10 };
var y = new Enemy { Hp = 20 };
var z = new Enemy { Hp = 30 };
Change(x, y, ref z);
Console.WriteLine(x.Hp);
Console.WriteLine(y == null);
Console.WriteLine(z == null);`,o:'0 False True',e:'`a.Hp = 0` sửa object chung. `b` là biến riêng của hàm nên `y` không đổi. `c` có `ref` nên chính là `z`, gán null là `z` thành null.'},
{id:'r7',q:'Đoạn này in ra gì?',c:R`void AddOne(int n)       { n++; }
void AddTen(ref int n)   { n += 10; }

int score = 1;
AddOne(score);
AddTen(ref score);
Console.WriteLine(score);`,o:'11',e:'`AddOne` tăng bản sao. `AddTen` có `ref` nên sửa thẳng `score`: 1 + 10 = 11.'},
{id:'r8',q:'Vì sao dòng này không biên dịch được?',c:R`transform.position.x = 5;`,a:['position trả về bản sao, sửa x trên đó là vô nghĩa','x của Vector3 là hằng số, không gán lại được','position chỉ được phép sửa trong FixedUpdate','transform là private nên không truy cập được'],e:'Dòng này chỉ gọi `get` của `position`, không gọi `set`. Hãy lấy ra `var pos`, sửa `pos.x`, rồi gán `transform.position = pos`.'},
{id:'r9',q:'Lần này là mảng, không phải List. In ra gì?',c:R`struct Enemy { public int Hp; }

var arr = new Enemy[1];
arr[0].Hp = 7;
Console.WriteLine(arr[0].Hp);`,o:'7',e:'`arr[0]` của mảng truy cập thẳng vào phần tử, nên sửa được. `list[0]` của `List` thì trả về bản sao, viết `list[0].Hp = 7` với struct sẽ báo lỗi biên dịch.'},
{id:'r10',q:'string là class. Vậy đoạn này in ra gì?',c:R`void Add(string s) { s += "b"; }

string text = "a";
Add(text);
Console.WriteLine(text);`,o:'a',strict:true,e:'`s += "b"` là `s = s + "b"`: tạo chuỗi mới rồi cho `s` trỏ sang đó. Dấu gán ngay sau tên biến nên `text` không đổi.'},
{id:'r11',q:'Struct chứa một List. In ra gì?',c:R`struct Team { public List<int> Ids; }

var a = new Team { Ids = new List<int> { 1 } };
var b = a;
b.Ids.Add(2);
Console.WriteLine(a.Ids.Count);`,o:'2',e:'Chép struct là chép từng field. Field `Ids` chứa địa chỉ, nên `a.Ids` và `b.Ids` cùng trỏ một list.'},
{id:'r12',q:'Đoạn này in ra gì?',c:R`class Enemy { public int Hp; }

var a = new Enemy { Hp = 1 };
var b = new Enemy { Hp = 1 };
Console.WriteLine(a == b);`,o:'False',e:'Với class, `==` mặc định so xem có phải **cùng một object** không, không so nội dung.'},
{id:'r13',q:'out khác ref ở điểm nào?',a:['out bắt buộc hàm phải gán giá trị cho tham số','out chỉ dùng được với class, ref thì với struct','out truyền một bản sao, ref truyền biến gốc','out chỉ dùng được một lần trong mỗi hàm'],e:'Biến truyền qua `ref` phải có giá trị sẵn. Biến truyền qua `out` thì không cần, như `Physics.Raycast(ray, out hit)` hay `dict.TryGetValue(key, out var v)`.'},
{id:'r14',q:'Enemy là class. In ra gì?',c:R`class Enemy { public int Hp = 10; }

var list = new List<Enemy> { new Enemy(), new Enemy() };
foreach (var e in list)
    e.Hp = 0;
Console.WriteLine(list[0].Hp);`,o:'0',e:'`e` chứa địa chỉ của phần tử thật nên sửa `e.Hp` là sửa object trong list. Nếu `Enemy` là struct thì dòng này không biên dịch được.'},
{id:'r15',q:'In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`void Swap(int x, int y)
{
    int t = x;
    x = y;
    y = t;
}

int a = 1, b = 2;
Swap(a, b);
Console.WriteLine(a);
Console.WriteLine(b);`,o:'1 2',e:'Hàm chỉ đổi chỗ hai bản sao. Dùng `ref`, hoặc viết gọn `(a, b) = (b, a);`.'},
{id:'r16',q:'Enemy là class. In ra gì?',c:R`class Enemy { public int Hp = 10; }

var arr = new Enemy[3];
Console.WriteLine(arr[0] == null);`,o:'True',e:'`new Enemy[3]` tạo 3 ô trống, chưa tạo con quái nào. Phải gán `arr[0] = new Enemy();` trước khi dùng.'},
{id:'r17',q:'In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`class Enemy { public int Hp = 10; }

var a = new List<Enemy> { new Enemy() };
var b = new List<Enemy>(a);
b[0].Hp = 0;
b.Clear();
Console.WriteLine(a.Count);
Console.WriteLine(a[0].Hp);`,o:'1 0',e:'`b` là list riêng nên `Clear` không ảnh hưởng `a`. Nhưng hai list chứa cùng một con quái, nên máu của nó đổi ở cả hai nơi.'}
]});
