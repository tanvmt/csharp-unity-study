// Lý thuyết của từng chủ đề. s: ví dụ đời thường để hình dung. th: [kết luận, giải thích, code minh hoạ nếu cần].
// Viết cho người mới gặp khái niệm này lần đầu: câu đầy đủ, giải thích thuật ngữ ngay lần đầu xuất hiện.
globalThis.THEORY = {
ref:{s:'Struct giống tờ giấy: đưa cho bạn bè nghĩa là photo ra một bản, họ viết lên bản đó thì tờ của bạn không đổi. Class giống căn nhà: thứ bạn đưa chỉ là tờ ghi địa chỉ. Ai cầm địa chỉ cũng tới đúng căn nhà đó, nên họ sơn lại tường thì bạn cũng thấy.', th:[
['Struct: gán là chép ra bản mới','`int`, `float`, `bool`, `Vector3`, `Color` đều là struct, còn gọi là **value type**. Khi gán sang biến khác hoặc truyền vào hàm, C# chép toàn bộ dữ liệu. Hai bản không còn liên quan tới nhau.',R`int a = 5;
int b = a;   // b là bản chép
b = 9;       // a vẫn là 5`],
['Class: gán là chép địa chỉ','`List`, mảng, `string`, `MonoBehaviour` là class, còn gọi là **reference type**. Biến không chứa object, nó chỉ chứa địa chỉ của object. Gán biến là chép địa chỉ, nên hai biến cùng chỉ tới một object.',R`Enemy a = new Enemy { Hp = 100 };
Enemy b = a;   // cùng một con quái
b.Hp = 0;      // a.Hp cũng là 0`],
['Có dấu chấm là sửa object, chỉ có dấu bằng là đổi biến','Đây là mẹo quan trọng nhất của chủ đề này. `e.Hp = 0` nghĩa là đi tới căn nhà và sửa bên trong, nên ai có địa chỉ cũng thấy. `e = null` chỉ là xoá tờ địa chỉ của riêng `e`. Căn nhà và những tờ địa chỉ khác vẫn nguyên.'],
['Hàm sửa được object, nhưng không đổi được biến của bạn','Khi truyền object vào hàm, hàm nhận một tờ địa chỉ chép lại. Nó tới sửa nhà được, nhưng xoá tờ của nó thì tờ của bạn không sao. Muốn hàm đổi được chính biến của bạn thì thêm `ref` hoặc `out`: lúc này hàm dùng thẳng biến gốc.',R`void Kill(Enemy e)
{
    e.Hp = 0;    // bên ngoài thấy
    e = null;    // bên ngoài không thấy
}`],
['Không sửa trực tiếp được transform.position.x','`transform.position` trông như biến nhưng thật ra là property, tức là một hàm trả về **bản chép** của `Vector3`. Sửa `x` trên bản chép thì vô nghĩa nên C# báo lỗi. Cách đúng là lấy ra, sửa, rồi gán lại.',R`Vector3 p = transform.position;
p.x = 3;
transform.position = p;`],
['Chép List chỉ chép danh sách, không chép từng con quái','`new List<Enemy>(a)` tạo ra danh sách mới, nhưng bên trong vẫn là các địa chỉ cũ. Xoá bớt phần tử ở danh sách mới thì `a` không đổi, còn sửa máu một con quái thì cả hai bên đều thấy. Cách chép này gọi là **chép nông** (shallow copy).'],
['Mảng class mới tạo thì toàn ô trống','`new Enemy[5]` chỉ tạo ra 5 ô để địa chỉ, mỗi ô đang là `null`. Bạn phải tự `new` từng con quái, nếu không sẽ gặp `NullReferenceException`. Mảng struct như `new int[5]` thì mỗi ô có sẵn giá trị 0.'],
['Khi nào dùng struct','Dùng struct khi dữ liệu nhỏ, ít thay đổi, và bản thân nó là một giá trị, ví dụ toạ độ hay màu. Những thứ có danh tính riêng như người chơi, quái, túi đồ thì dùng class.']]},

clo:{s:'Lambda giống mẩu giấy nhắc việc "lấy số ghi trên bảng rồi báo lại". Giấy không ghi con số, nó chỉ ghi "xem trên bảng". Ai đó sửa số trên bảng trước khi bạn làm việc thì bạn sẽ báo số mới.', th:[
['Viết lambda chưa phải là chạy lambda','`() => ...` là một hàm không tên. Viết ra chỉ là cất hàm đó lại, giống viết xong mẩu giấy nhắc việc. Code bên trong chỉ chạy khi có người gọi.',R`Action hello = () => Debug.Log("Xin chào"); // chưa in gì
hello();                                    // bây giờ mới in`],
['Lambda giữ biến, không giữ giá trị','Lambda dùng biến bên ngoài thì nó nhớ chính biến đó, không chụp lại giá trị lúc tạo. Tới khi chạy nó mới mở biến ra đọc. Hiện tượng này gọi là **closure**.',R`int x = 1;
Action show = () => Debug.Log(x);
x = 5;
show();   // in 5, không phải 1`],
['Vì sao nút trong vòng for đều in cùng một số','Cả vòng `for` chỉ có đúng một biến `i`, và mọi lambda đều nhớ biến này. Khi người chơi bấm nút thì vòng lặp đã xong, `i` đã bằng số cuối cùng. Cách sửa là khai báo một biến mới bên trong thân vòng lặp, vì mỗi vòng sẽ có một biến riêng.',R`for (int i = 0; i < 3; i++)
{
    int index = i;   // mỗi vòng một biến riêng
    buttons[i].onClick.AddListener(() => Select(index));
}`],
['Vòng foreach không bị lỗi này','Từ C# 5, mỗi vòng `foreach` tự tạo một biến mới. Lambda dùng thẳng biến đó vẫn đúng.'],
['Lambda dùng biến bên ngoài thì tạo ra rác','Để giữ biến sống lâu hơn hàm chứa nó, C# phải tạo một object nhỏ chứa biến đó. Mỗi lần tạo là thêm một object bộ dọn rác (GC) phải dọn. Trong `Update` chuyện này lặp lại mỗi frame, nên hãy tránh.'],
['Lambda dùng field thì giữ luôn cả object','Lambda gọi hàm hoặc đọc field của class thì nó phải nhớ cả `this`. Ví dụ một manager sống suốt game giữ lambda của popup, thì popup đó đóng rồi vẫn chưa được dọn khỏi bộ nhớ.'],
['Lambda không dùng gì bên ngoài thì gần như miễn phí','Ví dụ `x => x * 2` chỉ dùng tham số của nó. C# tạo một lần rồi dùng lại mãi, nên không tạo rác ở những lần sau.']]},

evt:{s:'Event giống kênh YouTube. Kênh đăng video mà không cần biết ai xem. Người xem tự bấm đăng ký để nhận thông báo, và phải tự huỷ đăng ký khi không muốn nhận nữa.', th:[
['Action là biến chứa hàm','Biến `int` chứa số, còn biến `Action` chứa hàm. Loại biến chứa hàm gọi chung là **delegate**. Dùng `+=` để cất thêm hàm vào, và khi gọi thì các hàm chạy lần lượt theo thứ tự đăng ký.',R`Action onDied = PlaySound;
onDied += ShowGameOver;
onDied();   // PlaySound chạy trước, rồi ShowGameOver`],
['Từ khoá event là để bảo vệ','Không có `event`, class khác có thể tự gọi `OnDied`, hoặc lỡ viết `=` làm mất hết các hàm đã đăng ký. Thêm `event` thì bên ngoài chỉ được `+=` và `-=`. Chỉ class chủ mới được gọi.'],
['Gọi event phải phòng khi chưa ai đăng ký','Chưa ai đăng ký thì event đang là `null`, gọi thẳng sẽ lỗi. Dấu `?.` nghĩa là "có người nghe thì mới gọi". Event không phải object của Unity nên dùng `?.` ở đây an toàn.',R`OnDied?.Invoke();`],
['Quên huỷ đăng ký là lỗi hay gặp nhất','Nơi phát event nhớ mọi hàm đã đăng ký. Popup bị destroy mà chưa `-=` thì nơi phát vẫn giữ popup đó và vẫn gọi hàm của nó. Kết quả là lỗi khi chạm vào object đã destroy, hoặc bộ nhớ cứ tăng dần.'],
['Đăng ký ở OnEnable, huỷ ở OnDisable','Hai hàm này luôn đi theo cặp mỗi lần bật và tắt, nên không bị sót và không bị đăng ký trùng. Hãy dùng tên hàm. Nếu viết lambda trực tiếp thì `-=` không tìm ra, vì hai lambda viết giống nhau vẫn là hai hàm khác nhau.',R`void OnEnable()
{
    health.OnChanged += Redraw;
}
void OnDisable()
{
    health.OnChanged -= Redraw;
}`],
['Huỷ đăng ký giữa lúc event đang chạy','Lúc bắt đầu gọi, danh sách hàm đã được chốt. Hàm A có gỡ hàm B ra thì lượt này B vẫn chạy, từ lượt sau mới thôi. Vì vậy B nên tự kiểm tra xem mình còn dùng được không.'],
['UnityEvent hay event Action','`UnityEvent` hiện trong Inspector, người không viết code kéo thả được, như `onClick` của nút. `event Action` gọn hơn, chạy nhanh hơn và dễ tìm nơi dùng bằng IDE. Trong code thuần, hãy ưu tiên `event Action`.'],
['Gửi kèm dữ liệu người nghe cần','Máu đổi thì gửi luôn số máu mới qua `Action<int>`. Thanh máu chỉ việc hiện ra, không cần quay lại hỏi nhân vật còn bao nhiêu máu.']]},

life:{s:'Vòng đời của object giống một nhân viên. `Awake` là ngày nhận việc, `OnEnable` là mỗi lần vào ca, `Start` là việc phải làm trước ca đầu tiên, `Update` là làm việc, `OnDisable` là tan ca, `OnDestroy` là nghỉ việc hẳn.', th:[
['Thứ tự chạy','`Awake` chạy đầu tiên, rồi `OnEnable`, rồi `Start`, sau đó `Update` chạy mỗi frame. `Awake` và `Start` chỉ chạy một lần trong đời object. `OnEnable` chạy lại mỗi lần object được bật.'],
['Awake lo cho mình, Start mới hỏi người khác','Trong `Awake`, hãy lấy component của chính mình. Lúc đó object khác có thể chưa chuẩn bị xong. Tới `Start` thì các object cùng được nạp với scene đã qua `Awake`, nên hỏi chúng sẽ an toàn hơn.'],
['Tắt component khác với tắt GameObject từ đầu','GameObject đang bật nhưng component bị bỏ tick: `Awake` vẫn chạy, còn `OnEnable` và `Start` chờ tới khi được bật. Cả GameObject bị tắt từ đầu: chưa hàm nào chạy, kể cả `Awake`.'],
['enabled và SetActive','`enabled = false` tắt đúng một component, các component khác vẫn chạy. `SetActive(false)` tắt cả GameObject cùng mọi object con.'],
['Object bị Destroy chưa biến mất ngay','Một object Unity có hai phần: phần trong engine (cái bạn thấy trên màn hình) và phần C# (cái biến của bạn giữ). `Destroy` xoá phần engine vào cuối frame, còn phần C# vẫn nằm đó. Unity sửa lại phép `==` để khi bạn hỏi `obj == null` thì nó trả lời đúng là đã mất.'],
['Đừng dùng ?. và ?? với object của Unity','Hai dấu này không đi qua phép `==` mà Unity đã sửa. Chúng thấy phần C# còn đó nên tưởng object vẫn sống, rồi gọi tiếp và báo lỗi.',R`target?.TakeDamage(5);        // sai: object đã destroy vẫn gọi
if (target != null)
    target.TakeDamage(5);     // đúng`],
['activeSelf và activeInHierarchy','`activeSelf` là công tắc của riêng object. Công tắc bật nhưng object cha đang tắt thì nó vẫn không hiện, giống đèn đã bật mà cả nhà mất điện. Muốn biết nó có thật sự đang bật không thì xem `activeInHierarchy`.'],
['Destroy(this) chỉ gỡ script','`this` là component đang chạy, nên `Destroy(this)` chỉ gỡ component đó và object vẫn đứng trên màn hình. Muốn xoá cả object thì viết `Destroy(gameObject)`.'],
['Hạn chế GameObject.Find','Nó phải dò qua cả scene nên chậm, không thấy object đang tắt, và đổi tên object là hỏng. Tốt hơn là khai báo `[SerializeField]` rồi kéo tham chiếu trong Inspector.']]},

async:{s:'Bạn đặt đồ ăn rồi đi làm việc khác trong lúc chờ. Coroutine và `async` đều là cách chờ mà không đứng yên. Rắc rối nằm ở lúc đồ ăn tới: có thể bạn đã chuyển nhà, tức là object đã bị destroy.', th:[
['Coroutine gắn với GameObject','Coroutine là hàm có thể tạm dừng ở `yield return` rồi chạy tiếp sau. Tắt component bằng `enabled = false` thì nó vẫn chạy. Tắt GameObject hoặc `Destroy` thì nó dừng hẳn, và bật lại object nó cũng **không** chạy tiếp. Muốn chạy thì phải gọi `StartCoroutine` lần nữa.'],
['async không gắn với object','Object bị destroy rồi, code phía sau `await` vẫn chạy tiếp như không có gì xảy ra. Muốn nó dừng theo object, hãy truyền `destroyCancellationToken` (có từ Unity 2022.2). Đó là tín hiệu "huỷ đi" được phát ra khi object bị destroy.',R`await Task.Delay(2000, destroyCancellationToken);`],
['Sau mỗi await, hãy kiểm tra lại mọi thứ','Trong lúc bạn chờ, người chơi có thể đã đóng popup, đổi scene hoặc tiêu hết tiền. Đừng tin những gì đã kiểm tra trước `await`.',R`var data = await Load();
if (this == null) return;   // popup đã mất thì thôi
title.text = data.Name;`],
['Pause game làm WaitForSeconds đứng yên','`WaitForSeconds` đếm theo thời gian trong game. Pause bằng `Time.timeScale = 0` thì thời gian đó dừng, nên nó chờ mãi. Hiệu ứng của menu pause hãy dùng `WaitForSecondsRealtime`, loại đếm theo đồng hồ thật.'],
['Tránh async void','Nơi gọi hàm `async void` không thể chờ nó xong, cũng không bắt được lỗi của nó. Hãy trả về `Task` hoặc `Awaitable`. Ngoại lệ là hàm xử lý sự kiện như bấm nút, vì ở đó bắt buộc phải là `void`. Khi đó bạn nhớ tự `try/catch` bên trong.'],
['Có yield là chờ, không yield là chạy song song','Trong một coroutine, `yield return StartCoroutine(B())` sẽ chờ B xong rồi mới đi tiếp. Chỉ viết `StartCoroutine(B())` thì B chạy phần của nó, còn bạn đi tiếp luôn.'],
['Chờ nhiều việc cùng lúc bằng Task.WhenAll','Tải 3 ảnh, mỗi ảnh 1 giây. Chờ lần lượt mất 3 giây, chờ cùng lúc chỉ khoảng 1 giây. Cách này chỉ dùng được khi các việc không cần kết quả của nhau.',R`await Task.WhenAll(LoadA(), LoadB(), LoadC());`]]},

oop:{s:'Class là bản vẽ, object là món đồ làm theo bản vẽ. Interface giống ổ cắm điện: quạt hay đèn đều cắm được, miễn là đúng loại phích. Ổ cắm không cần biết món đồ đó là gì.', th:[
['virtual và override: gọi theo loại thật','Lớp cha ghi `virtual` nghĩa là "lớp con được viết lại hàm này". Lớp con viết lại bằng `override`. Dù biến khai báo kiểu cha, hàm chạy vẫn là hàm của object thật bên trong.',R`Enemy e = new Boss();
e.Attack();   // chạy Attack của Boss`],
['Dùng new để che hàm thì dễ nhầm','Lớp con viết `new void Attack()` thì không phải viết lại, mà là tạo một hàm khác trùng tên. Lúc này C# chọn theo kiểu của **biến**. Biến kiểu `Enemy` sẽ gọi hàm của `Enemy`, dù bên trong là Boss.'],
['Interface nói "làm được gì"','`IDamageable` chỉ cam kết "có thể nhận sát thương". Quái, thùng gỗ, cửa đều cài được. Viên đạn chỉ cần hỏi "có nhận sát thương không", không cần biết đó là gì. Một class cài được nhiều interface.'],
['Abstract class là lớp cha làm sẵn một phần','Nó chứa được field và code dùng chung, còn phần nào lớp con phải tự viết thì ghi `abstract`. Mỗi class chỉ có một lớp cha. Cần chia sẻ code thì chọn abstract class, chỉ cần chung khả năng thì chọn interface.'],
['Generic: viết một lần, dùng cho nhiều kiểu','Chữ `T` là chỗ trống, điền kiểu gì vào cũng được, như `List<int>` và `List<Enemy>`. Thêm `where T : Component` nghĩa là T bắt buộc phải là Component. Nhờ vậy trong code bạn dùng được `transform`, `gameObject` của nó.'],
['const và readonly','`const` là giá trị cố định ngay từ lúc biên dịch, như số Pi. `readonly` được gán một lần, lúc khai báo hoặc trong constructor. Chú ý: `readonly List` chỉ cấm đổi sang list khác, còn thêm bớt phần tử bên trong vẫn được.'],
['Ép kiểu: ngoặc tròn hay as','`(Boss)e` nghĩa là "tôi chắc đây là Boss", sai thì báo lỗi ngay. `e as Boss` nghĩa là "thử xem có phải Boss không", sai thì trả về `null`. Cách gọn nhất là kiểm tra và lấy ra cùng lúc.',R`if (e is Boss boss)
    boss.EnterPhase2();`],
['Cho đọc nhưng không cho sửa','Với `private set`, ai cũng xem được máu, nhưng chỉ class này đổi được. Khi máu bị sai, bạn chỉ cần tìm trong một file.',R`public int Hp { get; private set; }`],
['Extension method: thêm hàm cho class có sẵn','Bạn không sửa được `Transform` của Unity, nhưng viết được hàm trông như của nó. Đó là hàm `static` có chữ `this` ở tham số đầu tiên.',R`public static void ResetLocal(this Transform t)
{
    t.localPosition = Vector3.zero;
}
// dùng: transform.ResetLocal();`],
['Ghép mảnh nhỏ tốt hơn kế thừa nhiều tầng','Quái biết bay, quái biết bắn, rồi quái vừa bay vừa bắn: kế thừa sẽ rối rất nhanh. Hãy tách thành component `Fly` và `Shoot`, con nào cần gì thì gắn cái đó. Unity được thiết kế để làm theo cách này.']]},

data:{s:'ScriptableObject giống tờ thực đơn treo trên tường quán: cả quán dùng chung một tờ. Món khách đang ăn thì mỗi bàn một đĩa riêng. Đừng ghi "đã ăn nửa đĩa" lên thực đơn, vì cả quán sẽ thấy.', th:[
['Serialize là gì','**Serialize** là đổi dữ liệu trong bộ nhớ thành dạng lưu được vào file. Unity làm việc này để nhớ những số bạn nhập trong Inspector. Nó lưu field `public`, hoặc field `private` có `[SerializeField]`. Property thường, `static`, `readonly` và `Dictionary` thì không được lưu.'],
['Số trong Inspector thắng số trong code','`public int hp = 100;` chỉ là giá trị ban đầu khi mới gắn component. Sau đó prefab đã lưu số của riêng nó. Bạn sửa code thành 200 thì prefab cũ vẫn là 100. Đây là câu trả lời cho "sao tôi sửa code mà game không đổi".'],
['Đổi tên field là mất dữ liệu','Unity lưu theo tên field. Đổi `hp` thành `maxHp` thì nó không tìm thấy tên mới trong file, nên trả về mặc định. Thêm dòng dưới đây để chỉ cho Unity biết tên cũ.',R`[FormerlySerializedAs("hp")]
[SerializeField] int maxHp;`],
['ScriptableObject chỉ để số liệu gốc','Đây là file dữ liệu dùng chung, ví dụ "Slime có 50 máu gốc". Trừ máu thẳng vào đó thì mọi con Slime cùng mất máu. Trong Editor, số đã sửa còn nằm lại sau khi tắt Play. Máu hiện tại phải nằm ở từng con quái.'],
['Addressables: mượn thì phải trả','Addressables là hệ thống tải asset khi cần. Nó đếm số lần bạn mượn. Tải xong mà quên `Release` thì bộ đếm không về 0, asset nằm mãi trong bộ nhớ.'],
['Class tự viết muốn hiện trong Inspector','Class C# thường không kế thừa `MonoBehaviour` cần thêm `[System.Serializable]` ở trên đầu. Thiếu dòng này, Unity bỏ qua và Inspector không hiện gì.'],
['Luôn commit file .meta','Mỗi asset có một file `.meta` chứa mã số riêng, gọi là GUID. Prefab và scene tìm asset bằng mã này, không theo tên file. Mất file `.meta` thì Unity sinh mã mới, và mọi chỗ đang dùng asset báo Missing. Cũng vì vậy, hãy di chuyển file bên trong Unity.'],
['OnValidate: bắt lỗi nhập liệu sớm','Hàm này chạy trong Editor mỗi khi ai đó đổi số trong Inspector. Dùng nó để chặn giá trị vô lý, như máu âm, trước khi vào game.']]},

lin:{s:'LINQ giống tờ công thức nấu ăn. Viết công thức chưa làm ra món nào. Mỗi lần có người gọi món, bếp mới nấu, và gọi hai lần thì nấu hai lần. `ToList()` là nấu sẵn một nồi để đó.', th:[
['LINQ chạy trễ','`Where` và `Select` chỉ ghi lại cách lọc, chưa lọc gì. Việc lọc xảy ra khi bạn lấy kết quả bằng `foreach`, `Count()` hoặc `ToList()`. Mỗi lần lấy là lọc lại từ đầu, nên cần dùng nhiều lần thì hãy `ToList()` một lần.',R`var alive = enemies.Where(e => e.Hp > 0); // chưa lọc
enemies.Add(newEnemy);
int n = alive.Count();                    // giờ mới lọc, có cả newEnemy`],
['Chia hai số nguyên thì mất phần lẻ','C# thấy hai bên đều là số nguyên thì trả về số nguyên. Chỉ cần một bên là số thập phân thì kết quả sẽ có phần lẻ. Lỗi này hay làm thanh máu lúc nào cũng trống.',R`5 / 2     // 2
5 / 2f    // 2.5`],
['&& và || dừng sớm','Với `&&`, vế trái đã sai thì chắc chắn cả câu sai, nên vế phải không chạy. Nhờ vậy viết được như dưới đây mà không sợ lỗi null. Với `||` thì ngược lại, vế trái đúng là dừng.',R`if (target != null && target.Hp > 0)
    Attack(target);`],
['finally và using: luôn dọn dẹp','Code trong `finally` chạy kể cả khi hàm `return` sớm, hoặc có lỗi được bắt ở đâu đó. Hãy đặt việc dọn dẹp vào đây, như mở khoá nút. `using` là cách viết gọn cho riêng việc gọi `Dispose()`, tức là đóng file hay kết nối.'],
['Phép % với số âm','`-1 % 5` ra `-1`, không phải 4. Vì vậy bấm "trước đó" ở phần tử đầu tiên sẽ ra chỉ số âm và báo lỗi. Công thức dưới đây luôn cho kết quả từ 0 tới n - 1.',R`int prev = ((i - 1) % n + n) % n;`],
['Any và All với danh sách rỗng','`Any()` hỏi "có ai không", danh sách rỗng thì trả lời `false`. `All(...)` hỏi "có ai vi phạm không", không có ai thì không ai vi phạm, nên trả lời `true`. Cẩn thận: "mọi quái đã chết" cũng đúng khi chưa sinh ra con nào.'],
['Đổi số thập phân sang số nguyên','`(int)2.9f` cắt bỏ phần lẻ, ra 2. `Mathf.RoundToInt` làm tròn tới số gần nhất. Riêng khi đứng đúng giữa, nó chọn số chẵn, nên 2.5 ra 2 và 3.5 ra 4.'],
['Thêm số 0 ở đầu','`D3` nghĩa là hiện ít nhất 3 chữ số. Dùng cho đồng hồ đếm ngược hoặc số màn chơi.',R`$"{7:D3}"            // 007
$"{phut:D2}:{giay:D2}" // 03:05`]]},

gc:{s:'Bộ nhớ giống bàn làm việc. Mỗi lần `new` một class là đặt thêm một tờ giấy lên bàn. Bộ dọn rác (GC) là người dọn bàn: bàn đầy thì họ bảo bạn đứng lên cho họ dọn. Khoảnh khắc đứng lên đó là lúc game bị khựng.', th:[
['Cái gì tạo ra rác','Object của class, mảng và chuỗi nằm trong vùng nhớ gọi là **heap**. Không còn biến nào giữ thì chúng thành rác, và GC phải đi tìm để dọn. Một ít rác không sao. Tạo rác mỗi frame mới là vấn đề.'],
['Những chỗ hay tạo rác trong Update','Ghép chuỗi (`"Điểm: " + score`), dùng LINQ, lambda dùng biến bên ngoài, và các hàm Unity trả về mảng mới như `Physics.RaycastAll`. Cách sửa chung là chỉ làm khi giá trị đổi, hoặc tạo sẵn một lần rồi dùng lại.'],
['Boxing: gói một con số vào hộp','`object` chỉ chứa được địa chỉ, nên khi gán số vào đó, C# phải tạo một cái hộp trên heap để đựng số. Cái hộp này là rác. `List<int>` chứa thẳng số nên không bị.',R`object o = 5;   // tạo một cái hộp trên heap`],
['List tìm chậm, Dictionary tìm nhanh','Tìm trong `List` giống tìm người bằng cách gõ cửa từng nhà: càng đông càng lâu, viết là O(n). `Dictionary` và `HashSet` giống có sẵn số nhà: đi thẳng tới, đông hay ít gần như nhau, viết là O(1). Tra theo id nhiều lần thì dùng `Dictionary`.'],
['Đừng xoá phần tử khi đang foreach','Danh sách đổi giữa lúc đang duyệt thì C# báo lỗi. Hãy dùng `for` chạy từ cuối về đầu. Đi ngược thì phần tử bị dồn lên là những phần tử bạn đã xét rồi, nên không bị bỏ sót.',R`for (int i = list.Count - 1; i >= 0; i--)
    if (list[i].Hp <= 0)
        list.RemoveAt(i);`],
['Biết trước số lượng thì báo trước','`List` đầy thì nó tạo mảng to hơn rồi chép hết sang, và mảng cũ thành rác. Viết `new List<int>(100)` là đặt sẵn 100 chỗ, tránh việc chuyển nhà nhiều lần.'],
['So sánh tag bằng CompareTag','Mỗi lần đọc `other.tag`, Unity tạo ra một chuỗi mới. `other.CompareTag("Enemy")` so sánh mà không tạo chuỗi.'],
['Tạo WaitForSeconds một lần','Trong vòng lặp của coroutine, `yield return new WaitForSeconds(1)` tạo một object mới ở mỗi vòng. Tạo sẵn bên ngoài rồi dùng lại là đủ.',R`var wait = new WaitForSeconds(1f);
while (true)
{
    Tick();
    yield return wait;
}`]]},

perf:{s:'Tối ưu giống đi khám bệnh: đo trước rồi mới kê thuốc. Canvas giống một tấm poster in liền: sửa một chữ là phải in lại cả tấm. Vì vậy phần hay đổi nên in thành tấm riêng.', th:[
['Một chữ đổi, cả Canvas dựng lại','Canvas gộp nhiều hình UI để vẽ một lượt cho nhanh. Khi một phần tử thay đổi, nó phải tính lại việc gộp đó cho cả Canvas. Hãy đặt phần đổi liên tục, như đồng hồ đếm giây, vào một Canvas con riêng.'],
['Tắt Raycast Target ở thứ không bấm','Mỗi lần chạm, Unity kiểm tra mọi phần tử có bật `Raycast Target` xem ngón tay trúng cái nào. Ảnh nền và chữ không cần bấm thì tắt đi. Cách này còn tránh lỗi ảnh trong suốt che mất nút bên dưới.'],
['Update và FixedUpdate','`Update` chạy mỗi frame, còn `FixedUpdate` chạy theo nhịp cố định của physics. Đẩy Rigidbody thì làm trong `FixedUpdate`. Bắt phím bấm một lần thì làm trong `Update`, vì có frame không có `FixedUpdate` nào, và cú bấm đó sẽ bị lỡ.'],
['Object pool: dùng lại thay vì tạo mới','Đạn và hiệu ứng sinh ra rồi mất đi liên tục. Thay vì `Instantiate` và `Destroy`, hãy tắt đi, cất vào kho rồi lấy ra dùng lại. Khi lấy ra nhớ đặt lại trạng thái, nếu không viên đạn mới sẽ mang vận tốc cũ.'],
['Đo trước, sửa sau','Mở **Profiler** để xem mỗi frame tốn thời gian ở đâu. Sửa theo cảm giác thường trúng chỗ không quan trọng. Hãy đo trên máy thật, vì máy tính của bạn mạnh hơn điện thoại rất nhiều.'],
['Frame Debugger: xem vì sao vẽ nhiều lượt','Mỗi lần CPU bảo GPU vẽ gọi là một **draw call**. Frame Debugger cho bạn đi qua từng lượt vẽ, và nói lý do vì sao hai lượt không gộp được với nhau.'],
['Ảnh không nén tốn rất nhiều bộ nhớ','Ảnh RGBA32 tốn 4 byte cho mỗi điểm ảnh. Ảnh 2048 x 2048 vì vậy chiếm 16 MB, dù file PNG chỉ vài trăm KB. Trên mobile hãy nén bằng ASTC.'],
['Hạn chế Animator trên UI','Animator ghi giá trị vào UI mỗi frame, kể cả khi giá trị không đổi, nên Canvas bị dựng lại liên tục. Hiệu ứng ngắn như nút nảy lên thì dùng tween, tức là code đổi giá trị dần dần rồi dừng hẳn.']]},

phys:{s:'Collider là lớp vỏ: nó cho biết hình dạng của vật. Rigidbody là phần thân có khối lượng: nó làm vật rơi, bị đẩy và va chạm. Chỉ có vỏ thì vật giống bức tường, đứng yên một chỗ.', th:[
['Không thấy OnCollisionEnter chạy','Hãy kiểm tra theo thứ tự: cả hai vật có Collider chưa, ít nhất một vật có Rigidbody chưa, tên hàm viết đúng chưa. Physics 2D và 3D là hai thế giới riêng. Collider 2D không bao giờ chạm được Collider 3D.'],
['Is Trigger: đi xuyên hay bị chặn','Bật `Is Trigger` thì vật đi xuyên qua, và bạn nhận `OnTriggerEnter`. Dùng cho đồng xu hoặc vùng vào cửa. Tắt thì vật bị chặn lại, và bạn nhận `OnCollisionEnter`. Dùng cho tường và sàn.'],
['Kinematic: do code điều khiển','Rigidbody bật `Is Kinematic` thì không rơi và không bị ai đẩy. Nó chỉ đi khi code bảo đi, bằng `MovePosition`. Hợp cho thang máy và bệ di chuyển.'],
['Đạn nhanh bay xuyên tường','Physics không tính liên tục, nó tính theo từng bước, mỗi bước 0.02 giây. Đạn bay 100 mét mỗi giây thì mỗi bước nhảy 2 mét, nên có thể nhảy qua bức tường mỏng. Sửa bằng cách đổi Collision Detection sang Continuous, hoặc tự bắn raycast từ vị trí cũ tới vị trí mới.'],
['Layer mask là một hàng công tắc','Hàm raycast nhận một dãy 32 công tắc, mỗi công tắc là một layer. Số 3 không có nghĩa là layer 3, nó có nghĩa là bật công tắc 0 và 1. Muốn bật đúng layer 3 thì viết `1 << 3`, hoặc dễ đọc hơn là dùng tên.',R`int mask = LayerMask.GetMask("Enemy", "Wall");`],
['Hàm NonAlloc: chỉ đọc đúng số lượng trả về','Các hàm này ghi kết quả vào mảng bạn đưa sẵn để không tạo rác. Chúng trả về số lượng trúng. Mảng có 10 ô mà trúng 2 thì chỉ 2 ô đầu là mới, các ô sau là kết quả của lần trước.',R`int n = Physics.RaycastNonAlloc(ray, hits);
for (int i = 0; i < n; i++)   // không dùng hits.Length
    Hit(hits[i]);`],
['Gán vận tốc làm nhân vật không rơi','Trọng lực làm vận tốc `y` tăng dần. Mỗi bước bạn gán cả vector với `y = 0` thì phần rơi bị xoá, nhân vật rơi rất chậm. Hãy giữ lại `y` đang có.',R`rb.linearVelocity = new Vector3(move.x, rb.linearVelocity.y, move.z);`],
['Tắt va chạm không cần thiết','Trong Project Settings có bảng Layer Collision Matrix. Bỏ tick ô "đạn của địch" với "địch" thì chúng không va nhau nữa. Game vừa đúng luật, vừa nhẹ hơn.']]},

arch:{s:'Pattern giống các kiểu sắp xếp nhà bếp mà nhiều đầu bếp thấy hiệu quả. Biết tên để nói chuyện với nhau cho nhanh. Nhưng nấu mì gói thì không cần bếp nhà hàng.', th:[
['Observer: báo tin mà không cần biết ai nghe','Đây chính là event. Nhân vật mất máu thì phát tin "máu đã đổi". Thanh máu, âm thanh, hiệu ứng rung tự nghe và tự làm phần của mình. Thêm một thứ mới thì không phải sửa code nhân vật.'],
['State: mỗi trạng thái một class','Dùng `isJumping`, `isAttacking`, `isDead` cùng lúc thì dễ có tình huống vô lý, như vừa chết vừa nhảy. Với State, nhân vật chỉ ở đúng một trạng thái, và mỗi trạng thái tự lo phần việc của nó.'],
['Strategy: thay cách làm như thay đạn','Khẩu súng giữ một "kiểu bắn". Đổi từ bắn thẳng sang bắn chùm chỉ là thay object kiểu bắn, còn code của khẩu súng giữ nguyên.'],
['Command: biến hành động thành món đồ','Mỗi nước đi là một object biết tự làm (`Execute`) và tự huỷ (`Undo`). Cất các nước đi vào một chồng, bấm hoàn tác thì lấy cái trên cùng ra và gọi `Undo`.'],
['Singleton: tiện, nhưng có giá','Singleton là class chỉ có một bản, và gọi được từ mọi nơi, như `GameManager.Instance`. Vấn đề là nhìn vào class không biết nó phụ thuộc những gì, khó test, và dễ lỗi khi được gọi trước lúc khởi tạo. Dùng ít thôi, cho những thứ thật sự chỉ có một.'],
['Dependency Injection: cần gì thì đưa vào','Tên nghe to nhưng ý rất đơn giản: class không tự đi tìm đồ nghề, mà được người khác đưa cho. Nhìn vào hàm khởi tạo là biết ngay nó cần gì, và khi test thì đưa đồ giả vào được.',R`public Shop(IWallet wallet)
{
    this.wallet = wallet;
}`],
['Tách luật chơi khỏi MonoBehaviour','Viết phần tính điểm, kiểm tra thắng thua bằng class C# thường. `MonoBehaviour` chỉ lo hiển thị và nhận thao tác. Nhờ vậy bạn test luật chơi trong một giây mà không cần mở scene.'],
['Factory: một chỗ chuyên tạo object','Thay vì `Instantiate` quái ở mười nơi, mọi nơi đều gọi `factory.Create("slime")`. Sau này muốn đổi sang dùng pool thì chỉ sửa một chỗ.'],
['MVP: chia UI làm ba vai','**View** hiện hình và báo "nút đã được bấm". **Presenter** quyết định phải làm gì. **Model** giữ dữ liệu. Đổi giao diện thì chỉ sửa View, đổi luật thì không đụng tới View.'],
['Đừng dùng pattern chỉ vì biết nó','Hãy viết cách đơn giản nhất trước. Khi thấy mình chép lại code lần thứ ba, hoặc sửa một chỗ phải sửa theo năm chỗ, đó mới là lúc nghĩ tới pattern.']]},

math:{s:'Vector giống lời chỉ đường "đi về hướng đông 5 bước": có hướng và có độ dài. Phần lớn toán trong game chỉ trả lời ba câu: nó ở hướng nào, cách bao xa, và di chuyển tới đó ra sao.', th:[
['Hướng từ A tới B là B trừ A','Mẹo nhớ là **đích trừ gốc**. Kết quả có cả độ dài. `normalized` giữ nguyên hướng và đưa độ dài về 1, để nhân với tốc độ thì xa hay gần cũng đi nhanh như nhau.',R`Vector3 dir = (target.position - transform.position).normalized;
transform.position += dir * speed * Time.deltaTime;`],
['Dot: trước mặt hay sau lưng','`Vector3.Dot` so hai hướng. Số dương là cùng phía, bằng 0 là vuông góc, số âm là ngược phía. Lấy hướng nhìn của quái so với hướng tới người chơi: dương nghĩa là người chơi ở phía trước nó.'],
['So khoảng cách mà không cần căn bậc hai','Tính khoảng cách thật phải lấy căn, hơi tốn khi làm hàng nghìn lần. Nếu chỉ cần biết có trong tầm hay không, hãy so bình phương với bình phương.',R`if ((b - a).sqrMagnitude < range * range)
    Attack();`],
['Lerp: lấy điểm ở giữa','`Lerp(a, b, 0)` là `a`, `Lerp(a, b, 1)` là `b`, và `0.5` là chính giữa. Giá trị `t` được giữ trong khoảng 0 tới 1. Muốn đi trong đúng nửa giây thì cho `t` chạy dần từ 0 tới 1 trong nửa giây.'],
['MoveTowards: đi đều và tới đúng đích','Mỗi lần gọi, nó tiến tối đa một đoạn bạn cho phép và không bao giờ đi lố. Hợp khi bạn biết tốc độ, còn `Lerp` hợp khi bạn biết thời gian.'],
['position và localPosition','`position` là vị trí trong thế giới. `localPosition` là vị trí so với object cha, giống "ghế thứ hai trên xe buýt": xe chạy thì ghế vẫn là ghế thứ hai. Số trong Inspector là số local.'],
['Đừng cộng trừ trên eulerAngles','Unity lưu góc xoay bằng `Quaternion` rồi mới đổi ra ba góc cho bạn xem. Một hướng có nhiều cách viết, nên góc có thể nhảy từ 0 sang 360. Hãy xoay bằng `transform.Rotate` hoặc `Quaternion.RotateTowards`.'],
['InverseLerp: đang ở bao nhiêu phần','Nó làm ngược với `Lerp`: đưa vào giá trị, nhận lại tỉ lệ từ 0 tới 1. Hợp cho thanh tiến trình.',R`Mathf.InverseLerp(100, 200, 150)   // 0.5`],
['Atan2: đổi hướng thành góc','Có hướng (x, y) và muốn xoay mũi tên theo hướng đó thì dùng `Atan2`. Chú ý `y` đứng trước `x`. Kết quả là radian, nên nhân `Mathf.Rad2Deg` để ra độ.',R`float angle = Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg;`],
['Easing: làm chuyển động mềm hơn','Chỉ cần biến đổi `t` trước khi đưa vào `Lerp`. `t * t` bắt đầu chậm rồi nhanh dần. `1 - (1 - t) * (1 - t)` bắt đầu nhanh rồi chậm dần, rất hợp cho popup trượt vào.']]},

algo:{s:'Thuật toán là cách làm từng bước. Tìm một lá bài trong bộ đã xếp thứ tự nhanh hơn bộ lộn xộn rất nhiều. Với 10 lá thì cách nào cũng được, với 10.000 lá thì cách làm quyết định game mượt hay giật.', th:[
['Trải lưới 2D thành một hàng','Bàn cờ có thể cất trong mảng một chiều, hết hàng này nối tới hàng kia. Lưới rộng 5 ô thì ô ở hàng 2, cột 3 là ô số 2 * 5 + 3 = 13. Chú ý hàng và cột đếm từ 0, và luôn dùng chiều **rộng**.',R`int index = row * width + col;
int row = index / width;
int col = index % width;`],
['Xáo bài công bằng: Fisher-Yates','Đi từ lá cuối về đầu. Mỗi lá đổi chỗ với một lá ngẫu nhiên từ đầu tới chính nó. Mọi thứ tự có khả năng xuất hiện như nhau. `Random.Range` với số nguyên không lấy số cuối, nên phải viết `i + 1`.',R`for (int i = list.Count - 1; i > 0; i--)
{
    int j = Random.Range(0, i + 1);
    (list[i], list[j]) = (list[j], list[i]);
}`],
['BFS: lan ra như giọt mực','Từ ô bắt đầu, xét hết các ô cách 1 bước, rồi các ô cách 2 bước, cứ thế lan ra. Vì đi theo từng lớp nên lần đầu chạm đích là đường ngắn nhất, khi mỗi bước tốn như nhau. BFS dùng `Queue`, tức là ai tới trước xét trước.'],
['DFS: đi hết một ngả rồi mới quay lại','Giống đi mê cung: cứ đi sâu, gặp ngõ cụt thì lùi về ngã rẽ gần nhất. DFS dùng `Stack` hoặc hàm tự gọi lại chính nó. Nó hợp để đếm vùng nối liền, nhưng không đảm bảo đường ngắn nhất.'],
['Luôn đánh dấu ô đã đi qua','Ô A kề ô B thì B cũng kề A. Không đánh dấu thì thuật toán đi qua lại giữa hai ô mãi mãi, và game bị treo.'],
['O(n²) nghĩa là gì','Hai vòng lặp lồng nhau trên `n` phần tử thì số bước là n nhân n. 10 con quái là 100 bước, không sao. 1.000 con là một triệu bước, làm mỗi frame thì giật. Ký hiệu O cho biết số bước tăng nhanh cỡ nào khi dữ liệu nhiều lên.'],
['Seed: ngẫu nhiên mà lặp lại được','Số ngẫu nhiên trong máy tính sinh ra từ một số khởi đầu gọi là **seed**. Cùng seed thì ra cùng một dãy số. Dùng để tái hiện bug, hoặc để mọi người chơi cùng một màn trong ngày.',R`var rng = new System.Random(20261226);`]]},

dbg:{s:'Debug giống làm thám tử: tới hiện trường, thu bằng chứng, loại dần nghi phạm. Sửa thử rồi hy vọng giống bắt đại một người, vụ án chưa xong mà hung thủ vẫn ngoài kia.', th:[
['Đọc lỗi đầu tiên trước','Một lỗi thường kéo theo nhiều lỗi khác. Console có 50 dòng đỏ thì cứ kéo lên trên cùng và sửa cái đầu tiên. Rất có thể 49 dòng kia sẽ biến mất.'],
['Cách đọc stack trace','**Stack trace** là danh sách các hàm đang gọi nhau lúc xảy ra lỗi. Dòng trên cùng là nơi lỗi nổ ra, dòng dưới là hàm đã gọi nó. Hãy tìm từ trên xuống, dòng đầu tiên thuộc file của bạn là nơi nên xem.',R`NullReferenceException
  HealthBar.Redraw ()  HealthBar.cs:24    // nổ ở đây
  Player.TakeDamage () Player.cs:51       // hàm này gọi Redraw`],
['Bốn bước tìm nguyên nhân','Một, tìm cách làm bug xảy ra lại. Hai, liệt kê các nguyên nhân có thể. Ba, đo bằng log hoặc breakpoint để loại bớt. Bốn, chỉ sửa khi nói được "vì A nên B, nên mới thấy lỗi này". Sửa xong thì làm lại bước một để chắc là đã hết.'],
['Log kèm object để tìm ra nó','Có 30 con quái cùng tên mà chỉ một con lỗi. Thêm `this` vào `Debug.Log`, sau đó bấm vào dòng log thì Unity sẽ chỉ ra đúng con đó trong Hierarchy.',R`Debug.Log($"Máu bị âm: {hp}", this);`],
['Tuần trước còn chạy, hôm nay hỏng','`git bisect` tìm commit gây lỗi bằng cách chia đôi. Nó đưa bạn bản ở giữa, bạn trả lời tốt hay hỏng, rồi nó bỏ đi một nửa. 100 commit chỉ cần khoảng 7 lần thử.'],
['Lỗi chỉ có trên điện thoại','Build với tuỳ chọn **Development Build** để lỗi hiện rõ hơn. Cắm máy Android vào máy tính rồi chạy lệnh dưới đây để xem log của Unity trực tiếp.',R`adb logcat -s Unity`]]},

mob:{s:'Trên điện thoại, game của bạn là khách trọ. Chủ nhà là hệ điều hành: họ có thể mời bạn ra bất cứ lúc nào, và không phải lúc nào cũng báo trước. Vậy nên đồ quan trọng phải cất ngay.', th:[
['Đừng đợi lúc thoát mới lưu','Người chơi hay vuốt tắt app, hoặc máy tự đóng app khi thiếu bộ nhớ. Lúc đó `OnApplicationQuit` có thể không chạy. Hãy lưu khi game bị đưa xuống nền, và ngay sau những việc quan trọng như mua đồ hay qua màn.',R`void OnApplicationPause(bool paused)
{
    if (paused)
        Save();
}`],
['Tránh tai thỏ và thanh điều hướng','`Screen.safeArea` cho biết vùng màn hình không bị che. Đặt các nút bên trong vùng này. Ảnh nền thì cứ để tràn ra cả màn hình cho đẹp.'],
['Muốn 60 FPS thì phải tự bật','Trên mobile, Unity mặc định thường chạy 30 FPS để đỡ tốn pin. Đặt dòng dưới đây lúc mở game. Đổi lại máy nóng hơn và nhanh hết pin hơn, nên game giải đố có thể giữ 30.',R`Application.targetFrameRate = 60;`],
['Chạy trong Editor được, build ra thì mất hàm','Khi build IL2CPP, Unity cắt bỏ code mà nó nghĩ không ai dùng để app nhỏ lại. Code chỉ được gọi qua **reflection**, tức là gọi bằng tên lúc đang chạy, thì Unity không nhìn thấy nên cắt nhầm. Thêm `[Preserve]` hoặc khai báo trong file `link.xml` để giữ lại.'],
['Dấu phẩy và dấu chấm','Máy tiếng Việt viết 1,5 còn máy tiếng Anh viết 1.5. Đọc chuỗi "1.5" trên máy tiếng Việt có thể ra 15 hoặc báo lỗi. Khi đọc và ghi file, luôn chỉ định kiểu viết cố định.',R`float.Parse(text, CultureInfo.InvariantCulture)`],
['Đừng tin đồng hồ của người chơi','Chỉnh đồng hồ sang ngày mai là nhận được quà ngày mai. Quà có giá trị thì phải hỏi giờ từ server.']]},

sys:{s:'Thiết kế hệ thống giống vẽ sơ đồ nhà trước khi xây. Đổi vị trí cửa trên giấy mất một phút, đổi khi tường đã xây thì mất một tuần.', th:[
['Bốn câu hỏi trước khi viết code','Ai được sửa dữ liệu này? Lưu vào lúc nào? Đang làm dở mà game tắt thì sao? Sau này phần nào hay đổi nhất? Trả lời được bốn câu này là đã tránh được phần lớn việc phải viết lại.'],
['Chia tính năng làm bốn phần','**Config** là số liệu gốc, như giá của món đồ. **State** là tiến độ của người chơi và được lưu lại. **Logic** là luật, như đủ tiền mới mua được. **View** là thứ nhìn thấy trên màn hình. Lẫn State vào View là nguồn của rất nhiều bug.'],
['Phụ thuộc chỉ đi một chiều','UI được biết logic, logic không được biết UI. Cửa hàng không cần biết có popup hay không, nó chỉ phát event "đã mua". Nhờ vậy bạn đổi cả giao diện mà luật mua bán vẫn y nguyên.'],
['Tiền chỉ đi qua một cửa','Mọi chỗ cộng trừ tiền phải gọi chung một hàm. Khi tiền sai, bạn chỉ cần xem một chỗ. Thứ tự làm cũng quan trọng: trừ, cộng, lưu xong hết, rồi mới chạy animation. Người chơi tắt game giữa animation thì dữ liệu vẫn đúng.'],
['Nhận quà hai lần thì sao','Người chơi bấm hai lần, hoặc mạng chậm nên app gửi lại. Hãy gắn cho mỗi lần nhận một mã riêng và ghi nhớ mã đã xử lý. Gặp lại mã cũ thì bỏ qua. Tính chất làm nhiều lần vẫn như một lần gọi là **idempotent**.'],
['Buff: đừng sửa vào chỉ số gốc','Nhân tấn công với 1.5 rồi sau đó chia lại cho 1.5 thì sớm muộn cũng lệch, nhất là khi nhiều buff chồng nhau. Hãy giữ nguyên số gốc và một danh sách buff. Cần dùng thì tính lại từ đầu, hết buff thì bỏ nó khỏi danh sách.'],
['Khởi động theo thứ tự rõ ràng','Tải config, đọc file lưu, bật các dịch vụ, rồi mới mở UI. Hãy viết thứ tự này ra trong một hàm. Đừng dựa vào `Awake` của ai chạy trước, vì thứ tự đó không được đảm bảo.'],
['Tính năng mới nên có công tắc từ xa','Lỡ có lỗi nặng thì tắt được ngay, không phải chờ bản cập nhật được duyệt. Nhớ có sẵn giá trị mặc định an toàn cho lúc máy không có mạng.']]},

pat:{s:'Đây là các pattern hay gặp khi project đã lớn. Mỗi cái giải quyết một nỗi khổ cụ thể. Hãy nhớ nỗi khổ trước, tên gọi sau.', th:[
['State và Strategy khác nhau ở chỗ ai đổi','Hai cái viết ra gần giống nhau. Với **State**, object tự chuyển theo tình huống, như quái đang tuần tra thấy người chơi thì chuyển sang đuổi. Với **Strategy**, bên ngoài chọn, như người chơi đổi vũ khí.'],
['Adapter: cục chuyển ổ cắm','SDK quảng cáo mỗi hãng một kiểu gọi. Bạn viết interface của mình, rồi một class chuyển lời giữa interface đó và SDK. Đổi hãng quảng cáo thì chỉ viết lại một class, cả game không phải sửa.'],
['Facade: quầy lễ tân','Phát một âm thanh có thể gồm tìm clip, lấy nguồn phát, chỉnh âm lượng. Người gọi không cần biết. Họ chỉ gọi `audio.Play("win")`, và mọi thứ rắc rối nằm phía sau quầy.'],
['Decorator: mặc thêm áo','Bọc một object bằng object khác để thêm khả năng, mà không sửa object bên trong. Kiếm thường, bọc thêm "lửa", bọc thêm "độc". Thứ tự có ảnh hưởng: cộng 10 rồi nhân đôi khác với nhân đôi rồi cộng 10.'],
['Flyweight: dùng chung phần giống nhau','1.000 con Slime có cùng hình ảnh, cùng máu tối đa. Lưu phần đó một lần và cho cả đàn dùng chung, mỗi con chỉ giữ vị trí và máu hiện tại. ScriptableObject chứa số liệu quái chính là cách này.'],
['Event bus: bảng tin chung','Ai cũng dán tin lên được, ai cũng đọc được, và hai bên không cần biết nhau. Đổi lại rất khó tìm xem tin do ai dán. Dùng cho chuyện toàn game như "đã qua màn". Hai class đứng cạnh nhau thì gọi thẳng hoặc dùng event thường.'],
['Dấu hiệu bạn đang làm quá tay','Phải mở 5 file mới hiểu một nút bấm làm gì. Có interface nhưng chỉ đúng một class dùng, mà cũng không phải để test. Gặp vậy thì gỡ bớt lớp ra.']]},

rev:{s:'Code AI giống bài của một bạn viết chữ rất đẹp. Chữ đẹp làm ta dễ gật đầu, nhưng vẫn phải tự tính lại xem đáp số có đúng không.', th:[
['Gọn và chạy được chưa có nghĩa là đúng','Code AI thường đặt tên đẹp, trình bày sạch, biên dịch được ngay. Những điều đó không nói gì về việc logic đúng hay sai. Hãy đọc nó như đọc code của một người bạn chưa từng làm việc cùng.'],
['Sáu tình huống nên thử ngay','Mở lại lần hai. Đóng giữa chừng. Bấm hai lần thật nhanh. Danh sách rỗng. Giá trị ở biên như 0 hoặc tối đa. Object đã bị destroy. Phần lớn lỗi của code AI nằm trong sáu chỗ này.'],
['AI không biết hết project của bạn','Nó có thể viết lại một hàm team đã có sẵn, hoặc làm khác quy ước của team. Trước khi nhận, hãy tìm trong project xem đã có thứ tương tự chưa.'],
['Hàm lạ thì tra tài liệu','AI có thể gọi một hàm không tồn tại, hoặc hàm đã bị thay ở bản Unity bạn dùng. Ví dụ Unity 6 đổi `velocity` của Rigidbody thành `linearVelocity`. Mất một phút tra đỡ mất một buổi tìm lỗi.'],
['Cảnh giác với code che lỗi','`catch` để trống, `if (x != null)` ở khắp nơi, chờ thêm nửa giây "cho chắc". Chúng làm dòng đỏ biến mất nhưng nguyên nhân vẫn còn. Hãy hỏi: vì sao chỗ này lại null được?'],
['Cách nhờ AI cho ra kết quả tốt hơn','Nói rõ bản Unity, những thứ không được đổi, và các tình huống phải chịu được. Yêu cầu thay đổi nhỏ để bạn đọc hết được. Nhận xong thì tự chạy thử.'],
['Không giải thích được thì chưa merge','Bạn đưa code vào project thì bạn chịu trách nhiệm về nó, dù ai viết. Hãy thử giải thích đoạn đó cho một đồng nghiệp. Chỗ nào ấp úng là chỗ cần đọc lại.']]}
};
