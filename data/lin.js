TOPIC({id:'lin', n:'LINQ và cú pháp C#', th:[
 'LINQ như `Where`, `Select` **chạy trễ**: chỉ duyệt khi có người lấy kết quả (`foreach`, `Count()`, `ToList()`), và mỗi lần lấy là duyệt lại.',
 'Chia hai số nguyên thì mất phần thập phân: `5 / 2` là 2. Muốn 2.5 thì viết `5 / 2f`.',
 '`&&` và `||` dừng sớm: vế trái đã đủ kết luận thì vế phải không chạy.',
 '`finally` vẫn chạy khi hàm `return` hoặc có exception được bắt. `using` là cách viết gọn để luôn gọi `Dispose()`.',
 '`%` của số âm cho kết quả âm hoặc 0. Muốn quay vòng chỉ số: `((i % n) + n) % n`.',
 'Danh sách rỗng: `Any()` là `false`, còn `All(...)` là `true` vì không có phần tử nào vi phạm.',
 'Ép `(int)2.9f` là cắt phần lẻ, ra 2. `Mathf.RoundToInt(2.5f)` làm tròn về số chẵn gần nhất, cũng ra 2.',
 'Định dạng số trong chuỗi: `$"{7:D3}"` ra 007, tiện để hiện đồng hồ hoặc số màn chơi.'],
ex:[
{n:'Thanh máu luôn trống', bad:R`float percent = hp / maxHp; // hai biến int`, good:R`float percent = (float)hp / maxHp;`, e:'Chỉ cần một vế là `float` thì phép chia giữ phần thập phân. Nhớ xét cả trường hợp `maxHp` bằng 0.'}
],
qs:[
{id:'n1',q:'Đoạn này in ra gì?',c:R`var nums = new List<int> { 1, 2, 3 };
var big = nums.Where(n => n > 1);
nums.Add(4);
Console.WriteLine(big.Count());`,o:'3',e:'`Where` chạy trễ: tới lúc `Count()` mới duyệt, khi đó list đã có số 4. Muốn chốt kết quả ngay thì thêm `.ToList()`.'},
{id:'n2',q:'Đoạn này in ra gì?',c:R`int hp = 50, maxHp = 100;
float percent = hp / maxHp;
Console.WriteLine(percent);`,o:'0',e:'Hai số nguyên chia nhau ra 0 trước, rồi mới đổi sang `float`. Đây là lý do thanh máu bị trống. Sửa: `(float)hp / maxHp`.'},
{id:'n3',q:'Đoạn này in ra gì?',c:R`int i = 1;
int a = i++;
int b = ++i;
Console.WriteLine(a + b);`,o:'4',e:'`i++` trả giá trị cũ rồi mới tăng: a = 1, i = 2. `++i` tăng trước rồi trả: i = 3, b = 3. Tổng là 4.'},
{id:'n4',q:'Không có phần tử nào khớp thì First và FirstOrDefault khác nhau thế nào?',a:['First ném exception, FirstOrDefault trả về mặc định','Cả hai đều trả về null','First trả về null, FirstOrDefault ném exception','Cả hai đều ném exception'],e:'Giá trị mặc định là `null` với class, 0 với `int`. Dùng `FirstOrDefault` thì nhớ kiểm tra trước khi dùng.'},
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
Test();`,o:'A B',e:'`finally` vẫn chạy dù đã `return`. Hợp để mở khoá input hoặc tắt màn hình loading trong mọi trường hợp.'},
{id:'n6',q:'Đoạn này in ra gì?',c:R`int calls = 0;
bool Check()
{
    calls++;
    return true;
}

bool a = false && Check();
bool b = true || Check();
bool c = true && Check();
Console.WriteLine(calls);`,o:'1',e:'Chỉ dòng cuối cần xét vế phải. Nhờ vậy `list != null && list.Count > 0` an toàn.'},
{id:'n7',q:'Random.Range(0, 3) với số nguyên trả về những giá trị nào?',a:['0, 1, 2','0, 1, 2, 3','1, 2, 3','1, 2'],e:'Với `int`, số cuối không được lấy, nên `Random.Range(0, list.Count)` an toàn. Với `float` thì số cuối có thể được lấy.'},
{id:'n8',q:'Đoạn này in ra gì?',c:R`int index = -1;
int count = 5;
Console.WriteLine(index % count);`,o:'-1',e:'`%` giữ dấu của số bị chia. Làm carousel lùi trang thì dùng `(index + count) % count` để ra 4.'},
{id:'n9',q:'Vì sao không nên so sánh hai float bằng ==?',a:['Sai số làm tròn khiến hai số gần bằng vẫn khác nhau','Kiểu float không có sẵn toán tử == trong ngôn ngữ C#','So sánh float bằng == sinh GC allocation mỗi lần gọi','Toán tử == với float chỉ so sánh phần nguyên của số'],e:'Dùng `Mathf.Approximately(a, b)`, hoặc kiểm tra `Mathf.Abs(a - b) < 0.01f`.'},
{id:'n10',q:'Đoạn này in ra gì?',c:R`var nums = new[] { 3, 1, 2 };
var r = nums.OrderBy(n => n).Select(n => n * n);
Console.WriteLine(string.Join(" ", r));`,o:'1 4 9',e:'`OrderBy` sắp thành 1, 2, 3, rồi `Select` biến đổi từng phần tử. Mảng `nums` gốc không bị đổi.'},
{id:'n11',q:'Đoạn này in ra gì?',c:R`int calls = 0;
var nums = new List<int> { 1, 2, 3 };
var q = nums.Select(n =>
{
    calls++;
    return n * 2;
});
var a = q.ToList();
var b = q.ToList();
Console.WriteLine(calls);`,o:'6',e:'Mỗi lần lấy kết quả là LINQ chạy lại từ đầu: 3 + 3. Dùng nhiều lần thì gọi `ToList()` một lần rồi giữ lại.'},
{id:'n12',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`var empty = new List<int>();
Console.WriteLine(empty.Any(n => n > 0));
Console.WriteLine(empty.All(n => n > 0));`,o:'False True',e:'Bẫy hay gặp: kiểm tra thắng bằng `tiles.All(t => t.Matched)` sẽ đúng ngay khi `tiles` còn rỗng.'},
{id:'n13',q:'Có bao nhiêu giá trị bị trùng?',c:R`var ids = new[] { 1, 2, 2, 3, 3, 3 };
var dup = ids.GroupBy(n => n).Count(g => g.Count() > 1);
Console.WriteLine(dup);`,o:'2',e:'`GroupBy` gom thành 3 nhóm, hai nhóm (2 và 3) có nhiều hơn một phần tử. Hợp để kiểm tra id trùng trong config.'},
{id:'n14',q:'In ra 2 số nào? (cách nhau bằng dấu cách)',c:R`Console.WriteLine((int)2.9f);
Console.WriteLine(Math.Round(2.5));`,o:'2 2',e:'Ép kiểu thì cắt phần lẻ. `Math.Round` với phần lẻ đúng 0.5 thì về số chẵn gần nhất, nên 2.5 ra 2 còn 3.5 ra 4.'}
]});
