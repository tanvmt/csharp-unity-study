TOPIC({id:'data', n:'ScriptableObject, serialize, asset', th:[
 'Unity lưu field `public` hoặc `private` có `[SerializeField]`, với điều kiện kiểu đó serialize được. Property thường thì không được lưu.',
 'Giá trị trong Inspector thắng giá trị mặc định trong code. Đổi mặc định trong code không làm prefab đã lưu đổi theo.',
 'Đổi tên field làm mất dữ liệu đã lưu, trừ khi thêm `[FormerlySerializedAs("tenCu")]`.',
 'ScriptableObject là asset dùng chung: sửa nó lúc chạy thì mọi nơi dùng đều thấy. Dữ liệu thay đổi theo từng con quái phải để ở chính con quái đó.',
 'Addressables đếm số lần load. Load xong không `Release` thì asset nằm mãi trong bộ nhớ.'],
qs:[
{id:'d1',q:'Field nào hiện trong Inspector?',c:R`[SerializeField] private int a;
private int b;
public int C { get; set; }
public static int d;`,a:['Chỉ a','a và C','a và d','a, C và d'],e:'Property và field static không được serialize. Muốn property tự động hiện ra thì viết `[field: SerializeField] public int C { get; private set; }`.'},
{id:'d2',q:'Hai con quái dùng chung một EnemyData (ScriptableObject). Code này sai ở đâu?',c:R`void TakeDamage(int dmg) { data.hp -= dmg; }`,a:['Đánh một con thì cả hai cùng mất máu','ScriptableObject không chứa được int','Phải gọi trong FixedUpdate','data tự reset mỗi frame'],e:'Asset là dữ liệu dùng chung. Hãy chép ra biến riêng lúc bắt đầu: `_hp = data.maxHp;`. Trong Editor, sửa asset lúc Play còn bị giữ lại sau khi dừng.'},
{id:'d3',q:'Đổi "speed = 5" thành "speed = 10" trong code nhưng nhân vật vẫn chạy chậm. Vì sao?',c:R`[SerializeField] private float speed = 10;`,a:['Prefab đã lưu giá trị 5 và giá trị đó được ưu tiên','Unity chưa biên dịch lại','float không đổi được trong code','Phải gán trong constructor'],e:'Giá trị mặc định chỉ dùng khi component mới được thêm hoặc bấm Reset. Phải sửa trong prefab hoặc scene.'},
{id:'d4',q:'Đổi tên field từ hp thành health mà không mất dữ liệu ở prefab. Làm thế nào?',a:['Thêm [FormerlySerializedAs("hp")]','Thêm [HideInInspector]','Đổi tên file script theo','Không cần làm gì'],e:'Unity lưu dữ liệu theo tên field. Không có attribute này, giá trị cũ bị bỏ và field về mặc định.'},
{id:'d5',q:'Vì sao hạn chế để asset trong thư mục Resources?',a:['Mọi thứ trong đó đều vào build dù không dùng','Không load được trên mobile','Chỉ chứa được ảnh','Mỗi asset bị nhân đôi khi load'],e:'Build phình to và khó quản lý bộ nhớ. Addressables cho phép chia nhóm, tải từ xa và giải phóng rõ ràng.'},
{id:'d6',q:'Load asset bằng Addressables rồi đóng popup nhưng bộ nhớ không giảm. Nghi gì trước?',a:['Chưa gọi Addressables.Release cho handle','Chưa gọi SetActive(false)','Asset quá nhỏ để giải phóng','Chưa tắt Canvas'],e:'Addressables đếm tham chiếu: mỗi lần load cần một lần release tương ứng. Thêm nữa, bộ nhớ chỉ giảm khi cả bundle chứa asset không còn ai dùng.'},
{id:'d7',q:'JsonUtility.ToJson với class có field Dictionary thì sao?',a:['Bỏ qua field đó, không báo lỗi','Lưu bình thường','Ném exception','Chuyển thành List'],e:'`JsonUtility` theo luật serialize của Unity. Dùng Newtonsoft Json, hoặc đổi sang list các cặp key và value.'},
{id:'d8',q:'Dùng renderer.material.color = Color.red cho 500 object. Vấn đề là gì?',a:['Mỗi object bị tạo một bản sao material riêng','Cả 500 object không đổi màu','Material gốc trong project bị đổi','Chỉ object đầu tiên đổi màu'],e:'`material` tạo bản sao cho riêng renderer đó: tốn bộ nhớ, có thể mất gộp batch, và bạn phải tự huỷ bản sao. `sharedMaterial` thì sửa thẳng material gốc.'},
{id:'d9',q:'Game cập nhật thêm field mới vào file save. Cần lưu ý gì?',a:['Save cũ không có field đó, phải có giá trị mặc định hợp lý','Xoá save cũ của mọi người chơi','Đổi tên file save mỗi phiên bản','Không cần gì, JSON tự điền đúng'],e:'Nên lưu kèm số `version` và viết bước chuyển đổi từ bản cũ. Luôn test cập nhật từ bản cũ, không chỉ cài mới.'}
]});
