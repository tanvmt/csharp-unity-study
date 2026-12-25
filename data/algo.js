TOPIC({id:'algo', n:'Thuật toán trong game', th:[
 'Lưới 2D cất trong mảng 1 chiều: `index = row * width + col`. Ngược lại: `row = index / width`, `col = index % width`.',
 '**Fisher-Yates** là cách xáo trộn công bằng: đi từ cuối về đầu, đổi chỗ phần tử `i` với một vị trí ngẫu nhiên từ 0 tới `i`.',
 '**BFS** dùng `Queue`, lan ra từng lớp nên tìm được đường ngắn nhất trên lưới. **DFS** dùng `Stack` hoặc đệ quy, đi sâu hết một nhánh rồi mới quay lại.',
 'Duyệt lưới hay đồ thị luôn phải đánh dấu ô đã thăm. Quên thì lặp vô hạn.',
 'Độ phức tạp: hai vòng lặp lồng nhau trên `n` phần tử là O(n²). Với n = 1000 là một triệu bước, chạy mỗi frame là quá nặng.',
 '`new System.Random(seed)` cho cùng dãy số mỗi lần chạy với cùng seed. Hợp để tái hiện bug hoặc làm màn chơi hằng ngày giống nhau cho mọi người.'],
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
Console.WriteLine(index % width);`,o:'2 4',e:'14 chia 5 được 2, dư 4. Hàng và cột đều đếm từ 0.'},
{id:'v2',q:'Lưới rộng 6 ô. Ô ở hàng 3, cột 2 có index bao nhiêu?',o:'20',e:'3 × 6 + 2 = 20. Nhân với chiều rộng, không phải chiều cao: nhầm chỗ này chỉ lộ ra khi lưới không vuông.'},
{id:'v3',q:'Xáo trộn Fisher-Yates, chỗ trống cần điền gì?',c:R`for (int i = list.Count - 1; i > 0; i--)
{
    int j = Random.Range(0, ____);
    (list[i], list[j]) = (list[j], list[i]);
}`,a:['i + 1','i','list.Count','i - 1'],e:'Phần tử phải có cơ hội ở nguyên chỗ, nên lấy cả `i`. Dùng `list.Count` thì vẫn xáo được, nhưng các kết quả không đều nhau.'},
{id:'v4',q:'Tìm đường đi ít bước nhất trên lưới có vật cản. Nên dùng gì?',a:['BFS với Queue','DFS với Stack','Fisher-Yates','Binary search'],e:'BFS đi hết các ô cách 1 bước rồi mới tới 2 bước, nên lần đầu chạm đích là đường ngắn nhất. Ô có chi phí khác nhau thì dùng Dijkstra hoặc A*.'},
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
Console.WriteLine(Fill(0, 0));`,o:'3',e:'Ô ở góc dưới bên phải chỉ chạm theo đường chéo nên không tính. `seen.Add` trả về `false` nếu ô đã thăm, nhờ vậy không lặp vô hạn.'},
{id:'v6',q:'Đoạn này in ra gì?',c:R`int F(int n) => n <= 1 ? n : F(n - 1) + F(n - 2);
Console.WriteLine(F(7));`,o:'13',e:'Dãy 0, 1, 1, 2, 3, 5, 8, 13. Đệ quy kiểu này tính lại rất nhiều lần, `n` lớn thì nên lưu kết quả đã tính.'},
{id:'v7',q:'Flood fill bằng BFS làm game treo cứng. Nghi điều gì đầu tiên?',a:['Không đánh dấu ô đã thăm nên hai ô gọi nhau mãi','Queue chậm hơn Stack khoảng một nghìn lần','Lưới chưa được đổi từ mảng 2 chiều sang 1 chiều','Hàm được gọi từ Update thay vì từ FixedUpdate'],e:'Ô A thêm ô B, ô B lại thêm ô A, hàng đợi không bao giờ hết.'},
{id:'v8',q:'Đoạn này in ra gì? (cách nhau bằng dấu cách)',c:R`var scores = new List<int> { 20, 5, 100 };
scores.Sort((a, b) => b.CompareTo(a));
Console.WriteLine(string.Join(" ", scores));`,o:'100 20 5',e:'`b.CompareTo(a)` là giảm dần, `a.CompareTo(b)` là tăng dần. Sắp xếp số đang ở dạng chuỗi thì "100" lại đứng trước "20".'},
{id:'v9',q:'Muốn "màn chơi hôm nay" giống nhau trên mọi máy mà không cần server. Cách nào?',a:['Dùng ngày hiện tại làm seed cho bộ sinh ngẫu nhiên','Gọi Random.Range nhiều lần rồi lấy giá trị trung bình','Tạo màn chơi trong Awake thay vì tạo trong Start','Lưu màn chơi vào PlayerPrefs của người chơi đầu tiên'],e:'Cùng seed thì cùng dãy số: `new System.Random(20261225)`. Nhớ chốt múi giờ, và bản cập nhật không được đổi thứ tự gọi random.'}
]});
