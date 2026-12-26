TOPIC({id:'algo', n:'Thuật toán trong game',
ex:[
{n:'Xáo bài công bằng', bad:R`// thiên lệch, lại chậm hơn
list = list.OrderBy(x => Random.Range(0, 10)).ToList();`, good:R`for (int i = list.Count - 1; i > 0; i--)
{
    int j = Random.Range(0, i + 1); // lấy cả i
    (list[i], list[j]) = (list[j], list[i]);
}`, e:'Cách đầu có nhiều số trùng nhau, nên phần tử đứng trước dễ giữ nguyên thứ tự.'},
{n:'Đếm vùng cùng màu bằng BFS', good:R`int CountRegion(int[,] grid, int r, int c)
{
    int rows = grid.GetLength(0), cols = grid.GetLength(1), color = grid[r, c];
    var seen = new bool[rows, cols];
    var queue = new Queue<(int r, int c)>();
    queue.Enqueue((r, c));
    seen[r, c] = true;
    int count = 0;
    while (queue.Count > 0)
    {
        var (y, x) = queue.Dequeue();
        count++;
        foreach (var (dy, dx) in new[] { (0, 1), (0, -1), (1, 0), (-1, 0) })
        {
            int ny = y + dy, nx = x + dx;
            if (ny < 0 || nx < 0 || ny >= rows || nx >= cols)
                continue;
            if (seen[ny, nx] || grid[ny, nx] != color)
                continue;
            seen[ny, nx] = true; // đánh dấu lúc cho vào hàng đợi
            queue.Enqueue((ny, nx));
        }
    }
    return count;
}`, e:'Đánh dấu lúc cho vào hàng đợi, không phải lúc lấy ra, để một ô không bị thêm nhiều lần.'}
],
qs:[
{id:'v1',q:'Lưới rộng 5 ô. Ô có index 14 nằm ở hàng, cột nào? (cách nhau bằng dấu cách)',c:R`int width = 5, index = 14;
Console.WriteLine(index / width);
Console.WriteLine(index % width);`,o:'2 4',e:'Mỗi hàng có 5 ô. 14 chia 5 được 2, dư 4: đã đi hết 2 hàng, và đang ở ô thứ 4 của hàng kế tiếp.\nHàng và cột đều đếm từ 0, nên là hàng 2, cột 4.'},
{id:'v2',q:'Lưới rộng 6 ô. Ô ở hàng 3, cột 2 có index bao nhiêu?',o:'20',e:'Trước hàng 3 có 3 hàng đầy, mỗi hàng 6 ô, tức là 18 ô. Cộng thêm 2 ô của cột: 20.\nLuôn nhân với chiều **rộng**. Nhầm sang chiều cao thì lưới vuông vẫn chạy đúng, nên lỗi rất dễ lọt.'},
{id:'v3',q:'Xáo trộn Fisher-Yates, chỗ trống cần điền gì?',c:R`for (int i = list.Count - 1; i > 0; i--)
{
    int j = Random.Range(0, ____);
    (list[i], list[j]) = (list[j], list[i]);
}`,a:['i + 1','i','list.Count','i - 1'],e:'Mỗi lá phải có cơ hội đứng yên tại chỗ, nên `j` được phép bằng `i`. `Random.Range` không lấy số cuối, vì vậy phải viết `i + 1`.\nĐiền `list.Count` thì vẫn xáo được, nhưng có những thứ tự ra nhiều hơn thứ tự khác.'},
{id:'v4',q:'Tìm đường đi ít bước nhất trên lưới có vật cản. Nên dùng gì?',a:['BFS với Queue','DFS với Stack','Fisher-Yates','Binary search'],e:'BFS lan ra như giọt mực: xét hết các ô cách 1 bước, rồi mới tới các ô cách 2 bước. Lần đầu chạm đích chắc chắn là ít bước nhất.\nDFS đi sâu một ngả nên có thể tìm ra đường vòng rất dài. Nếu các ô tốn sức khác nhau, như bùn và đường nhựa, thì dùng Dijkstra hoặc A*.'},
{id:'v5',q:'Bắt đầu từ góc trên bên trái, vùng số 1 liền nhau (4 hướng) có bao nhiêu ô?',c:R`var g = new[] { "110", "010", "001" };
var seen = new HashSet<(int, int)>();
int Fill(int r, int c)
{
    if (r < 0 || c < 0 || r > 2 || c > 2)
        return 0;
    if (g[r][c] == '0' || !seen.Add((r, c)))
        return 0;
    return 1 + Fill(r + 1, c) + Fill(r - 1, c) + Fill(r, c + 1) + Fill(r, c - 1);
}
Console.WriteLine(Fill(0, 0));`,o:'3',e:'Bắt đầu ở góc trên bên trái, đi sang phải được 1 ô, rồi đi xuống được 1 ô. Tổng cộng 3 ô.\nÔ số 1 ở góc dưới bên phải chỉ chạm theo đường chéo nên không tính.\n`seen.Add` trả về `false` khi ô đã đi qua, nhờ vậy hàm không chạy vòng mãi.'},
{id:'v6',q:'Đoạn này in ra gì?',c:R`int F(int n) => n <= 1 ? n : F(n - 1) + F(n - 2);
Console.WriteLine(F(7));`,o:'13',e:'Mỗi số bằng tổng hai số trước nó: 0, 1, 1, 2, 3, 5, 8, 13. Số ở vị trí 7 (đếm từ 0) là 13.\nCách viết này tính đi tính lại cùng một số rất nhiều lần. `n` lớn thì nên lưu lại kết quả đã tính.'},
{id:'v7',q:'Flood fill bằng BFS làm game treo cứng. Nghi điều gì đầu tiên?',a:['Không đánh dấu ô đã thăm nên hai ô gọi nhau mãi','Queue chậm hơn Stack khoảng một nghìn lần','Lưới chưa được đổi từ mảng 2 chiều sang 1 chiều','Hàm được gọi từ Update thay vì từ FixedUpdate'],e:'Ô A đưa ô B vào hàng đợi. Tới lượt B, nó thấy A nằm cạnh nên lại đưa A vào. Hai ô cứ gọi nhau, hàng đợi không bao giờ hết, và game treo.\nHãy đánh dấu ô ngay lúc đưa vào hàng đợi, và bỏ qua ô đã đánh dấu.'},
{id:'v8',q:'Đoạn này in ra gì? (cách nhau bằng dấu cách)',c:R`var scores = new List<int> { 20, 5, 100 };
scores.Sort((a, b) => b.CompareTo(a));
Console.WriteLine(string.Join(" ", scores));`,o:'100 20 5',e:'Hàm so sánh trả lời câu "ai đứng trước". `a.CompareTo(b)` xếp từ nhỏ tới lớn, đảo thành `b.CompareTo(a)` thì từ lớn tới nhỏ.\nCẩn thận khi số đang ở dạng chuỗi: "100" sẽ đứng trước "20" vì so từng ký tự.'},
{id:'v9',q:'Muốn "màn chơi hôm nay" giống nhau trên mọi máy mà không cần server. Cách nào?',a:['Dùng ngày hiện tại làm seed cho bộ sinh ngẫu nhiên','Gọi Random.Range nhiều lần rồi lấy giá trị trung bình','Tạo màn chơi trong Awake thay vì tạo trong Start','Lưu màn chơi vào PlayerPrefs của người chơi đầu tiên'],e:'Bộ sinh ngẫu nhiên thật ra là một công thức. Cùng số khởi đầu (seed) thì ra cùng một dãy số, trên máy nào cũng vậy: `new System.Random(20261225)`.\nNhớ thống nhất múi giờ, và khi cập nhật game không được đổi thứ tự các lần gọi random.'}
]});
