TOPIC({id:'clo', n:'Lambda và closure',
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
Console.WriteLine(get());`,o:'15',e:'Cả hai lambda và code bên ngoài đều dùng chung một biến `n`, không ai có bản riêng.\n`add()`: n = 5.\n`n *= 2`: n = 10.\n`add()`: n = 15. `get()` đọc `n` lúc này nên ra 15.'},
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
Console.WriteLine(target.Hp);`,o:'10 17',e:'Lambda nhớ **biến** `target`, không nhớ con quái đang nằm trong biến lúc bắn.\nTrước khi đạn trúng, `target` đã đổi sang con 20 máu. Đạn trừ 3 vào con mới: 17. Con cũ vẫn 10.\nMuốn trúng đúng con lúc bắn, hãy chép ra biến riêng: `var locked = target;` rồi dùng `locked` trong lambda.'},
{id:'cl3',q:'Hàm trả về lambda. In ra gì?',c:R`Func<int, int> Mul(int k)
{
    return x => x * k;
}

var twice = Mul(2);
var triple = Mul(3);
Console.WriteLine(twice(triple(4)));`,o:'24',e:'Mỗi lần gọi `Mul` tạo ra một biến `k` mới, nên `twice` nhớ số 2 còn `triple` nhớ số 3.\nTính từ trong ra: `triple(4)` là 12, rồi `twice(12)` là 24.'},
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
    click();`,o:'02 12 02 12',e:'`cx` khai báo bên trong vòng lặp, nên mỗi nút có một số riêng: 0, 1, 0, 1.\n`y` là biến của vòng `for` ngoài, cả 4 nút dùng chung. Khi bấm thì vòng lặp đã xong và `y` đã là 2, nên số thứ hai luôn là 2.\nSửa bằng cách chép cả hai: thêm `int cy = y;`.'},
{id:'cl5',q:'Một biến được chép, một biến không. In ra gì? (cách nhau bằng dấu cách)',c:R`var actions = new List<Action>();
int i = 0;
while (i < 3)
{
    int k = i;
    actions.Add(() => Console.WriteLine(k + i));
    i++;
}
foreach (var a in actions)
    a();`,o:'3 4 5',e:'`k` khai báo trong thân vòng lặp nên mỗi lambda có một số riêng: 0, 1, 2.\n`i` nằm ngoài nên dùng chung. Khi các lambda chạy, vòng lặp đã xong và `i` là 3.\nKết quả: 0 + 3, 1 + 3, 2 + 3.'},
{id:'cl6',q:'Người chơi đóng (destroy) popup sau 0,3 giây. Chuyện gì xảy ra lúc 1 giây?',c:R`// Timer nằm ở object khác và vẫn chạy
Timer.After(1f, () => label.text = "Xong!");`,a:['MissingReferenceException, vì label đã bị huỷ','Không có gì, vì lambda bị huỷ theo popup','Popup tự mở lại để hiện chữ "Xong!"','Lambda chạy ngay lúc popup bị đóng'],e:'Lambda không bị huỷ theo popup. `Timer` đang giữ nó, mà `Timer` vẫn sống, nên đúng 1 giây sau nó vẫn chạy và chạm vào `label` đã mất.\nCách sửa: huỷ hẹn giờ trong `OnDestroy` của popup, hoặc kiểm tra `if (label != null)` bên trong lambda.'},
{id:'cl7',q:'Đổi điều kiện sau khi viết Where. In ra gì?',c:R`var scores = new List<int> { 1, 5, 20 };
int min = 10;
var good = scores.Where(s => s > min);
min = 2;
Console.WriteLine(good.Count());`,o:'2',e:'Hai điều xảy ra cùng lúc. `Where` chưa lọc gì khi bạn viết nó, tới `Count()` mới lọc. Còn lambda thì đọc biến `min` vào lúc chạy.\nKhi `Count()` chạy, `min` đã là 2. Có 5 và 20 lớn hơn 2, nên ra 2.'},
{id:'cl8',q:'Dòng này chạy mỗi khung hình và sinh rác. Cách sửa gọn nhất?',c:R`void Update()
{
    int id = _targetId;
    var target = _enemies.Find(e => e.Id == id);
}`,a:['Thay Find bằng một vòng for thường','Đổi kiểu của id từ int sang var','Thêm từ khoá async trước lambda','Đặt cả dòng đó trong khối try catch'],e:'Lambda dùng biến `id` ở bên ngoài, nên mỗi frame C# phải tạo một object để giữ `id`, cộng thêm object của lambda. Cả hai thành rác ngay sau đó.\nVòng `for` so sánh trực tiếp thì không tạo gì. Đổi `int` thành `var` chỉ là cách viết khác, không thay đổi gì cả.'},
{id:'cl9',q:'Vì sao dòng thứ hai báo lỗi? (C# 9 trở lên)',c:R`int bonus = 5;
Func<int, int> calc = static x => x + bonus;`,a:['Lambda static không được giữ biến bên ngoài','Lambda static phải nằm trong class static','Biến bonus phải khai báo sau lambda','Func<int, int> không nhận lambda một tham số'],e:'Từ `static` trước lambda nghĩa là "tôi hứa không dùng biến nào bên ngoài". Ở đây lại dùng `bonus`, nên C# báo lỗi.\nĐây là công cụ tự canh cho mình: lỡ dùng biến ngoài thì biết ngay lúc viết code, thay vì âm thầm tạo rác khi chạy.'},
{id:'cl10',q:'Có 5 ô quà. Bấm từng ô thì nhận được gì?',c:R`Reward current = null;
foreach (var reward in rewards)
{
    current = reward;
    var slot = Instantiate(slotPrefab, parent);
    slot.OnClick += () => Claim(current);
}`,a:['Ô nào cũng nhận món quà cuối cùng','Mỗi ô nhận đúng món quà của nó','Ô nào cũng nhận món quà đầu tiên','Ô nào cũng gọi Claim với null'],e:'Biến `reward` đúng là mới ở mỗi vòng, nhưng lambda lại dùng `current`. Biến này nằm ngoài vòng lặp nên cả 5 ô dùng chung.\nKhi người chơi bấm, `current` đang là món quà cuối. Chỉ cần đổi thành `Claim(reward)` là đúng.'},
{id:'cl11',q:'Cất lambda vào biến rồi đăng ký và gỡ. In ra gì?',c:R`int count = 0;
Action hit = () => count++;
Action onHit = null;
onHit += hit;
onHit += hit;
onHit -= hit;
onHit();
Console.WriteLine(count);`,o:'1',e:'Cả ba lần đều dùng cùng một biến `hit`, nên C# biết đó là cùng một hàm và gỡ được.\nĐăng ký 2 lần, gỡ 1 lần, còn lại 1 lần. Gọi `onHit()` thì `count` tăng 1.\nNếu viết lambda trực tiếp ở mỗi dòng thì `-=` sẽ không gỡ được gì.'},
{id:'cl12',q:'Popup được mở lần lượt cho món 1, 2, 3 (chỉ ẩn đi, không destroy). Bấm Mua một lần ở lần mở thứ ba thì sao?',c:R`public void Show(int itemId)
{
    gameObject.SetActive(true);
    buyButton.onClick.AddListener(() => Buy(itemId));
}`,a:['Mua cả ba món 1, 2, 3','Mua đúng một món 3','Mua món 3 tới ba lần','Mua đúng một món 1'],e:'Mỗi lần mở popup lại gắn thêm một hàm vào nút, hàm cũ không mất đi. Mở ba lần là nút có ba hàm, mỗi hàm nhớ một `itemId` riêng: 1, 2, 3. Bấm một lần thì cả ba cùng chạy.\nCách sửa: gắn hàm đúng một lần trong `Awake`, còn món đang xem thì lưu vào một field và đọc khi bấm.'}
]});
