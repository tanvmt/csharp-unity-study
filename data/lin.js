TOPIC({id:'lin', n:'LINQ và cú pháp C#',
ex:[
{n:'Thanh máu luôn trống', bad:R`float percent = hp / maxHp; // hai biến int`, good:R`float percent = (float)hp / maxHp;`, e:'Chỉ cần một vế là `float` thì phép chia giữ phần thập phân. Nhớ xét cả trường hợp `maxHp` bằng 0.'}
],
qs:[
{id:'n1',q:'Đoạn này in ra gì?',c:R`var nums = new List<int> { 1, 2, 3 };
var big = nums.Where(n => n > 1);
nums.Add(4);
Console.WriteLine(big.Count());`,o:'3',e:'`Where` chỉ ghi lại cách lọc. Việc lọc xảy ra ở `Count()`, lúc này list đã là 1, 2, 3, 4.\nCó 2, 3, 4 lớn hơn 1, nên ra 3. Muốn chốt kết quả ngay lúc viết thì thêm `.ToList()` ở cuối.'},
{id:'n2',q:'Đoạn này in ra gì?',c:R`int hp = 50, maxHp = 100;
float percent = hp / maxHp;
Console.WriteLine(percent);`,o:'0',e:'`hp` và `maxHp` đều là số nguyên, nên 50 / 100 ra 0, phần lẻ bị bỏ. Sau đó số 0 mới được đổi sang `float`, đã quá muộn.\nĐổi một bên thành số thập phân trước khi chia: `(float)hp / maxHp`. Đây là lý do rất hay gặp khiến thanh máu trống trơn.'},
{id:'n3',q:'Đoạn này in ra gì?',c:R`int i = 1;
int a = i++;
int b = ++i;
Console.WriteLine(a + b);`,o:'4',e:'`i++` đưa ra số cũ rồi mới tăng: a = 1, sau đó i = 2.\n`++i` tăng trước rồi mới đưa ra: i = 3, nên b = 3.\nTổng là 1 + 3 = 4.'},
{id:'n4',q:'Không có phần tử nào khớp thì First và FirstOrDefault khác nhau thế nào?',a:['First ném exception, FirstOrDefault trả về mặc định','Cả hai đều trả về null','First trả về null, FirstOrDefault ném exception','Cả hai đều ném exception'],e:'`First` nghĩa là "chắc chắn phải có", không có thì báo lỗi. `FirstOrDefault` nghĩa là "có thể không có", khi đó trả về giá trị mặc định: `null` với class, 0 với `int`.\nDùng `FirstOrDefault` thì nhớ kiểm tra kết quả. Với `int`, cẩn thận nhầm số 0 thật với số 0 "không tìm thấy".'},
{id:'n5',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`void Test()
{
    try
    {
        Console.WriteLine("A");
        return;
    }
    finally
    {
        Console.WriteLine("B");
    }
}
Test();`,o:'A B',e:'Gặp `return`, C# vẫn chạy khối `finally` trước khi thật sự rời khỏi hàm. Vì vậy in A rồi B.\nNhờ tính chất này, `finally` là nơi hợp nhất để mở khoá nút hoặc tắt màn hình loading.'},
{id:'n6',q:'Đoạn này in ra gì?',c:R`int calls = 0;
bool Check()
{
    calls++;
    return true;
}

bool a = false && Check();
bool b = true || Check();
bool c = true && Check();
Console.WriteLine(calls);`,o:'1',e:'`false && ...`: vế trái sai là cả câu sai, không cần gọi `Check`.\n`true || ...`: vế trái đúng là cả câu đúng, không cần gọi `Check`.\n`true && ...`: chưa kết luận được, phải gọi. Vậy `Check` chạy đúng 1 lần.'},
{id:'n7',q:'Random.Range(0, 3) với số nguyên trả về những giá trị nào?',a:['0, 1, 2','0, 1, 2, 3','1, 2, 3','1, 2'],e:'Với số nguyên, số cuối **không** được lấy. Vì vậy `Random.Range(0, list.Count)` luôn cho chỉ số hợp lệ, không cần trừ 1.\nVới `float` thì khác: `Random.Range(0f, 3f)` có thể ra đúng 3.'},
{id:'n8',q:'Đoạn này in ra gì?',c:R`int index = -1;
int count = 5;
Console.WriteLine(index % count);`,o:'-1',e:'Trong C#, phép `%` giữ dấu của số bên trái, nên -1 % 5 ra -1. Lấy số này làm chỉ số mảng là lỗi.\nKhi cần quay vòng về cuối danh sách, hãy cộng thêm trước: `(index + count) % count` ra 4.'},
{id:'n9',q:'Vì sao không nên so sánh hai float bằng ==?',a:['Sai số làm tròn khiến hai số gần bằng vẫn khác nhau','Kiểu float không có sẵn toán tử == trong ngôn ngữ C#','So sánh float bằng == sinh GC allocation mỗi lần gọi','Toán tử == với float chỉ so sánh phần nguyên của số'],e:'Máy tính lưu số thập phân gần đúng, nên 0.1f cộng nhiều lần có thể ra 0.99999994 thay vì 1. Mắt thấy bằng nhau nhưng `==` trả lời là không.\nHãy hỏi "có gần nhau không": `Mathf.Approximately(a, b)`, hoặc `Mathf.Abs(a - b) < 0.01f`.'},
{id:'n10',q:'Đoạn này in ra gì?',c:R`var nums = new[] { 3, 1, 2 };
var r = nums.OrderBy(n => n).Select(n => n * n);
Console.WriteLine(string.Join(" ", r));`,o:'1 4 9',e:'`OrderBy` xếp thành 1, 2, 3. `Select` biến đổi từng số, ở đây là nhân với chính nó: 1, 4, 9.\nMảng `nums` gốc vẫn là 3, 1, 2, vì LINQ không sửa dữ liệu gốc.'},
{id:'n11',q:'Đoạn này in ra gì?',c:R`int calls = 0;
var nums = new List<int> { 1, 2, 3 };
var q = nums.Select(n =>
{
    calls++;
    return n * 2;
});
var a = q.ToList();
var b = q.ToList();
Console.WriteLine(calls);`,o:'6',e:'`q` chỉ là công thức, chưa phải kết quả. Mỗi lần `ToList()` là làm lại từ đầu, mỗi lần 3 phần tử: 3 + 3 = 6.\nCần dùng kết quả nhiều lần thì gọi `ToList()` một lần rồi giữ lại.'},
{id:'n12',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`var empty = new List<int>();
Console.WriteLine(empty.Any(n => n > 0));
Console.WriteLine(empty.All(n => n > 0));`,o:'False True',e:'`Any` hỏi "có ai lớn hơn 0 không". Không có ai cả, nên `False`.\n`All` hỏi "có ai vi phạm không". Không có ai thì không ai vi phạm, nên `True`.\nBẫy trong game: `tiles.All(t => t.Matched)` báo thắng ngay khi chưa sinh ra ô nào.'},
{id:'n13',q:'Có bao nhiêu giá trị bị trùng?',c:R`var ids = new[] { 1, 2, 2, 3, 3, 3 };
var dup = ids.GroupBy(n => n).Count(g => g.Count() > 1);
Console.WriteLine(dup);`,o:'2',e:'`GroupBy` gom các số giống nhau: nhóm 1 có 1 số, nhóm 2 có 2 số, nhóm 3 có 3 số.\n`Count(...)` đếm những nhóm có nhiều hơn một số: nhóm 2 và nhóm 3, nên ra 2. Dùng cách này để tìm id bị trùng trong config.'},
{id:'n14',q:'In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`Console.WriteLine((int)2.9f);
Console.WriteLine(Math.Round(2.5));`,o:'2 2',e:'`(int)` cắt bỏ phần lẻ, không làm tròn, nên 2.9 ra 2.\n`Math.Round` khi đứng đúng giữa hai số thì chọn số chẵn. 2.5 nằm giữa 2 và 3 nên ra 2, còn 3.5 thì ra 4.'}
]});
