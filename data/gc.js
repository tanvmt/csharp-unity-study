TOPIC({id:'gc', n:'GC và collection',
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
{id:'g1',q:'Dòng nào KHÔNG sinh GC allocation khi đặt trong Update?',a:['var v = new Vector3(1, 2, 3);','var arr = new int[3];','text.text = "Score: " + score;','var e = list.Where(x => x.Hp > min).ToList();'],e:'Thấy chữ `new` không có nghĩa là có rác. `Vector3` là struct, dùng làm biến trong hàm thì nằm trên stack và tự mất khi hàm xong.\nBa dòng kia đều tạo thứ mới trên heap: một mảng, một chuỗi, một list cùng object giữ biến `min`.'},
{id:'g2',q:'Dòng nào gây boxing?',a:['object o = 5;','int a = 5;','var list = new List<int> { 5 };','float f = 5;'],e:'`object` chỉ chứa địa chỉ, nên số 5 phải được bỏ vào một cái hộp trên heap. Đó là boxing.\n`List<int>` không bị, vì nó được tạo riêng để chứa thẳng `int`. Đổi `int` sang `float` chỉ là đổi giá trị, không tạo hộp.'},
{id:'g3',q:'Đoạn này chạy thì sao? (list có vài con quái chết)',c:R`foreach (var e in enemies)
    if (e.Hp <= 0)
        enemies.Remove(e);`,a:['InvalidOperationException khi duyệt tiếp sau lúc xoá','Xoá đúng mọi con quái chết, không có vấn đề gì cả','Lỗi biên dịch vì không được gọi Remove trong foreach','Xoá hết mọi con quái trong list, kể cả con còn sống'],e:'`foreach` cần danh sách đứng yên trong lúc duyệt. Xoá xong, tới vòng tiếp theo nó phát hiện danh sách đã đổi và báo lỗi.\nDùng `for` chạy từ cuối về đầu với `RemoveAt(i)`, hoặc gọn hơn là `enemies.RemoveAll(e => e.Hp <= 0)`.'},
{id:'g4',q:'Cần tra config của item theo id rất nhiều lần, có 5000 item. Dùng gì?',a:['Dictionary<int, ItemConfig>','List<ItemConfig> và Find','Mảng và duyệt for','Queue<ItemConfig>'],e:'`List.Find` phải hỏi từng món một, xui thì hỏi đủ 5000 lần. `Dictionary` đi thẳng tới món cần tìm nhờ có khoá, có 50 hay 5000 món cũng nhanh gần như nhau.\nTra theo id nhiều lần thì gần như luôn chọn `Dictionary`.'},
{id:'g5',q:'Đoạn này in ra gì?',c:R`string s = "abc";
s.ToUpper();
Console.WriteLine(s);`,o:'abc',strict:true,e:'Chuỗi trong C# không sửa được. `ToUpper()` tạo ra chuỗi mới "ABC" rồi trả về, nhưng ở đây không ai nhận nên bị bỏ đi. `s` vẫn là "abc".\nViết đúng là `s = s.ToUpper();`. Đây cũng là lý do ghép chuỗi lần nào cũng tạo thêm rác.'},
{id:'g6',q:'Cách tốt để hiện điểm mà ít sinh rác nhất?',a:['Chỉ cập nhật text khi điểm thay đổi','Cập nhật text mỗi frame trong Update','Cập nhật trong FixedUpdate','Gọi GC.Collect() sau mỗi lần cập nhật'],e:'`Update` chạy khoảng 60 lần mỗi giây, còn điểm chỉ đổi vài lần. Cập nhật mỗi frame là tạo hàng chục chuỗi giống hệt nhau rồi vứt đi.\nHãy đăng ký event `OnScoreChanged`, điểm đổi mới viết lại chữ. Gọi `GC.Collect()` thì càng làm game khựng thêm.'},
{id:'g7',q:'Key không có trong Dictionary mà đọc dict[key] thì sao?',a:['KeyNotFoundException','Trả về null hoặc 0','Tự thêm key mới','Lỗi biên dịch'],e:'Đọc `dict[key]` nghĩa là "chắc chắn có". Không có thì báo lỗi `KeyNotFoundException`, chứ không trả về 0 hay null.\nChưa chắc thì dùng `if (dict.TryGetValue(key, out var value))`. Cách này chỉ tra một lần, còn `ContainsKey` rồi đọc lại là tra hai lần.'},
{id:'g8',q:'Đoạn này in ra gì?',c:R`var set = new HashSet<int>();
set.Add(1);
set.Add(1);
set.Add(2);
Console.WriteLine(set.Count);`,o:'2',e:'`HashSet` là tập hợp không có phần tử trùng. Lần thêm số 1 thứ hai bị bỏ qua, nên chỉ còn 1 và 2.\n`Add` trả về `false` khi đã có sẵn. Dùng nó để kiểm tra "phần thưởng này nhận chưa" rất gọn.'},
{id:'g9',q:'Xoá khi duyệt xuôi. Còn lại những số nào? (cách nhau bằng dấu cách)',c:R`var nums = new List<int> { 2, 4, 5, 6 };
for (int i = 0; i < nums.Count; i++)
    if (nums[i] % 2 == 0)
        nums.RemoveAt(i);
Console.WriteLine(string.Join(" ", nums));`,o:'4 5',e:'Vòng i = 0: xoá số 2, còn 4, 5, 6. Số 4 dồn về ô 0.\nVòng i = 1: ô 1 là số 5, giữ lại. Số 4 ở ô 0 đã bị bỏ sót.\nVòng i = 2: ô 2 là số 6, xoá. Còn 4 5.\nDuyệt từ cuối về đầu thì không bị, vì phần bị dồn là phần đã xét rồi.'},
{id:'g10',q:'In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`var stack = new Stack<int>();
var queue = new Queue<int>();
for (int i = 1; i <= 3; i++)
{
    stack.Push(i);
    queue.Enqueue(i);
}

Console.WriteLine(stack.Pop());
Console.WriteLine(queue.Dequeue());`,o:'3 1',e:'`Stack` như chồng đĩa: đĩa đặt sau cùng được lấy ra trước, nên ra 3. Hợp cho nút hoàn tác.\n`Queue` như xếp hàng: ai tới trước được phục vụ trước, nên ra 1. Hợp cho hàng đợi thông báo.'},
{id:'g11',q:'Gọi list.Clear() rồi dùng lại list cho frame sau có lợi gì?',a:['Giữ nguyên mảng bên trong nên ít cấp phát lại','Trả ngay phần bộ nhớ của list về cho hệ điều hành','Khiến GC chạy ngay nên frame sau không bị khựng','Đưa Capacity về 0 nên list chiếm ít bộ nhớ hơn'],e:'`Clear()` chỉ bỏ các phần tử ra, còn cái kệ bên trong vẫn giữ nguyên kích thước. Frame sau đổ dữ liệu vào lại thì không phải đóng kệ mới, nên không có rác.\nVì vậy tạo sẵn một list rồi dùng lại sẽ tốt hơn `new List` ở mỗi frame.'},
{id:'g12',q:'C# có GC, vậy vì sao vẫn rò rỉ bộ nhớ?',a:['Vẫn còn tham chiếu tới object không dùng nữa','GC chỉ dọn struct, còn class phải tự giải phóng','GC chỉ chạy một lần duy nhất khi người chơi tắt game','GC không dọn được mảng và chuỗi có kích thước lớn'],e:'GC chỉ dọn những thứ không còn ai giữ. Bạn đã quên một object nhưng một event hay list static vẫn giữ nó, thì GC coi như còn dùng.\nHay gặp nhất: event quên gỡ, list static chứa object cũ, asset tải về mà không trả lại.'},
{id:'g13',q:'Vì sao lời gọi Process này sinh GC allocation?',c:R`interface IHit { }
struct Arrow : IHit { }

void Process(IHit hit) { }
Process(new Arrow());`,a:['Struct bị boxing khi đổi sang interface','Struct không được phép cài một interface','Hàm luôn chép struct thêm hai lần lên heap','Tham số kiểu interface luôn tạo thread mới'],e:'`Arrow` là struct, còn tham số `IHit` cần một địa chỉ. C# phải bỏ mũi tên vào hộp trên heap (boxing) rồi mới đưa vào hàm, và cái hộp đó là rác.\nViết hàm kiểu generic thì tránh được: `void Process<T>(T hit) where T : IHit`.'},
{id:'g14',q:'Đoạn này in ra gì?',c:R`var list = new List<int>(10);
Console.WriteLine(list.Count);`,o:'0',e:'Số 10 là số chỗ đặt sẵn (`Capacity`), không phải số phần tử. Giống đóng một cái kệ 10 ngăn nhưng chưa để gì lên.\nVì vậy `Count` là 0, và đọc `list[0]` lúc này sẽ lỗi.'},
{id:'g15',q:'Đoạn này in ra gì?',c:R`var dict = new Dictionary<string, int>();
dict["gold"] = 1;
dict["gold"] = 5;
dict["gem"] = 2;
Console.WriteLine(dict.Count + dict["gold"]);`,o:'7',e:'Gán lại cùng khoá "gold" là ghi đè, không thêm mới. Dictionary có 2 khoá: gold = 5 và gem = 2.\nKết quả: 2 + 5 = 7. Nếu dùng `Add` với khoá đã có thì sẽ báo lỗi chứ không ghi đè.'},
{id:'g16',q:'Vì sao nên dùng CompareTag thay cho other.tag == "Enemy"?',a:['Đọc other.tag tạo ra một chuỗi mới mỗi lần','So sánh chuỗi bằng == luôn cho kết quả sai','CompareTag tìm được cả object đang bị tắt','other.tag chỉ đọc được ở trong Editor'],e:'Mỗi lần đọc `other.tag`, Unity tạo một chuỗi mới, và chuỗi đó thành rác ngay. Trong hàm va chạm chạy liên tục, rác tích lại nhanh.\n`CompareTag` so sánh mà không tạo chuỗi. Nó còn báo lỗi nếu bạn gõ sai tên một tag chưa khai báo.'}
]});
