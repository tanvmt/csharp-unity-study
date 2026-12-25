TOPIC({id:'data', n:'ScriptableObject, serialize, asset', th:[
 'Unity lưu field `public` hoặc `private` có `[SerializeField]`, với điều kiện kiểu đó serialize được. Property thường thì không được lưu.',
 'Giá trị trong Inspector thắng giá trị mặc định trong code. Đổi mặc định trong code không làm prefab đã lưu đổi theo.',
 'Đổi tên field làm mất dữ liệu đã lưu, trừ khi thêm `[FormerlySerializedAs("tenCu")]`.',
 'ScriptableObject là asset dùng chung: sửa nó lúc chạy thì mọi nơi dùng đều thấy. Dữ liệu thay đổi theo từng con quái phải để ở chính con quái đó.',
 'Addressables đếm số lần load. Load xong không `Release` thì asset nằm mãi trong bộ nhớ.',
 'Class C# thường muốn hiện trong Inspector phải có `[System.Serializable]`.',
 'File `.meta` chứa GUID mà prefab và scene dùng để trỏ tới asset. Luôn commit `.meta` cùng asset, và di chuyển file bên trong Unity.',
 '`OnValidate` chạy trong Editor khi giá trị đổi ở Inspector, hợp để kiểm tra dữ liệu nhập sai.'],
ex:[
{n:'Dữ liệu gốc và trạng thái lúc chơi', bad:R`void TakeDamage(int dmg)
{
    data.hp -= dmg; // sửa thẳng asset dùng chung
}`, good:R`int _hp;
void OnEnable()
{
    _hp = data.maxHp;
}

void TakeDamage(int dmg)
{
    _hp = Mathf.Max(0, _hp - dmg);
}`, e:'ScriptableObject giữ số liệu gốc, mỗi con quái giữ máu của riêng nó. Gán trong `OnEnable` thì lấy từ pool ra cũng được hồi đầy.'}
],
qs:[
{id:'d1',q:'Field nào hiện trong Inspector?',c:R`[SerializeField] private int a;
private int b;
public int C { get; set; }
public static int d;`,a:['Chỉ a','a và C','a và d','a, C và d'],e:'Property và field static không được serialize. Muốn property tự động hiện ra thì viết `[field: SerializeField] public int C { get; private set; }`.'},
{id:'d2',q:'Hai con quái dùng chung một EnemyData (ScriptableObject). Code này sai ở đâu?',c:R`void TakeDamage(int dmg)
{
    data.hp -= dmg;
}`,a:['Đánh một con thì cả hai cùng mất máu','ScriptableObject không chứa được int','Phải gọi trong FixedUpdate','data tự reset mỗi frame'],e:'Asset là dữ liệu dùng chung. Hãy chép ra biến riêng lúc bắt đầu: `_hp = data.maxHp;`. Trong Editor, sửa asset lúc Play còn bị giữ lại sau khi dừng.'},
{id:'d3',q:'Đổi "speed = 5" thành "speed = 10" trong code nhưng nhân vật vẫn chạy chậm. Vì sao?',c:R`[SerializeField] private float speed = 10;`,a:['Prefab đã lưu số 5 và số đó được ưu tiên','Unity chưa kịp biên dịch lại đoạn code vừa sửa','Field private không nhận được giá trị mặc định mới','Giá trị mặc định chỉ có tác dụng trong bản build'],e:'Giá trị mặc định chỉ dùng khi component mới được thêm hoặc bấm Reset. Phải sửa trong prefab hoặc scene.'},
{id:'d4',q:'Đổi tên field từ hp thành health mà không mất dữ liệu ở prefab. Làm thế nào?',a:['Thêm [FormerlySerializedAs("hp")]','Thêm [HideInInspector] cho health','Đổi tên file script theo tên field','Thêm [SerializeField] cho health'],e:'Unity lưu dữ liệu theo tên field. Không có attribute này, giá trị cũ bị bỏ và field về mặc định.'},
{id:'d5',q:'Vì sao hạn chế để asset trong thư mục Resources?',a:['Mọi thứ trong đó đều vào build dù không dùng','Asset trong đó không load được trên thiết bị mobile','Asset trong đó bị nhân đôi mỗi lần gọi Load','Asset trong đó luôn nằm sẵn trong RAM từ đầu'],e:'Build phình to và khó quản lý bộ nhớ. Addressables cho phép chia nhóm, tải từ xa và giải phóng rõ ràng.'},
{id:'d6',q:'Load asset bằng Addressables rồi đóng popup nhưng bộ nhớ không giảm. Nghi gì trước?',a:['Chưa gọi Addressables.Release cho handle','Chưa gọi SetActive(false) trước khi đóng popup','Chưa gọi Destroy hai lần cho popup và asset','Chưa tắt component Canvas ở popup vừa đóng'],e:'Addressables đếm tham chiếu: mỗi lần load cần một lần release tương ứng. Thêm nữa, bộ nhớ chỉ giảm khi cả bundle chứa asset không còn ai dùng.'},
{id:'d7',q:'JsonUtility.ToJson với class có field Dictionary thì sao?',a:['Bỏ qua field đó, không báo lỗi','Lưu bình thường như một List','Ném exception ngay khi gọi','Chỉ lưu các key, bỏ hết value'],e:'`JsonUtility` theo luật serialize của Unity. Dùng Newtonsoft Json, hoặc đổi sang list các cặp key và value.'},
{id:'d8',q:'Dùng renderer.material.color = Color.red cho 500 object. Vấn đề là gì?',a:['Mỗi object bị tạo một bản sao material riêng','Material gốc trong project bị đổi sang màu đỏ','Chỉ object đầu tiên đổi màu, còn lại giữ nguyên','Màu chỉ đổi trong một frame rồi trở về như cũ'],e:'`material` tạo bản sao cho riêng renderer đó: tốn bộ nhớ, có thể mất gộp batch, và bạn phải tự huỷ bản sao. `sharedMaterial` thì sửa thẳng material gốc.'},
{id:'d9',q:'Game cập nhật thêm field mới vào file save. Cần lưu ý gì?',a:['Save cũ thiếu field đó, cần giá trị mặc định hợp lý','Phải xoá save cũ của mọi người chơi khi cập nhật','Phải đổi tên file save ở mỗi lần phát hành bản mới','Không cần gì, JSON tự biết giá trị đúng cho field mới'],e:'Nên lưu kèm số `version` và viết bước chuyển đổi từ bản cũ. Luôn test cập nhật từ bản cũ, không chỉ cài mới.'},
{id:'d10',q:'List này không hiện trong Inspector. Thiếu gì?',c:R`public class Reward
{
    public string id;
    public int amount;
}

public class Chest : MonoBehaviour
{
    public List<Reward> rewards;
}`,a:['[System.Serializable] ở trên class Reward','[SerializeField] ở trên field rewards','Class Reward phải kế thừa MonoBehaviour','Khởi tạo rewards bằng new List<Reward>()'],e:'Field `public` đã đủ điều kiện, nhưng kiểu `Reward` phải được đánh dấu serialize được.'},
{id:'d11',q:'Đồng nghiệp commit ảnh mới nhưng quên file .meta. Hậu quả hay gặp?',a:['Máy khác tạo GUID mới nên prefab mất tham chiếu ảnh','Ảnh bị giảm chất lượng khi mở ở máy khác','Unity không cho mở project cho tới khi có đủ file','Ảnh vẫn dùng bình thường, .meta chỉ là file tạm'],e:'Prefab trỏ tới asset bằng GUID trong `.meta`, không phải bằng tên file. Vì vậy không được đưa `*.meta` vào `.gitignore`.'},
{id:'d12',q:'Muốn cảnh báo ngay khi designer nhập giá âm trong Inspector, đặt kiểm tra ở đâu?',a:['Trong OnValidate của script','Trong Update khi game đang chạy','Trong OnDestroy của object','Trong constructor của MonoBehaviour'],e:'Phát hiện sai lúc nhập rẻ hơn nhiều so với lúc chơi. `OnValidate` chỉ chạy trong Editor nên không ảnh hưởng bản build.'}
]});
