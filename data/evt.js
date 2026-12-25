TOPIC({id:'evt', n:'Delegate và event', th:[
 '`Action` là biến chứa hàm. Dùng `+=` thì chứa được nhiều hàm, gọi theo thứ tự đăng ký.',
 'Có từ khoá `event`: bên ngoài class chỉ được `+=` và `-=`, không được gọi hay gán đè.',
 'Chưa ai đăng ký thì delegate là `null`. Gọi an toàn bằng `OnDied?.Invoke()`. Delegate không phải object của Unity nên dùng `?.` được.',
 'Quên `-=` thì nơi phát event vẫn giữ tham chiếu tới subscriber: rò rỉ bộ nhớ, hoặc callback chạy trên object đã destroy.',
 'Đăng ký ở `OnEnable`, gỡ ở `OnDisable`. Dùng tên hàm, không dùng lambda viết trực tiếp vì `-=` sẽ không tìm thấy.'],
qs:[
{id:'e1',q:'In ra gì? (gõ cách nhau bằng dấu cách)',c:R`Action act = null;
act += () => Console.WriteLine("A");
act += () => Console.WriteLine("B");
act();`,o:'A B',e:'`+=` trên delegate null vẫn hợp lệ. Các hàm được gọi theo thứ tự đăng ký.'},
{id:'e2',q:'Chưa ai đăng ký OnDied mà gọi Die() thì sao?',c:R`public event Action OnDied;
void Die() { OnDied(); }`,a:['NullReferenceException, sửa bằng OnDied?.Invoke()','Không có gì xảy ra','Lỗi biên dịch','Chờ tới khi có người đăng ký rồi mới gọi'],e:'Delegate chưa có hàm nào là `null`. `?.Invoke()` chỉ gọi khi khác null. Delegate là class C# thường nên dùng `?.` an toàn.'},
{id:'e3',q:'Popup được bật, tắt, rồi bật lại. Player chết một lần thì Show chạy mấy lần?',c:R`void OnEnable() { player.OnDied += Show; }
// không có OnDisable`,o:'2',e:'`OnEnable` chạy hai lần nên `Show` được đăng ký hai lần. Tắt popup không tự gỡ đăng ký.'},
{id:'e4',q:'Object bị tắt rồi bật lại thì còn nhận event không?',c:R`void Start()     { player.OnDied += Show; }
void OnDisable() { player.OnDied -= Show; }`,a:['Không, vì Start chỉ chạy một lần nên không đăng ký lại','Có, vì Start chạy lại khi bật','Có, vì OnDisable không gỡ được','Có, nhưng Show bị gọi hai lần'],e:'Tắt object thì `OnDisable` gỡ đăng ký. Bật lại chỉ có `OnEnable` chạy. Hãy đăng ký ở `OnEnable` cho cân cặp.'},
{id:'e5',q:'Code này có gỡ đăng ký được không?',c:R`void OnEnable()  { player.OnDied += () => ShowPopup(); }
void OnDisable() { player.OnDied -= () => ShowPopup(); }`,a:['Không, hai lambda là hai hàm khác nhau','Có, vì nội dung giống nhau','Không, và sẽ báo lỗi khi chạy','Có, nhưng chỉ lần đầu'],e:'`-=` không tìm thấy hàm khớp thì bỏ qua, không báo lỗi. Dùng thẳng tên hàm: `player.OnDied += ShowPopup;` và `-= ShowPopup;`.'},
{id:'e6',q:'Từ khoá event thêm giới hạn gì so với public Action?',a:['Bên ngoài class chỉ được += và -=','Chỉ cho đăng ký một hàm','Tự gỡ đăng ký khi object bị destroy','Hàm được gọi trên thread khác'],e:'Nhờ vậy bên ngoài không thể tự gọi event hoặc gán `= null` làm mất các subscriber khác.'},
{id:'e7',q:'Hàm A ném exception thì B có chạy không?',c:R`OnDied += A; // A ném exception
OnDied += B;
OnDied?.Invoke();`,a:['Không, exception ngắt chuỗi gọi','Có, mỗi hàm chạy độc lập','Có, nhưng chạy ở frame sau','B chạy trước A'],e:'Các hàm được gọi lần lượt trong cùng một lời gọi. Một subscriber lỗi có thể làm các subscriber sau không nhận được event.'},
{id:'e8',q:'Func chứa hai hàm thì trả về gì?',c:R`Func<int> f = () => 1;
f += () => 2;
Console.WriteLine(f());`,o:'2',e:'Cả hai hàm đều chạy, nhưng chỉ nhận được kết quả của hàm cuối cùng.'},
{id:'e9',q:'Đoạn này in ra gì?',c:R`int n = 0;
void Hit() { n++; }

Action act = null;
act += Hit;
act += Hit;
act += Hit;
act -= Hit;
act();
Console.WriteLine(n);`,o:'2',e:'Mỗi `-=` chỉ gỡ **một** lần đăng ký. Đăng ký thừa thì gỡ một lần không sạch, nên phải giữ `+=` và `-=` theo cặp.'},
{id:'e10',q:'Script đăng ký vào static event rồi chuyển scene mà không gỡ. Chuyện gì xảy ra?',a:['Event vẫn giữ script cũ và gọi vào object đã destroy','Unity tự xoá đăng ký khi đổi scene','Event tự thành null','Scene mới không load được'],e:'Biến static sống theo chương trình, không theo scene. Đây là nguồn rò rỉ bộ nhớ và `MissingReferenceException` rất hay gặp.'},
{id:'e11',q:'Đoạn này in ra gì?',c:R`Action a = () => Console.WriteLine("X");
Action b = a;
b += () => Console.WriteLine("Y");
a();`,o:'X',e:'Delegate không sửa được. `b += ...` tạo delegate mới và gán cho `b`, còn `a` vẫn chỉ có X.'}
]});
