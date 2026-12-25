TOPIC({id:'rev', n:'Review code AI viết', th:[
 'Code AI thường gọn, đặt tên đẹp và biên dịch được. Những điều đó **không** chứng minh nó đúng. Hãy đọc như đọc code của người lạ.',
 'Danh sách kiểm nhanh: mở lại lần hai, đóng giữa chừng, bấm hai lần, danh sách rỗng, giá trị ở biên, object đã destroy.',
 'AI không thấy hết project của bạn: có thể viết lại thứ đã có sẵn, hoặc bỏ qua quy ước của team.',
 'AI có thể gọi hàm không tồn tại hoặc đã bị thay ở phiên bản Unity bạn dùng. Hàm lạ thì tra tài liệu.',
 'Cảnh giác với `try/catch` rỗng, `if (x != null)` rải khắp nơi, `delay` cho "chắc": chúng thường che lỗi thay vì sửa.',
 'Khi nhờ AI, nói rõ phiên bản Unity, ràng buộc, các trường hợp phải chịu được, và yêu cầu thay đổi nhỏ. Rồi tự chạy thử.',
 'Quy tắc cuối: không giải thích được thì không merge. Lỗi trong code đó vẫn là trách nhiệm của người đưa nó vào.'],
ex:[
{n:'Đoạn này sai ở mấy chỗ?', bad:R`public class RewardPopup : MonoBehaviour
{
    async void Start()
    {
        GameEvents.OnCoin += Refresh;
        var icon = await LoadIconAsync();
        GetComponent<Image>().sprite = icon;
    }

    void Refresh(int c)
    {
        coinText.text = "Coins: " + c;
    }
}`, good:R`public class RewardPopup : MonoBehaviour
{
    void OnEnable()
    {
        GameEvents.OnCoin += Refresh;
    }

    void OnDisable()
    {
        GameEvents.OnCoin -= Refresh;
    }

    async void Start()
    {
        try
        {
            var icon = await LoadIconAsync();
            if (this == null)
                return; // popup đã đóng
            image.sprite = icon;
        }
        catch (Exception e)
        {
            Debug.LogException(e, this);
        }
    }

    void Refresh(int c)
    {
        coinText.text = "Coins: " + c;
    }
}`, e:'Ba lỗi: không gỡ event, không kiểm tra popup còn tồn tại sau `await`, và lỗi tải ảnh không được xử lý.'}
],
qs:[
{id:'z1',q:'AI viết đồng hồ cho popup, popup được bật tắt bằng SetActive. Lỗi ở đâu?',c:R`void Start()
{
    StartCoroutine(Tick());
}

IEnumerator Tick()
{
    while (_left > 0)
    {
        _left--;
        label.text = _left.ToString();
        yield return new WaitForSeconds(1f);
    }
}`,a:['Đóng rồi mở lại popup thì đồng hồ đứng yên','Vòng while làm game treo ngay khi mở popup','Coroutine không đổi được nội dung của text','Đồng hồ chạy nhanh gấp đôi ở lần mở đầu'],e:'`SetActive(false)` dừng hẳn coroutine, mà `Start` chỉ chạy một lần. Chuyển `StartCoroutine` sang `OnEnable`. Đếm bằng mốc thời gian kết thúc còn đúng cả khi app bị đưa xuống nền.'},
{id:'z2',q:'Người chơi có đúng 100 vàng, món đồ giá 100. Chuyện gì xảy ra?',c:R`bool TryBuy(int price)
{
    if (_coins > price)
    {
        _coins -= price;
        return true;
    }
    return false;
}`,a:['Không mua được dù vừa đủ tiền','Mua được và số vàng còn lại là 0','Mua được nhưng số vàng thành số âm','Mua được hai món trong một lần bấm'],e:'Phải là `>=`. Lỗi ở biên rất khó thấy khi đọc lướt, nên luôn thử với giá trị vừa bằng.'},
{id:'z3',q:'Code chọn quà ngẫu nhiên này có vấn đề gì?',c:R`Reward Pick(List<Reward> rewards)
{
    return rewards[Random.Range(0, rewards.Count - 1)];
}`,a:['Món cuối danh sách không bao giờ được chọn','Món đầu danh sách không bao giờ được chọn','Thỉnh thoảng vượt quá cuối danh sách và lỗi','Luôn trả về cùng một món ở mọi lần gọi'],e:'Với số nguyên, `Random.Range` đã không lấy số cuối, trừ thêm 1 là thừa. Lỗi này không báo gì, chỉ lộ khi có người thắc mắc. Danh sách rỗng cũng chưa được xử lý.'},
{id:'z4',q:'Cuộn nhanh danh sách, thỉnh thoảng một ô hiện nhầm ảnh của món khác. Vì sao?',c:R`async void SetItem(string id)
{
    var sprite = await LoadAsync(id);
    image.sprite = sprite;
}`,a:['Ảnh gọi trước tải xong sau và ghi đè lên ảnh mới','LoadAsync trả về ngẫu nhiên một ảnh trong bộ nhớ','Image chỉ đổi sprite được một lần trong mỗi frame','async void luôn chạy các lời gọi theo thứ tự ngược'],e:'Ô được dùng lại cho món khác khi ảnh cũ chưa tải xong. Lưu `_id = id;` trước khi chờ, sau `await` nếu `_id != id` thì bỏ qua.'},
{id:'z5',q:'Đoạn này trông rất an toàn. Nguy hiểm ở đâu?',c:R`SaveData Load()
{
    try
    {
        return JsonUtility.FromJson<SaveData>(File.ReadAllText(path));
    }
    catch
    {
        return new SaveData();
    }
}`,a:['Lỗi đọc tạm thời thành save trắng, rồi bị lưu đè lên','JsonUtility không đọc được file nằm ngoài thư mục Assets','File.ReadAllText chỉ đọc được dòng đầu tiên của file','new SaveData() không biên dịch được bên trong catch'],e:'Người chơi mất hết tiến độ mà không có dòng log nào. Nên ghi log, giữ lại file hỏng, và có bản sao lưu để khôi phục.'},
{id:'z6',q:'Script này có gỡ event đàng hoàng. Lỗi còn lại là gì?',c:R`void OnEnable()
{
    Shop.OnBuy += Refresh;
}

void OnDestroy()
{
    Shop.OnBuy -= Refresh;
}`,a:['Tắt bật nhiều lần thì Refresh bị đăng ký nhiều lần','OnDestroy không được phép truy cập class Shop','Refresh không bao giờ chạy vì đăng ký quá sớm','Event bị gỡ ngay sau khi vừa được đăng ký xong'],e:'`OnEnable` đi cặp với `OnDisable`, `Awake` đi cặp với `OnDestroy`. Lệch cặp thì mỗi lần bật lại thêm một lần đăng ký.'},
{id:'z7',q:'Hàm này chạy đúng. Vì sao vẫn nên yêu cầu sửa?',c:R`void Update()
{
    _target = _enemies
        .Where(e => e != null)
        .OrderBy(e => (e.transform.position - transform.position).sqrMagnitude)
        .FirstOrDefault();
}`,a:['Sinh rác và sắp xếp cả danh sách mỗi frame','sqrMagnitude cho sai con quái gần nhất','Where không lọc được quái đã bị destroy','FirstOrDefault ném lỗi khi hết quái'],e:'Chỉ cần tìm nhỏ nhất nên một vòng `for` là đủ, không cần sắp xếp. Cũng có thể tìm lại vài lần mỗi giây thay vì mỗi frame.'},
{id:'z8',q:'Đoạn tính điểm trung bình in ra gì?',c:R`int[] scores = { 1, 2 };
int sum = 0;
foreach (var s in scores)
    sum += s;
float avg = sum / scores.Length;
Console.WriteLine(avg);`,o:'1',e:'`3 / 2` là phép chia số nguyên, ra 1 rồi mới đổi sang `float`. Khai báo `float avg` khiến người đọc lướt tưởng là đúng.'},
{id:'z9',q:'AI muốn làm việc gì đó mỗi giây một lần. Code này hoạt động thế nào?',c:R`void Update()
{
    if (Time.time % 1f == 0f)
        SpawnEnemy();
}`,a:['Gần như không bao giờ chạy đúng nhịp','Chạy đúng một lần trong mỗi giây','Chạy ở mọi frame trong suốt ván chơi','Chỉ chạy khi game bị tạm dừng lại'],e:'`Time.time` hiếm khi rơi đúng số nguyên. Dùng bộ đếm: `_timer += Time.deltaTime; if (_timer >= 1f) { _timer -= 1f; SpawnEnemy(); }`.'},
{id:'z10',q:'Bấm chơi lại (load lại scene) thì điểm không về 0. Vì sao?',c:R`public class Score : MonoBehaviour
{
    public static int Value;
    public void Add(int n)
    {
        Value += n;
    }
}`,a:['Biến static không bị xoá khi load lại scene','Unity tự lưu biến public vào PlayerPrefs','Hàm Add được gọi lại khi scene vừa load','MonoBehaviour không reset được kiểu int'],e:'Đặt lại `Value = 0` khi bắt đầu ván, hoặc tốt hơn là không dùng static. Nếu tắt Domain Reload trong Editor, biến static còn giữ giá trị qua cả lần bấm Play sau.'},
{id:'z11',q:'AI dùng một hàm Unity bạn chưa từng thấy và IDE báo đỏ. Việc nên làm trước?',a:['Tra tài liệu đúng phiên bản Unity của project','Cài thêm package cho tới khi hết báo đỏ','Nâng cấp cả project lên bản Unity mới nhất','Bảo AI viết lại cho tới khi hết báo đỏ'],e:'Hàm có thể không tồn tại, đã đổi tên, hoặc thuộc phiên bản khác. Tra một lần còn giúp bạn hiểu nó làm gì thật sự.'},
{id:'z12',q:'AI đưa ra một thay đổi 900 dòng, chạy thử thấy ổn. Cách xử lý tốt nhất trước khi merge?',a:['Chia nhỏ, đọc hiểu từng phần rồi thử các ca biên','Merge luôn vì đã chạy thử và không thấy lỗi nào','Chỉ đọc các dòng có comment do AI viết giải thích','Nhờ chính AI đó xác nhận là code không có lỗi'],e:'"Chạy thử thấy ổn" thường chỉ là đường đi thuận lợi. Nhờ một AI khác soi lỗi cũng có ích, nhưng không thay được việc bạn hiểu code.'}
]});
