TOPIC({id:'life', n:'Vòng đời và null của Unity', th:[
 'Thứ tự: `Awake`, `OnEnable`, `Start`, rồi `Update` mỗi frame. `Awake` và `Start` chỉ chạy một lần, `OnEnable` chạy mỗi lần bật.',
 'GameObject active nhưng component bị tắt: `Awake` vẫn chạy, `OnEnable` và `Start` thì chờ. GameObject inactive từ đầu: `Awake` cũng chưa chạy.',
 '`enabled` tắt một component. `SetActive` tắt cả GameObject lẫn các con.',
 '`Destroy` xoá phần engine ở cuối frame, còn phần C# vẫn tồn tại khi có biến giữ. Unity viết lại `==` để coi object đó là `null`.',
 '`?.` và `??` bỏ qua phần `==` viết lại đó. Với object của Unity hãy dùng `if (obj != null)`.',
 '`activeSelf` là công tắc của riêng object. `activeInHierarchy` mới cho biết nó thật sự đang bật, vì còn phụ thuộc các object cha.',
 '`Destroy(this)` chỉ gỡ component. `Destroy(gameObject)` mới xoá cả object.',
 '`GameObject.Find` không thấy object đang tắt và phải dò cả scene. Nên kéo tham chiếu qua `[SerializeField]`.'],
ex:[
{n:'Kiểm tra null với object của Unity', bad:R`target?.TakeDamage(5);`, good:R`if (target != null)
    target.TakeDamage(5);`, e:'`?.` không biết object đã bị destroy. Với class C# thường thì `?.` vẫn dùng tốt.'}
],
qs:[
{id:'l1',q:'Thứ tự đúng khi một object active được tạo ra?',a:['Awake, OnEnable, Start','OnEnable, Awake, Start','Awake, Start, OnEnable','Start, Awake, OnEnable'],e:'`Start` chạy ngay trước `Update` đầu tiên của component, sau `Awake` và `OnEnable`.'},
{id:'l2',q:'GameObject bị inactive sẵn trong scene. Awake chạy khi nào?',a:['Khi GameObject được bật lần đầu tiên','Ngay khi scene load, dù object đang tắt','Mỗi lần GameObject được bật trở lại','Ngay trước frame đầu tiên của scene'],e:'Khác với component bị disable: khi cả GameObject inactive thì `Awake` cũng phải chờ. Vì vậy đừng để popup đang tắt tự khởi tạo dữ liệu mà nơi khác cần trong `Awake`.'},
{id:'l3',q:'Dòng Log in ra gì?',c:R`Destroy(enemy.gameObject);
Debug.Log(enemy == null);`,o:'False',e:'`Destroy` chỉ thực sự xoá ở cuối frame. Sang frame sau `enemy == null` mới là `True`.'},
{id:'l4',q:'enemy là MonoBehaviour đã bị destroy từ frame trước. Dòng này thế nào?',c:R`enemy?.Attack(); // Attack có dùng transform`,a:['Vẫn gọi Attack, rồi MissingReferenceException','Bỏ qua không gọi, vì enemy đã được coi là null','Lỗi biên dịch vì MonoBehaviour không dùng được ?.','Vẫn gọi Attack và chạy bình thường tới hết hàm'],e:'`?.` chỉ kiểm tra phần C#, phần này vẫn còn. Dùng `if (enemy != null) enemy.Attack();`.'},
{id:'l5',q:'Muốn nhân vật bị choáng, đứng yên nhưng vẫn hiện hình thì làm gì?',a:['Tắt enabled của script di chuyển','Gọi SetActive(false) cho nhân vật','Đặt Time.timeScale = 0 trong lúc choáng','Destroy script di chuyển rồi thêm lại sau'],e:'`enabled` chỉ tắt một component. `SetActive(false)` làm cả nhân vật biến mất.'},
{id:'l6',q:'Sau dòng Instantiate, hàm nào của Bullet đã chạy xong? (prefab active, component bật)',c:R`var b = Instantiate(bulletPrefab);
b.Init(damage);`,a:['Awake và OnEnable, chưa có Start','Đủ cả Awake, OnEnable và Start','Chỉ có Awake, chưa có OnEnable','Chưa hàm nào, phải chờ frame sau'],e:'`Awake` và `OnEnable` chạy ngay trong `Instantiate`. `Start` chạy sau, nên `Start` đọc được dữ liệu do `Init` truyền vào, còn `Awake` thì không.'},
{id:'l7',q:'Script cần dữ liệu mà script khác tạo trong Awake. Nên đọc lúc nào?',a:['Trong Start','Trong Awake','Trong constructor','Trong OnValidate'],e:'Thứ tự `Awake` giữa các object không được đảm bảo. Thói quen tốt: `Awake` tự khởi tạo mình, `Start` mới dùng tới object khác.'},
{id:'l8',q:'DontDestroyOnLoad gọi trên một object đang là con của object khác thì sao?',a:['Không có tác dụng, chỉ hợp lệ với object gốc','Giữ được object đó cùng với cả object cha của nó','Giữ được object con, còn object cha thì bị xoá','Object bị nhân đôi, mỗi scene giữ một bản riêng'],e:'Unity báo cảnh báo và object vẫn mất khi đổi scene. Gọi `transform.SetParent(null)` trước, hoặc đặt nó ở gốc scene.'},
{id:'l9',q:'Camera bám theo nhân vật (di chuyển trong Update) nên đặt code ở đâu?',a:['LateUpdate','Awake','OnEnable','FixedUpdate'],e:'`LateUpdate` chạy sau mọi `Update`, nên camera luôn lấy vị trí mới nhất của nhân vật và không bị rung trễ một frame.'},
{id:'l10',q:'Vì sao dòng này không nên dùng?',c:R`var rb = GetComponent<Rigidbody>() ?? gameObject.AddComponent<Rigidbody>();`,a:['?? bỏ qua phép == của Unity nên có thể giữ null giả','GetComponent luôn ném exception khi không thấy','AddComponent không dùng được lúc chạy','?? luôn chạy cả hai vế'],e:'Trong Editor, `GetComponent` có thể trả về object "null giả". Dùng `if (!TryGetComponent(out Rigidbody rb)) rb = gameObject.AddComponent<Rigidbody>();`.'},
{id:'l11',q:'Khi Destroy một object đang active, thứ tự callback là gì?',a:['OnDisable rồi OnDestroy','OnDestroy rồi OnDisable','Chỉ có OnDestroy','Chỉ có OnDisable'],e:'Vì `OnDisable` cũng chạy khi destroy, gỡ event ở `OnDisable` là đủ cho cả hai trường hợp.'},
{id:'l12',q:'Trong script Bullet gọi Destroy(this). Kết quả là gì?',a:['Chỉ component Bullet bị gỡ, viên đạn vẫn còn trong scene','Viên đạn và mọi object con bị xoá khỏi scene','Viên đạn bị tắt đi nhưng vẫn còn trong scene','Unity báo lỗi vì không được tự xoá chính mình'],e:'`this` là component. Muốn xoá cả viên đạn thì `Destroy(gameObject)`.'},
{id:'l13',q:'Object cha đang tắt, gọi child.SetActive(true). Lúc này thế nào?',a:['activeSelf là true nhưng activeInHierarchy là false','Cả activeSelf và activeInHierarchy đều là true','Object cha tự động được bật theo object con','Lời gọi bị bỏ qua, activeSelf vẫn là false'],e:'Object con chỉ hiện khi mọi object cha cũng bật. Bật cha lên là con hiện ngay, và lúc đó `OnEnable` mới chạy.'},
{id:'l14',q:'GameObject.Find("Popup") trả về null dù Popup có trong scene. Khả năng cao nhất?',a:['Popup đang bị tắt nên Find không tìm thấy','Find chỉ tìm được object có gắn Rigidbody','Find chỉ hoạt động bên trong hàm FixedUpdate','Popup nằm trong Canvas nên không có tên'],e:'`Find` chỉ thấy object đang active. Kéo tham chiếu vào field `[SerializeField]` vừa chắc vừa nhanh hơn.'}
]});
