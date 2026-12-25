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
{id:'cl1',q:'Hai lambda dùng chung một biến. In ra gì?',c:R`int n = 0;
Action add = () => n += 5;
Func<int> get = () => n;
add();
n *= 2;
add();
Console.WriteLine(get());`,o:'15',e:'Cả hai lambda và code bên ngoài đều dùng cùng một biến `n`: 5, rồi 10, rồi 15.'},
{id:'cl2',q:'Đổi mục tiêu trước khi đạn trúng. In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`class Enemy
{
    public int Hp;
}

var target = new Enemy { Hp = 10 };
var first = target;
Action onHit = () => target.Hp -= 3;
target = new Enemy { Hp = 20 };
onHit();
Console.WriteLine(first.Hp);
Console.WriteLine(target.Hp);`,o:'10 17',e:'Lambda giữ biến `target`, không giữ con quái lúc bắn. Muốn trúng con cũ thì chép ra `var locked = target;` rồi dùng `locked`.'},
{id:'cl3',q:'Hàm trả về lambda. In ra gì?',c:R`Func<int, int> Mul(int k)
{
    return x => x * k;
}

var twice = Mul(2);
var triple = Mul(3);
Console.WriteLine(twice(triple(4)));`,o:'24',e:'Mỗi lần gọi `Mul` tạo một biến `k` riêng. 4 × 3 = 12, rồi 12 × 2 = 24.'},
{id:'cl4',q:'Tạo lưới nút 2 x 2. In ra gì? (gõ 4 số có 2 chữ số, cách nhau bằng dấu cách)',c:R`var clicks = new List<Action>();
for (int y = 0; y < 2; y++)
{
    for (int x = 0; x < 2; x++)
    {
        int cx = x;
        clicks.Add(() => Console.WriteLine($"{cx}{y}"));
    }
}
foreach (var click in clicks)
    click();`,o:'02 12 02 12',e:'`cx` được chép riêng cho từng nút, nhưng `y` vẫn dùng chung và đã lên 2. Phải chép cả hai biến.'},
{id:'cl5',q:'Một biến được chép, một biến không. In ra gì? (cách nhau bằng dấu cách)',c:R`var actions = new List<Action>();
int i = 0;
while (i < 3)
{
    int k = i;
    actions.Add(() => Console.WriteLine(k + i));
    i++;
}
foreach (var a in actions)
    a();`,o:'3 4 5',e:'`k` riêng cho từng vòng: 0, 1, 2. `i` dùng chung và lúc chạy đã là 3.'},
{id:'cl6',q:'Người chơi đóng (destroy) popup sau 0,3 giây. Chuyện gì xảy ra lúc 1 giây?',c:R`// Timer nằm ở object khác và vẫn chạy
Timer.After(1f, () => label.text = "Xong!");`,a:['MissingReferenceException, vì label đã bị huỷ','Không có gì, vì lambda bị huỷ theo popup','Popup tự mở lại để hiện chữ "Xong!"','Lambda chạy ngay lúc popup bị đóng'],e:'Lambda sống theo nơi giữ nó là `Timer`, không theo popup. Cần huỷ timer trong `OnDestroy`, hoặc kiểm tra `label != null`.'},
{id:'cl7',q:'Đổi điều kiện sau khi viết Where. In ra gì?',c:R`var scores = new List<int> { 1, 5, 20 };
int min = 10;
var good = scores.Where(s => s > min);
min = 2;
Console.WriteLine(good.Count());`,o:'2',e:'`Where` chưa lọc gì cho tới khi `Count()` chạy. Lúc đó `min` là 2, nên 5 và 20 được tính.'},
{id:'cl8',q:'Dòng này chạy mỗi khung hình và sinh rác. Cách sửa gọn nhất?',c:R`void Update()
{
    int id = _targetId;
    var target = _enemies.Find(e => e.Id == id);
}`,a:['Thay Find bằng một vòng for thường','Đổi kiểu của id từ int sang var','Thêm từ khoá async trước lambda','Đặt cả dòng đó trong khối try catch'],e:'Lambda dùng biến cục bộ `id` nên mỗi lần chạy phải tạo object giữ biến và một delegate mới. Vòng `for` không cần cả hai.'},
{id:'cl9',q:'Vì sao dòng thứ hai báo lỗi? (C# 9 trở lên)',c:R`int bonus = 5;
Func<int, int> calc = static x => x + bonus;`,a:['Lambda static không được giữ biến bên ngoài','Lambda static phải nằm trong class static','Biến bonus phải khai báo sau lambda','Func<int, int> không nhận lambda một tham số'],e:'Thêm `static` là cách nhờ trình biên dịch canh giúp: lỡ capture biến là báo lỗi ngay, không sinh rác âm thầm.'},
{id:'cl10',q:'Có 5 ô quà. Bấm từng ô thì nhận được gì?',c:R`Reward current = null;
foreach (var reward in rewards)
{
    current = reward;
    var slot = Instantiate(slotPrefab, parent);
    slot.OnClick += () => Claim(current);
}`,a:['Ô nào cũng nhận món quà cuối cùng','Mỗi ô nhận đúng món quà của nó','Ô nào cũng nhận món quà đầu tiên','Ô nào cũng gọi Claim với null'],e:'`reward` là biến mới ở mỗi vòng, nhưng lambda lại giữ `current` nằm ngoài vòng lặp. Dùng thẳng `reward` là đúng.'},
{id:'cl11',q:'Cất lambda vào biến rồi đăng ký và gỡ. In ra gì?',c:R`int count = 0;
Action hit = () => count++;
Action onHit = null;
onHit += hit;
onHit += hit;
onHit -= hit;
onHit();
Console.WriteLine(count);`,o:'1',e:'Gỡ được vì cả ba lần đều dùng cùng biến `hit`. Đăng ký 2, gỡ 1, còn chạy 1 lần.'},
{id:'cl12',q:'Popup được mở lần lượt cho món 1, 2, 3 (chỉ ẩn đi, không destroy). Bấm Mua một lần ở lần mở thứ ba thì sao?',c:R`public void Show(int itemId)
{
    gameObject.SetActive(true);
    buyButton.onClick.AddListener(() => Buy(itemId));
}`,a:['Mua cả ba món 1, 2, 3','Mua đúng một món 3','Mua món 3 tới ba lần','Mua đúng một món 1'],e:'Mỗi lần mở lại gắn thêm một lambda, mỗi lambda giữ `itemId` riêng. Gắn listener một lần trong `Awake` và đọc món hiện tại từ một field.'}
]});
