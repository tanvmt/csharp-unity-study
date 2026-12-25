TOPIC({id:'evt', n:'Delegate và event', th:[
 '`Action` là biến chứa hàm. Dùng `+=` thì chứa được nhiều hàm, gọi theo thứ tự đăng ký.',
 'Có từ khoá `event`: bên ngoài class chỉ được `+=` và `-=`, không được gọi hay gán đè.',
 'Chưa ai đăng ký thì delegate là `null`. Gọi an toàn bằng `OnDied?.Invoke()`. Delegate không phải object của Unity nên dùng `?.` được.',
 'Quên `-=` thì nơi phát event vẫn giữ tham chiếu tới subscriber: rò rỉ bộ nhớ, hoặc callback chạy trên object đã destroy.',
 'Đăng ký ở `OnEnable`, gỡ ở `OnDisable`. Dùng tên hàm, không dùng lambda viết trực tiếp vì `-=` sẽ không tìm thấy.',
 'Khi event đang gọi, danh sách hàm đã được chốt. Gỡ một hàm giữa chừng thì lượt gọi hiện tại vẫn chạy hàm đó.',
 '`UnityEvent` gắn được trong Inspector, hợp cho designer. `event Action` gọn, nhanh hơn và dễ tìm nơi dùng bằng IDE.',
 'Gửi kèm dữ liệu cần thiết qua tham số (`Action<int>`), để người nghe không phải quay lại hỏi nơi phát.'],
ex:[
{n:'Đăng ký và gỡ theo cặp', bad:R`void Start()
{
    player.OnDied += () => ShowPopup();
}`, good:R`void OnEnable()
{
    player.OnDied += ShowPopup;
}

void OnDisable()
{
    player.OnDied -= ShowPopup;
}`, e:'Dùng tên hàm thì `-=` mới tìm thấy. `OnDisable` chạy cả khi tắt lẫn khi destroy.'}
],
qs:[
{id:'ev1',q:'Gỡ một hàm đã đăng ký hai lần. In ra gì? (cách nhau bằng dấu cách)',c:R`void A() => Console.WriteLine("A");
void B() => Console.WriteLine("B");

Action act = A;
act += B;
act += A;
act -= A;
act();`,o:'A B',e:'`-=` chỉ gỡ một lần, tính từ cuối danh sách. A đăng ký đầu tiên vẫn còn.'},
{id:'ev2',q:'Có một dòng viết nhầm = thay vì +=. In ra gì? (cách nhau bằng dấu cách)',c:R`void Sound() => Console.WriteLine("sound");
void Score() => Console.WriteLine("score");
void Shake() => Console.WriteLine("shake");

Action onWin = null;
onWin += Sound;
onWin = Score;
onWin += Shake;
onWin();`,o:'score shake',e:'Dấu `=` xoá hết hàm đã đăng ký trước đó. Từ khoá `event` ngăn code bên ngoài class mắc lỗi này.'},
{id:'ev3',q:'Hai hàm cùng nhận sát thương. In ra gì?',c:R`int total = 0;
Action<int> onHit = null;
onHit += dmg => total += dmg;
onHit += dmg => total += dmg * 2;
onHit(5);
Console.WriteLine(total);`,o:'15',e:'Mỗi hàm đều nhận 5: hàm đầu cộng 5, hàm sau cộng 10.'},
{id:'ev4',q:'Thanh máu nghe OnHpChanged để cập nhật. Sẽ thấy lỗi gì?',c:R`public void TakeDamage(int dmg)
{
    OnHpChanged?.Invoke(_hp);
    _hp -= dmg;
}`,a:['Thanh máu luôn chậm hơn một đòn đánh','Thanh máu bị trừ hai lần mỗi đòn','Thanh máu không bao giờ thay đổi','Game báo lỗi vì _hp là private'],e:'Event phát đi giá trị cũ. Quy tắc: đổi xong trạng thái rồi mới phát event.'},
{id:'ev5',q:'Boss kế thừa Enemy. Vì sao dòng Invoke báo lỗi?',c:R`class Enemy
{
    public event Action OnDied;
}

class Boss : Enemy
{
    void Explode()
    {
        OnDied?.Invoke();
    }
}`,a:['Chỉ class khai báo event mới được gọi nó','Lớp con không đăng ký được event của cha','Event public thì không dùng được dấu ?.','OnDied phải là static thì Boss mới thấy'],e:'Lớp con cũng bị coi là bên ngoài. Trong `Enemy` viết thêm `protected void RaiseDied() => OnDied?.Invoke();` để lớp con gọi.'},
{id:'ev6',q:'Đăng ký thêm trong lúc event đang chạy. In ra gì? (cách nhau bằng dấu cách)',c:R`Action act = null;
void A()
{
    Console.WriteLine("A");
    act += B;
}

void B()
{
    Console.WriteLine("B");
}

act += A;
act();
act();`,o:'A A B',e:'Lượt đầu danh sách đã chốt, chỉ có A. B được thêm vào nên tới lượt hai mới chạy.'},
{id:'ev7',q:'Muốn biết event đang có bao nhiêu hàm để dò lỗi quên gỡ. In ra gì?',c:R`void Refresh()
{
}

Action onBuy = null;
onBuy += Refresh;
onBuy += Refresh;
onBuy += Refresh;
onBuy -= Refresh;
Console.WriteLine(onBuy.GetInvocationList().Length);`,o:'2',e:'C# không tự bỏ hàm trùng. In `GetInvocationList().Length` ra log: mở popup nhiều lần mà số này tăng dần là đang quên gỡ.'},
{id:'ev8',q:'Ví phát OnCoinChanged trong Awake lúc load save. UI đăng ký trong OnEnable nên bị lỡ, hiện 0. Sửa thế nào?',a:['Đăng ký xong, UI tự đọc số tiền hiện tại','Cho ví phát lại event ở mỗi khung hình','Đổi event thành static để không bị lỡ','Đổi Action thành UnityEvent để được lưu lại'],e:'Event chỉ tới tay ai đã đăng ký vào lúc nó phát. Mẫu nên nhớ: đăng ký, rồi gọi `Refresh(wallet.Coins)` ngay.'},
{id:'ev9',q:'Người chơi nhặt một đồng xu. Chuyện gì xảy ra?',c:R`void OnEnable()
{
    wallet.OnCoinChanged += GiveBonus;
}

void GiveBonus(int coins)
{
    wallet.Add(1); // Add cộng tiền rồi phát OnCoinChanged
}`,a:['Hai hàm gọi nhau mãi tới khi tràn stack','Người chơi nhận đúng 1 xu thưởng','Unity tự chặn vì event đang được phát','Tiền thưởng được cộng ở khung hình sau'],e:'Nghe event rồi lại sửa đúng thứ phát ra event đó là vòng lặp. Tách riêng: event cho việc nhặt xu, event khác cho việc số tiền đổi.'},
{id:'ev10',q:'Cộng thưởng từ mọi nơi đăng ký. In ra gì?',c:R`Func<int> bonus = null;
bonus += () => 10;
bonus += () => 20;

int sum = 0;
foreach (Func<int> f in bonus.GetInvocationList())
    sum += f();
Console.WriteLine(sum);`,o:'30',e:'Gọi thẳng `bonus()` chỉ nhận được 20 của hàm cuối. Muốn đủ kết quả thì duyệt từng hàm.'},
{id:'ev11',q:'Gỡ hàm duy nhất ra khỏi delegate. In ra gì?',c:R`void Show()
{
}

Action act = Show;
act -= Show;
Console.WriteLine(act == null);`,o:'True',e:'Hết hàm thì delegate trở lại `null`, không phải danh sách rỗng. Vì vậy luôn gọi bằng `?.Invoke()`.'},
{id:'ev12',q:'Project tắt Domain Reload khi vào Play Mode. Bấm Play lần hai thì event static ra sao?',a:['Còn giữ các hàm đăng ký từ lần Play trước','Luôn về null giống như khi mở lại Unity','Bị khoá, không đăng ký thêm được nữa','Tự chuyển thành event thường của scene'],e:'Tắt Domain Reload thì biến static không được đặt lại. Đặt `OnWin = null` trong hàm có `[RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]`.'},
{id:'ev13',q:'Màn chơi sinh ra 30 con quái. UI cần biết mỗi khi có con chết. Cách nào gọn nhất?',a:['Nơi sinh quái nghe từng con rồi phát một event chung','UI gọi FindObjectsOfType mỗi khung hình để đếm','Mỗi con quái tự tìm UI bằng GameObject.Find','Kéo sẵn 30 con quái vào Inspector của UI'],e:'Nơi sinh quái đã có sẵn từng con trong tay. UI chỉ cần đăng ký một chỗ và không phải biết có bao nhiêu quái.'},
{id:'ev14',q:'Con quái này được pool dùng lại lần thứ ba rồi chết. AddScore chạy mấy lần? (gõ số)',c:R`void Spawn()
{
    var enemy = _pool.Get();
    enemy.OnDied += AddScore;
}

void AddScore(Enemy enemy)
{
    _score += 10;
    _pool.Release(enemy);
}`,o:'3',e:'Object từ pool vẫn giữ các hàm đã đăng ký lần trước. Gỡ `enemy.OnDied -= AddScore;` ngay trong `AddScore`.'}
]});
