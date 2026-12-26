TOPIC({id:'evt', n:'Delegate và event',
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
act();`,o:'A B',e:'Danh sách hàm lúc đầu là A, B, A.\n`-= A` chỉ gỡ **một** lần, và gỡ từ cuối danh sách lên. Chữ A cuối bị gỡ, còn lại A, B.'},
{id:'ev2',q:'Có một dòng viết nhầm = thay vì +=. In ra gì? (cách nhau bằng dấu cách)',c:R`void Sound() => Console.WriteLine("sound");
void Score() => Console.WriteLine("score");
void Shake() => Console.WriteLine("shake");

Action onWin = null;
onWin += Sound;
onWin = Score;
onWin += Shake;
onWin();`,o:'score shake',e:'`onWin += Sound`: danh sách có Sound.\n`onWin = Score`: dấu `=` thay cả danh sách, Sound bị mất, chỉ còn Score.\n`onWin += Shake`: còn Score, Shake.\nKhai báo với từ khoá `event` thì code bên ngoài class không viết `=` được, nên tránh được lỗi này.'},
{id:'ev3',q:'Hai hàm cùng nhận sát thương. In ra gì?',c:R`int total = 0;
Action<int> onHit = null;
onHit += dmg => total += dmg;
onHit += dmg => total += dmg * 2;
onHit(5);
Console.WriteLine(total);`,o:'15',e:'Cả hai hàm đều được gọi, và đều nhận `dmg` là 5.\nHàm đầu cộng 5, hàm sau cộng 5 x 2 = 10. Tổng là 15.'},
{id:'ev4',q:'Thanh máu nghe OnHpChanged để cập nhật. Sẽ thấy lỗi gì?',c:R`public void TakeDamage(int dmg)
{
    OnHpChanged?.Invoke(_hp);
    _hp -= dmg;
}`,a:['Thanh máu luôn chậm hơn một đòn đánh','Thanh máu bị trừ hai lần mỗi đòn','Thanh máu không bao giờ thay đổi','Game báo lỗi vì _hp là private'],e:'Code báo tin trước rồi mới trừ máu, nên thanh máu nhận con số cũ. Đánh lần một, thanh không đổi. Đánh lần hai, nó mới hiện kết quả của lần một.\nQuy tắc nên nhớ: đổi dữ liệu xong rồi mới phát event.'},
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
}`,a:['Chỉ class khai báo event mới được gọi nó','Lớp con không đăng ký được event của cha','Event public thì không dùng được dấu ?.','OnDied phải là static thì Boss mới thấy'],e:'Từ khoá `event` chỉ cho class khai báo được gọi. Ngay cả lớp con như `Boss` cũng bị coi là người ngoài, chỉ được `+=` và `-=`.\nCách làm quen thuộc: trong `Enemy` viết `protected void RaiseDied() => OnDied?.Invoke();`, rồi `Boss` gọi `RaiseDied()`.'},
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
act();`,o:'A A B',e:'Lần gọi đầu, danh sách chỉ có A và đã được chốt. A chạy và thêm B vào, nhưng B phải chờ lượt sau.\nLần gọi hai, danh sách là A, B nên in A rồi B. Lúc này A lại thêm một B nữa cho lượt thứ ba.'},
{id:'ev7',q:'Muốn biết event đang có bao nhiêu hàm để dò lỗi quên gỡ. In ra gì?',c:R`void Refresh()
{
}

Action onBuy = null;
onBuy += Refresh;
onBuy += Refresh;
onBuy += Refresh;
onBuy -= Refresh;
Console.WriteLine(onBuy.GetInvocationList().Length);`,o:'2',e:'Cùng một hàm đăng ký 3 lần thì C# giữ đủ 3, không tự bỏ bản trùng. Gỡ 1 còn 2.\nĐây là mẹo dò lỗi rất tiện: in con số này ra log mỗi lần mở popup. Số cứ tăng dần nghĩa là có chỗ quên gỡ.'},
{id:'ev8',q:'Ví phát OnCoinChanged trong Awake lúc load save. UI đăng ký trong OnEnable nên bị lỡ, hiện 0. Sửa thế nào?',a:['Đăng ký xong, UI tự đọc số tiền hiện tại','Cho ví phát lại event ở mỗi khung hình','Đổi event thành static để không bị lỡ','Đổi Action thành UnityEvent để được lưu lại'],e:'Event giống tiếng gọi: ai có mặt thì nghe, đến sau thì không biết đã có người gọi. UI đăng ký sau khi ví phát tin, nên bị lỡ.\nMẫu nên nhớ: trong `OnEnable`, đăng ký trước, rồi gọi luôn `Refresh(wallet.Coins)` để lấy số hiện tại.'},
{id:'ev9',q:'Người chơi nhặt một đồng xu. Chuyện gì xảy ra?',c:R`void OnEnable()
{
    wallet.OnCoinChanged += GiveBonus;
}

void GiveBonus(int coins)
{
    wallet.Add(1); // Add cộng tiền rồi phát OnCoinChanged
}`,a:['Hai hàm gọi nhau mãi tới khi tràn stack','Người chơi nhận đúng 1 xu thưởng','Unity tự chặn vì event đang được phát','Tiền thưởng được cộng ở khung hình sau'],e:'Nhặt xu làm phát event. `GiveBonus` nghe được thì cộng thêm xu, việc đó lại phát event, và `GiveBonus` lại chạy. Cứ thế mãi tới khi hết chỗ nhớ lời gọi hàm, gọi là tràn stack.\nHãy tách hai event: "vừa nhặt xu" để thưởng thêm, và "số tiền đã đổi" chỉ để cập nhật UI.'},
{id:'ev10',q:'Cộng thưởng từ mọi nơi đăng ký. In ra gì?',c:R`Func<int> bonus = null;
bonus += () => 10;
bonus += () => 20;

int sum = 0;
foreach (Func<int> f in bonus.GetInvocationList())
    sum += f();
Console.WriteLine(sum);`,o:'30',e:'Gọi thẳng `bonus()` thì cả hai hàm đều chạy, nhưng bạn chỉ nhận được kết quả của hàm cuối là 20.\nĐoạn code này lấy danh sách hàm ra, gọi từng cái rồi cộng lại: 10 + 20 = 30.'},
{id:'ev11',q:'Gỡ hàm duy nhất ra khỏi delegate. In ra gì?',c:R`void Show()
{
}

Action act = Show;
act -= Show;
Console.WriteLine(act == null);`,o:'True',e:'Gỡ hàm cuối cùng ra thì biến không thành "danh sách rỗng", mà trở lại thành `null`. Gọi `act()` lúc này sẽ lỗi.\nVì vậy luôn gọi bằng `act?.Invoke()`.'},
{id:'ev12',q:'Project tắt Domain Reload khi vào Play Mode. Bấm Play lần hai thì event static ra sao?',a:['Còn giữ các hàm đăng ký từ lần Play trước','Luôn về null giống như khi mở lại Unity','Bị khoá, không đăng ký thêm được nữa','Tự chuyển thành event thường của scene'],e:'Bình thường mỗi lần bấm Play, Unity nạp lại toàn bộ code và biến static về giá trị ban đầu. Tắt Domain Reload thì vào Play nhanh hơn, nhưng bước này bị bỏ. Các hàm đăng ký ở lần Play trước vẫn còn.\nBạn phải tự xoá, ví dụ `OnWin = null` trong một hàm có `[RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]`.'},
{id:'ev13',q:'Màn chơi sinh ra 30 con quái. UI cần biết mỗi khi có con chết. Cách nào gọn nhất?',a:['Nơi sinh quái nghe từng con rồi phát một event chung','UI gọi FindObjectsOfType mỗi khung hình để đếm','Mỗi con quái tự tìm UI bằng GameObject.Find','Kéo sẵn 30 con quái vào Inspector của UI'],e:'Nơi sinh quái tạo ra từng con nên có sẵn chúng trong tay, việc nghe từng con là tự nhiên nhất. Khi có con chết, nó phát một event chung.\nUI chỉ đăng ký một chỗ, không cần biết có 30 hay 300 con.'},
{id:'ev14',q:'Con quái này được pool dùng lại lần thứ ba rồi chết. AddScore chạy mấy lần? (gõ số)',c:R`void Spawn()
{
    var enemy = _pool.Get();
    enemy.OnDied += AddScore;
}

void AddScore(Enemy enemy)
{
    _score += 10;
    _pool.Release(enemy);
}`,o:'3',e:'Trả về pool không phải là xoá. Con quái vẫn giữ nguyên các hàm đã đăng ký từ những lần trước.\nLấy ra lần 1 có 1 hàm, lần 2 thành 2, lần 3 thành 3. Khi chết, `AddScore` chạy 3 lần, và điểm bị cộng gấp ba.\nSửa bằng cách gỡ ngay trong `AddScore`: `enemy.OnDied -= AddScore;`.'}
]});
