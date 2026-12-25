TOPIC({id:'gc', n:'GC và collection', th:[
 'Object của class, mảng và chuỗi nằm trên heap. Không còn ai dùng thì GC phải dọn, và lúc dọn có thể làm khựng game.',
 'Nguồn rác hay gặp trong `Update`: ghép chuỗi, LINQ, lambda capture biến, boxing, API trả về mảng mới.',
 '**Boxing** là bọc value type vào một object, ví dụ `object o = 5`. Generic như `List<int>` tránh được việc này.',
 'Tìm trong `List` phải duyệt lần lượt, O(n). `Dictionary` và `HashSet` tra theo khoá, trung bình O(1).',
 'Không thêm hoặc xoá phần tử của `List` khi đang `foreach` chính nó. Muốn xoá thì dùng `for` chạy ngược.',
 'Biết trước số phần tử thì tạo `new List<int>(100)`, tránh việc list phải cấp phát lại nhiều lần khi lớn lên.',
 '`other.tag == "Enemy"` tạo chuỗi mới mỗi lần đọc `tag`. Dùng `other.CompareTag("Enemy")`.',
 'Trong coroutine lặp nhiều, tạo sẵn `WaitForSeconds` một lần rồi dùng lại.'],
ex:[
{n:'Đồng hồ đếm ngược', bad:R`void Update()
{
    timeText.text = "Time: " + Mathf.CeilToInt(_left);
}`, good:R`int _shown = -1;
void Update()
{
    int s = Mathf.CeilToInt(_left);
    if (s == _shown)
        return;
    _shown = s;
    timeText.text = "Time: " + s;
}`, e:'Từ 60 lần tạo chuỗi và dựng lại UI mỗi giây xuống còn 1 lần.'}
],
qs:[
{id:'g1',q:'Dòng nào KHÔNG sinh GC allocation khi đặt trong Update?',a:['var v = new Vector3(1, 2, 3);','var arr = new int[3];','text.text = "Score: " + score;','var e = list.Where(x => x.Hp > min).ToList();'],e:'`Vector3` là struct, dùng làm biến cục bộ thì không cấp phát trên heap. Có chữ `new` chưa chắc đã sinh rác.'},
{id:'g2',q:'Dòng nào gây boxing?',a:['object o = 5;','int a = 5;','var list = new List<int> { 5 };','float f = 5;'],e:'`int` là value type, gán vào `object` phải bọc vào một object trên heap.'},
{id:'g3',q:'Đoạn này chạy thì sao? (list có vài con quái chết)',c:R`foreach (var e in enemies)
    if (e.Hp <= 0)
        enemies.Remove(e);`,a:['InvalidOperationException khi duyệt tiếp sau lúc xoá','Xoá đúng mọi con quái chết, không có vấn đề gì cả','Lỗi biên dịch vì không được gọi Remove trong foreach','Xoá hết mọi con quái trong list, kể cả con còn sống'],e:'Không được sửa `List` khi đang `foreach` nó. Dùng `for` chạy ngược với `RemoveAt(i)`, hoặc `enemies.RemoveAll(e => e.Hp <= 0)`.'},
{id:'g4',q:'Cần tra config của item theo id rất nhiều lần, có 5000 item. Dùng gì?',a:['Dictionary<int, ItemConfig>','List<ItemConfig> và Find','Mảng và duyệt for','Queue<ItemConfig>'],e:'`Dictionary` tra theo khoá trung bình O(1). `List.Find` phải duyệt lần lượt, O(n).'},
{id:'g5',q:'Đoạn này in ra gì?',c:R`string s = "abc";
s.ToUpper();
Console.WriteLine(s);`,o:'abc',strict:true,e:'Chuỗi không sửa được. `ToUpper` trả về chuỗi mới, và ở đây kết quả bị bỏ đi. Phải viết `s = s.ToUpper();`. Đây cũng là lý do ghép chuỗi luôn tạo object mới.'},
{id:'g6',q:'Cách tốt để hiện điểm mà ít sinh rác nhất?',a:['Chỉ cập nhật text khi điểm thay đổi','Cập nhật text mỗi frame trong Update','Cập nhật trong FixedUpdate','Gọi GC.Collect() sau mỗi lần cập nhật'],e:'Điểm đổi vài lần mỗi giây là nhiều, còn `Update` chạy 60 lần mỗi giây. Đăng ký event `OnScoreChanged` là hợp lý.'},
{id:'g7',q:'Key không có trong Dictionary mà đọc dict[key] thì sao?',a:['KeyNotFoundException','Trả về null hoặc 0','Tự thêm key mới','Lỗi biên dịch'],e:'Dùng `if (dict.TryGetValue(key, out var value))`. Cách này cũng chỉ tra một lần, thay vì `ContainsKey` rồi tra lại.'},
{id:'g8',q:'Đoạn này in ra gì?',c:R`var set = new HashSet<int>();
set.Add(1);
set.Add(1);
set.Add(2);
Console.WriteLine(set.Count);`,o:'2',e:'`HashSet` không chứa phần tử trùng. `Add` trả về `false` nếu đã có, tiện để kiểm tra "đã nhận thưởng chưa".'},
{id:'g9',q:'Xoá khi duyệt xuôi. Còn lại những số nào? (cách nhau bằng dấu cách)',c:R`var nums = new List<int> { 2, 4, 5, 6 };
for (int i = 0; i < nums.Count; i++)
    if (nums[i] % 2 == 0)
        nums.RemoveAt(i);
Console.WriteLine(string.Join(" ", nums));`,o:'4 5',e:'Xoá số 2 ở vị trí 0 thì số 4 dồn về 0, nhưng `i` đã lên 1 nên số 4 bị bỏ sót. Duyệt ngược từ cuối thì không bị.'},
{id:'g10',q:'In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`var stack = new Stack<int>();
var queue = new Queue<int>();
for (int i = 1; i <= 3; i++)
{
    stack.Push(i);
    queue.Enqueue(i);
}

Console.WriteLine(stack.Pop());
Console.WriteLine(queue.Dequeue());`,o:'3 1',e:'`Stack` lấy cái vào sau cùng (hợp cho undo, chồng popup). `Queue` lấy cái vào đầu tiên (hợp cho hàng đợi thông báo).'},
{id:'g11',q:'Gọi list.Clear() rồi dùng lại list cho frame sau có lợi gì?',a:['Giữ nguyên mảng bên trong nên ít cấp phát lại','Trả ngay phần bộ nhớ của list về cho hệ điều hành','Khiến GC chạy ngay nên frame sau không bị khựng','Đưa Capacity về 0 nên list chiếm ít bộ nhớ hơn'],e:'`Clear()` đưa `Count` về 0 nhưng giữ `Capacity`. Vì vậy tạo sẵn một list và dùng lại tốt hơn `new List` mỗi frame.'},
{id:'g12',q:'C# có GC, vậy vì sao vẫn rò rỉ bộ nhớ?',a:['Vẫn còn tham chiếu tới object không dùng nữa','GC chỉ dọn struct, còn class phải tự giải phóng','GC chỉ chạy một lần duy nhất khi người chơi tắt game','GC không dọn được mảng và chuỗi có kích thước lớn'],e:'GC chỉ dọn thứ không ai trỏ tới. Hay gặp: event chưa gỡ, list hoặc biến static giữ object cũ, texture đã load mà không release.'},
{id:'g13',q:'Vì sao lời gọi Process này sinh GC allocation?',c:R`interface IHit { }
struct Arrow : IHit { }

void Process(IHit hit) { }
Process(new Arrow());`,a:['Struct bị boxing khi đổi sang interface','Struct không được phép cài một interface','Hàm luôn chép struct thêm hai lần lên heap','Tham số kiểu interface luôn tạo thread mới'],e:'Biến kiểu interface chứa địa chỉ, nên struct phải được bọc lên heap. Dùng generic để tránh: `void Process<T>(T hit) where T : IHit`.'},
{id:'g14',q:'Đoạn này in ra gì?',c:R`var list = new List<int>(10);
Console.WriteLine(list.Count);`,o:'0',e:'Số 10 là sức chứa (`Capacity`), không phải số phần tử. Truy cập `list[0]` lúc này sẽ lỗi.'},
{id:'g15',q:'Đoạn này in ra gì?',c:R`var dict = new Dictionary<string, int>();
dict["gold"] = 1;
dict["gold"] = 5;
dict["gem"] = 2;
Console.WriteLine(dict.Count + dict["gold"]);`,o:'7',e:'Gán lại cùng key là ghi đè: còn 2 key, `gold` bằng 5. Nếu dùng `dict.Add("gold", 5)` lần hai thì sẽ ném exception.'},
{id:'g16',q:'Vì sao nên dùng CompareTag thay cho other.tag == "Enemy"?',a:['Đọc other.tag tạo ra một chuỗi mới mỗi lần','So sánh chuỗi bằng == luôn cho kết quả sai','CompareTag tìm được cả object đang bị tắt','other.tag chỉ đọc được ở trong Editor'],e:'Ngoài ra, `CompareTag` còn báo lỗi khi tag chưa được khai báo, giúp phát hiện gõ sai tên.'}
]});
