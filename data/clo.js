TOPIC({id:'clo', n:'Lambda và closure', th:[
 'Viết `() => ...` chỉ là **cất hàm lại**. Hàm chỉ chạy khi có người gọi nó.',
 'Lambda giữ **chính biến** bên ngoài, không giữ giá trị lúc được tạo. Khi chạy nó mới mở biến ra đọc.',
 'Vòng `for` chỉ có một biến `i` dùng chung. Khai báo `int copy = i;` **trong thân** vòng lặp thì mỗi vòng có một biến riêng.',
 'Biến của `foreach` là biến mới ở mỗi vòng (từ C# 5), nên không bị lỗi này.',
 'Lambda dùng biến cục bộ bên ngoài sẽ sinh GC allocation, vì C# phải tạo object giữ biến đó.',
 'Lambda dùng field hoặc hàm của class thì giữ luôn cả `this`. Nơi giữ lambda còn sống thì object đó chưa được dọn.',
 'Lambda không dùng gì bên ngoài được C# cache lại, nên không cấp phát mỗi lần chạy.'],
ex:[
{n:'Gắn nút trong vòng lặp', bad:R`for (int i = 0; i < buttons.Length; i++)
    buttons[i].onClick.AddListener(() => Select(i));`, good:R`for (int i = 0; i < buttons.Length; i++)
{
    int index = i;
    buttons[i].onClick.AddListener(() => Select(index));
}`, e:'Mỗi nút giữ một biến `index` riêng. Nếu danh sách nút được dựng lại, nhớ gọi `RemoveAllListeners()` trước khi gắn.'}
],
qs:[
{id:'c1',q:'In ra gì? (gõ các số cách nhau bằng dấu cách)',c:R`var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.WriteLine(i));
foreach (var a in actions) a();`,o:'3 3 3',e:'Cả 3 lambda dùng chung một biến `i`. Lúc chúng chạy, vòng lặp đã xong và `i` bằng 3.'},
{id:'c2',q:'copy nằm trong thân vòng lặp. In ra gì?',c:R`var actions = new List<Action>();
for (int i = 0; i < 3; i++)
{
    int copy = i;
    actions.Add(() => Console.WriteLine(copy));
}
foreach (var a in actions) a();`,o:'0 1 2',e:'Mỗi vòng tạo một biến `copy` mới, nên mỗi lambda có biến riêng.'},
{id:'c3',q:'copy nằm ngoài vòng lặp. In ra gì?',c:R`var actions = new List<Action>();
int copy = 0;
for (int i = 0; i < 3; i++)
{
    copy = i;
    actions.Add(() => Console.WriteLine(copy));
}
foreach (var a in actions) a();`,o:'2 2 2',e:'Chỉ có một biến `copy`. Lần gán cuối là lúc `i = 2`; khi `i` lên 3 thì thân vòng lặp không chạy nữa.'},
{id:'c4',q:'Đoạn này in ra gì?',c:R`int x = 1;
Action act = () => x++;
act();
act();
Console.WriteLine(x);`,o:'3',e:'Lambda giữ chính biến `x`, nên gọi hai lần là tăng `x` thật hai lần.'},
{id:'c5',q:'Bấm nút đầu tiên (vị trí 0) thì chuyện gì xảy ra?',c:R`for (int i = 0; i < buttons.Length; i++)
    buttons[i].onClick.AddListener(() => Select(i));`,a:['Gọi Select với i bằng buttons.Length','Gọi Select(0) đúng như vị trí của nút','Gọi Select lần lượt cho tất cả các nút','Không gọi gì vì lambda đã bị GC dọn'],e:'Khi người chơi bấm thì vòng lặp đã xong từ lâu, `i` là giá trị cuối cùng. Sửa bằng `int index = i;` trong thân vòng lặp.'},
{id:'c6',q:'Dùng foreach thì in ra gì?',c:R`var actions = new List<Action>();
foreach (var n in new[] { 5, 6, 7 })
    actions.Add(() => Console.WriteLine(n));
foreach (var a in actions) a();`,o:'5 6 7',e:'Từ C# 5, biến của `foreach` là biến mới ở mỗi vòng, nên mỗi lambda giữ một giá trị riêng.'},
{id:'c7',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`Func<int> MakeCounter()
{
    int n = 0;
    return () => ++n;
}

var a = MakeCounter();
var b = MakeCounter();
Console.WriteLine(a());
Console.WriteLine(a());
Console.WriteLine(b());`,o:'1 2 1',e:'Mỗi lần gọi `MakeCounter` tạo một biến `n` mới. `a` và `b` giữ hai biến khác nhau, và `n` còn sống chừng nào lambda còn sống.'},
{id:'c8',q:'Đoạn này in ra gì?',c:R`int sum = 0;
Action act = null;
for (int i = 0; i < 3; i++)
    act += () => sum += i;
act();
Console.WriteLine(sum);`,o:'9',e:'Cả 3 lambda đọc cùng một `i`, lúc này bằng 3. Vậy là 3 + 3 + 3 = 9, không phải 0 + 1 + 2.'},
{id:'c9',q:'Lambda nào không capture biến nào nên C# tạo một lần rồi dùng lại?',c:R`int min = 5;
// A
list.RemoveAll(x => x > min);
// B
list.RemoveAll(x => x > 5);`,a:['B','A','Cả hai','Không cái nào'],e:'A dùng biến cục bộ `min` nên mỗi lần chạy phải tạo object giữ biến và delegate mới. B không cần gì từ bên ngoài nên được cache.'},
{id:'c10',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`string name = "A";
Action first = () => Console.WriteLine(name);
name = "B";
Action second = () => Console.WriteLine(name);
first();
second();`,o:'B B',e:'Hai lambda cùng giữ một biến `name`. Lúc chạy, biến đó đã là B.'},
{id:'c11',q:'Đoạn này in ra gì?',c:R`Func<int, int> addOne = x => x + 1;
Func<int, int> twice = x => x * 2;
Console.WriteLine(twice(addOne(3)));`,o:'8',e:'`addOne(3)` ra 4, rồi `twice(4)` ra 8. `Func<int, int>` nghĩa là nhận một `int`, trả về một `int`.'},
{id:'c12',q:'Popup đã đóng nhưng vẫn nằm trong bộ nhớ. Vì sao?',c:R`class Popup : MonoBehaviour
{
    int _score;
    void OnEnable() { Shop.OnBuy += () => _score++; } // OnBuy là static
}`,a:['Lambda dùng _score nên giữ cả popup trong event static','Biến _score kiểu int không bao giờ được GC dọn khỏi heap','MonoBehaviour luôn nằm trong bộ nhớ cho tới khi tắt game','Event static tự tạo thêm một bản sao của popup mỗi lần gọi'],e:'Dùng `_score` nghĩa là dùng `this._score`. Event static giữ lambda, lambda giữ popup. Lambda viết trực tiếp lại không gỡ được, nên hãy dùng hàm có tên.'}
]});
