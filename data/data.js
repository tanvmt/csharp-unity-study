TOPIC({id:'data', n:'ScriptableObject, serialize, asset',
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
public static int d;`,a:['Chỉ a','a và C','a và d','a, C và d'],e:'`a` có `[SerializeField]` nên hiện, dù là private.\n`b` là private và không có gì đi kèm. `C` là property, không phải field. `d` là static, thuộc về class chứ không thuộc về từng object. Cả ba đều không hiện.\nMuốn property hiện ra thì viết `[field: SerializeField] public int C { get; private set; }`.'},
{id:'d2',q:'Hai con quái dùng chung một EnemyData (ScriptableObject). Code này sai ở đâu?',c:R`void TakeDamage(int dmg)
{
    data.hp -= dmg;
}`,a:['Đánh một con thì cả hai cùng mất máu','ScriptableObject không chứa được int','Phải gọi trong FixedUpdate','data tự reset mỗi frame'],e:'ScriptableObject là một file dữ liệu, cả hai con quái cùng trỏ tới nó. Trừ máu trong file thì con nào cũng thấy.\nHãy để máu hiện tại ở từng con: lúc bắt đầu gán `_hp = data.maxHp;`, rồi chỉ trừ `_hp`.\nTrong Editor, số đã trừ còn nằm lại trong file sau khi tắt Play.'},
{id:'d3',q:'Đổi "speed = 5" thành "speed = 10" trong code nhưng nhân vật vẫn chạy chậm. Vì sao?',c:R`[SerializeField] private float speed = 10;`,a:['Prefab đã lưu số 5 và số đó được ưu tiên','Unity chưa kịp biên dịch lại đoạn code vừa sửa','Field private không nhận được giá trị mặc định mới','Giá trị mặc định chỉ có tác dụng trong bản build'],e:'Con số trong code chỉ được dùng một lần, lúc component mới được gắn vào. Từ đó prefab đã lưu số 5 của riêng nó, và số đã lưu luôn thắng.\nHãy sửa ngay trong prefab, hoặc bấm Reset ở component để lấy lại giá trị trong code.'},
{id:'d4',q:'Đổi tên field từ hp thành health mà không mất dữ liệu ở prefab. Làm thế nào?',a:['Thêm [FormerlySerializedAs("hp")]','Thêm [HideInInspector] cho health','Đổi tên file script theo tên field','Thêm [SerializeField] cho health'],e:'Unity tìm dữ liệu trong file theo tên field. Đổi tên thì nó không thấy `health` trong file nên cho về 0.\n`[FormerlySerializedAs("hp")]` nói với Unity: "ngày trước field này tên là hp". Nó sẽ đọc được dữ liệu cũ.'},
{id:'d5',q:'Vì sao hạn chế để asset trong thư mục Resources?',a:['Mọi thứ trong đó đều vào build dù không dùng','Asset trong đó không load được trên thiết bị mobile','Asset trong đó bị nhân đôi mỗi lần gọi Load','Asset trong đó luôn nằm sẵn trong RAM từ đầu'],e:'Unity không biết bạn sẽ load gì từ `Resources`, vì tên file chỉ có lúc chạy. Nó đành đóng gói tất cả, kể cả những thứ đã bỏ. Bản build to dần mà khó biết vì sao.\nAddressables cho bạn chia nhóm, tải khi cần và trả lại bộ nhớ rõ ràng.'},
{id:'d6',q:'Load asset bằng Addressables rồi đóng popup nhưng bộ nhớ không giảm. Nghi gì trước?',a:['Chưa gọi Addressables.Release cho handle','Chưa gọi SetActive(false) trước khi đóng popup','Chưa gọi Destroy hai lần cho popup và asset','Chưa tắt component Canvas ở popup vừa đóng'],e:'Addressables đếm số lần mượn. Mỗi lần load phải có một lần `Release`, giống mượn sách thư viện. Chưa trả thì asset vẫn nằm trong bộ nhớ, dù popup đã đóng.\nLưu ý thêm: các asset được đóng chung thành gói, và bộ nhớ chỉ thật sự giảm khi cả gói không còn ai dùng.'},
{id:'d7',q:'JsonUtility.ToJson với class có field Dictionary thì sao?',a:['Bỏ qua field đó, không báo lỗi','Lưu bình thường như một List','Ném exception ngay khi gọi','Chỉ lưu các key, bỏ hết value'],e:'`JsonUtility` chỉ lưu được những gì Inspector của Unity lưu được, mà `Dictionary` thì không. Nguy hiểm ở chỗ nó im lặng bỏ qua, bạn chỉ biết khi load lại thấy mất dữ liệu.\nDùng Newtonsoft Json, hoặc đổi Dictionary thành list các cặp khoá và giá trị.'},
{id:'d8',q:'Dùng renderer.material.color = Color.red cho 500 object. Vấn đề là gì?',a:['Mỗi object bị tạo một bản sao material riêng','Material gốc trong project bị đổi sang màu đỏ','Chỉ object đầu tiên đổi màu, còn lại giữ nguyên','Màu chỉ đổi trong một frame rồi trở về như cũ'],e:'Chỉ cần chạm vào `renderer.material`, Unity đã tạo một bản sao material cho riêng object đó. 500 object là 500 bản sao: tốn bộ nhớ, khó gộp lượt vẽ, và bạn phải tự xoá chúng.\n`sharedMaterial` thì ngược lại, nó sửa thẳng material gốc nên mọi object dùng chung đều đổi màu.'},
{id:'d9',q:'Game cập nhật thêm field mới vào file save. Cần lưu ý gì?',a:['Save cũ thiếu field đó, cần giá trị mặc định hợp lý','Phải xoá save cũ của mọi người chơi khi cập nhật','Phải đổi tên file save ở mỗi lần phát hành bản mới','Không cần gì, JSON tự biết giá trị đúng cho field mới'],e:'File save của người chơi được ghi từ bản game cũ, lúc đó chưa có field mới. Đọc lên thì field này nhận giá trị mặc định, thường là 0 hoặc null, và có thể làm sai logic.\nHãy lưu kèm số `version` và viết bước nâng cấp save. Khi test, nhớ thử cập nhật từ bản cũ, đừng chỉ cài mới.'},
{id:'d10',q:'List này không hiện trong Inspector. Thiếu gì?',c:R`public class Reward
{
    public string id;
    public int amount;
}

public class Chest : MonoBehaviour
{
    public List<Reward> rewards;
}`,a:['[System.Serializable] ở trên class Reward','[SerializeField] ở trên field rewards','Class Reward phải kế thừa MonoBehaviour','Khởi tạo rewards bằng new List<Reward>()'],e:'`rewards` đã `public` nên bản thân field đủ điều kiện. Vấn đề là Unity không biết cách lưu kiểu `Reward` do bạn tự viết.\nThêm `[System.Serializable]` ngay trên `class Reward` là danh sách hiện ra. Không cần kế thừa `MonoBehaviour`.'},
{id:'d11',q:'Đồng nghiệp commit ảnh mới nhưng quên file .meta. Hậu quả hay gặp?',a:['Máy khác tạo GUID mới nên prefab mất tham chiếu ảnh','Ảnh bị giảm chất lượng khi mở ở máy khác','Unity không cho mở project cho tới khi có đủ file','Ảnh vẫn dùng bình thường, .meta chỉ là file tạm'],e:'File `.meta` chứa mã số GUID của ảnh, và prefab tìm ảnh bằng mã này. Thiếu `.meta`, máy khác tự tạo mã mới, nên prefab vẫn đi tìm mã cũ và báo Missing.\nVì vậy luôn commit `.meta` cùng asset, và không đưa `*.meta` vào `.gitignore`.'},
{id:'d12',q:'Muốn cảnh báo ngay khi designer nhập giá âm trong Inspector, đặt kiểm tra ở đâu?',a:['Trong OnValidate của script','Trong Update khi game đang chạy','Trong OnDestroy của object','Trong constructor của MonoBehaviour'],e:'`OnValidate` chạy ngay khi có người đổi số trong Inspector, kể cả khi chưa bấm Play. Sai lúc nào biết lúc đó.\nKiểm tra trong `Update` thì phải chơi tới đúng chỗ mới phát hiện, và tốn công mỗi frame.'}
]});
