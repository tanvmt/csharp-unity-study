TOPIC({id:'rev', n:'Review code AI viết',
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
}`,a:['Đóng rồi mở lại popup thì đồng hồ đứng yên','Vòng while làm game treo ngay khi mở popup','Coroutine không đổi được nội dung của text','Đồng hồ chạy nhanh gấp đôi ở lần mở đầu'],e:'Lần mở đầu, `Start` chạy và đồng hồ đếm. Đóng popup bằng `SetActive(false)` thì coroutine bị huỷ. Mở lại, `Start` không chạy lần hai, nên không ai khởi động lại đồng hồ.\nChuyển `StartCoroutine` sang `OnEnable`. Tốt hơn nữa là lưu giờ kết thúc rồi tính số giây còn lại, như vậy app xuống nền vẫn đúng.'},
{id:'z2',q:'Người chơi có đúng 100 vàng, món đồ giá 100. Chuyện gì xảy ra?',c:R`bool TryBuy(int price)
{
    if (_coins > price)
    {
        _coins -= price;
        return true;
    }
    return false;
}`,a:['Không mua được dù vừa đủ tiền','Mua được và số vàng còn lại là 0','Mua được nhưng số vàng thành số âm','Mua được hai món trong một lần bấm'],e:'Câu hỏi đúng phải là "có đủ tiền không", và 100 vàng là đủ để mua món 100. Dấu `>` đòi phải **nhiều hơn** 100, nên cần đổi thành `>=`.\nLỗi này rất dễ lọt khi đọc lướt. Hãy luôn thử với trường hợp vừa đúng bằng.'},
{id:'z3',q:'Code chọn quà ngẫu nhiên này có vấn đề gì?',c:R`Reward Pick(List<Reward> rewards)
{
    return rewards[Random.Range(0, rewards.Count - 1)];
}`,a:['Món cuối danh sách không bao giờ được chọn','Món đầu danh sách không bao giờ được chọn','Thỉnh thoảng vượt quá cuối danh sách và lỗi','Luôn trả về cùng một món ở mọi lần gọi'],e:'`Random.Range` với số nguyên vốn đã không lấy số cuối. Trừ thêm 1 nữa thì món cuối cùng không bao giờ được chọn. Chỉ cần `rewards.Count`.\nLỗi này không báo gì, chỉ lộ ra khi có người thắc mắc sao mãi không trúng. Ngoài ra danh sách rỗng cũng chưa được xử lý.'},
{id:'z4',q:'Cuộn nhanh danh sách, thỉnh thoảng một ô hiện nhầm ảnh của món khác. Vì sao?',c:R`async void SetItem(string id)
{
    var sprite = await LoadAsync(id);
    image.sprite = sprite;
}`,a:['Ảnh gọi trước tải xong sau và ghi đè lên ảnh mới','LoadAsync trả về ngẫu nhiên một ảnh trong bộ nhớ','Image chỉ đổi sprite được một lần trong mỗi frame','async void luôn chạy các lời gọi theo thứ tự ngược'],e:'Ô đang chờ ảnh kiếm thì bị cuộn đi, và được dùng lại để hiện khiên. Ảnh khiên tải xong trước, rồi ảnh kiếm mới về và đè lên.\nCách sửa: trước khi chờ, ghi nhớ `_id = id;`. Sau `await`, nếu `_id != id` nghĩa là ô đã chuyển sang món khác, thì bỏ ảnh này đi.'},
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
}`,a:['Lỗi đọc tạm thời thành save trắng, rồi bị lưu đè lên','JsonUtility không đọc được file nằm ngoài thư mục Assets','File.ReadAllText chỉ đọc được dòng đầu tiên của file','new SaveData() không biên dịch được bên trong catch'],e:'File có thể chỉ bị khoá trong chốc lát. Code này coi như chưa có gì và trả về save trắng. Lần lưu tiếp theo, save trắng ghi đè lên file thật, và người chơi mất hết.\nHãy ghi log, giữ lại file bị lỗi, và có một bản sao lưu để khôi phục.'},
{id:'z6',q:'Script này có gỡ event đàng hoàng. Lỗi còn lại là gì?',c:R`void OnEnable()
{
    Shop.OnBuy += Refresh;
}

void OnDestroy()
{
    Shop.OnBuy -= Refresh;
}`,a:['Tắt bật nhiều lần thì Refresh bị đăng ký nhiều lần','OnDestroy không được phép truy cập class Shop','Refresh không bao giờ chạy vì đăng ký quá sớm','Event bị gỡ ngay sau khi vừa được đăng ký xong'],e:'Mỗi lần bật là đăng ký thêm một lần, nhưng chỉ gỡ khi object bị xoá. Bật tắt 5 lần thì `Refresh` chạy 5 lần cho mỗi lần mua.\nNhớ theo cặp: `OnEnable` đi với `OnDisable`, `Awake` đi với `OnDestroy`.'},
{id:'z7',q:'Hàm này chạy đúng. Vì sao vẫn nên yêu cầu sửa?',c:R`void Update()
{
    _target = _enemies
        .Where(e => e != null)
        .OrderBy(e => (e.transform.position - transform.position).sqrMagnitude)
        .FirstOrDefault();
}`,a:['Sinh rác và sắp xếp cả danh sách mỗi frame','sqrMagnitude cho sai con quái gần nhất','Where không lọc được quái đã bị destroy','FirstOrDefault ném lỗi khi hết quái'],e:'Kết quả đúng, nhưng mỗi frame nó tạo rác và sắp xếp cả danh sách, chỉ để lấy một con gần nhất. Giống xếp cả lớp theo chiều cao để tìm bạn thấp nhất.\nMột vòng `for` nhớ con gần nhất là đủ. Thường cũng không cần tìm mỗi frame, vài lần mỗi giây là được.'},
{id:'z8',q:'Đoạn tính điểm trung bình in ra gì?',c:R`int[] scores = { 1, 2 };
int sum = 0;
foreach (var s in scores)
    sum += s;
float avg = sum / scores.Length;
Console.WriteLine(avg);`,o:'1',e:'Tổng là 3, có 2 phần tử, cả hai đều là số nguyên nên 3 / 2 ra 1. Sau đó 1 mới được đổi sang `float`.\nChữ `float avg` ở đầu dòng dễ làm người đọc lướt yên tâm. Viết đúng là `(float)sum / scores.Length`.'},
{id:'z9',q:'AI muốn làm việc gì đó mỗi giây một lần. Code này hoạt động thế nào?',c:R`void Update()
{
    if (Time.time % 1f == 0f)
        SpawnEnemy();
}`,a:['Gần như không bao giờ chạy đúng nhịp','Chạy đúng một lần trong mỗi giây','Chạy ở mọi frame trong suốt ván chơi','Chỉ chạy khi game bị tạm dừng lại'],e:'`Time.time` tăng theo từng frame: 0.983, 1.0004, 1.017... Rất hiếm khi nó đúng bằng 1.0, nên điều kiện gần như không bao giờ đúng.\nHãy cộng dồn thời gian: `_timer += Time.deltaTime;`. Khi `_timer >= 1f` thì trừ đi 1 và sinh quái.'},
{id:'z10',q:'Bấm chơi lại (load lại scene) thì điểm không về 0. Vì sao?',c:R`public class Score : MonoBehaviour
{
    public static int Value;
    public void Add(int n)
    {
        Value += n;
    }
}`,a:['Biến static không bị xoá khi load lại scene','Unity tự lưu biến public vào PlayerPrefs','Hàm Add được gọi lại khi scene vừa load','MonoBehaviour không reset được kiểu int'],e:'Biến static thuộc về class, không thuộc về object trong scene. Nạp lại scene xoá object nhưng không đụng tới nó, nên điểm cũ còn nguyên.\nHãy đặt `Value = 0` khi bắt đầu ván mới, hoặc tốt hơn là đừng dùng static cho điểm. Nếu tắt Domain Reload, số này còn giữ qua cả lần bấm Play sau.'},
{id:'z11',q:'AI dùng một hàm Unity bạn chưa từng thấy và IDE báo đỏ. Việc nên làm trước?',a:['Tra tài liệu đúng phiên bản Unity của project','Cài thêm package cho tới khi hết báo đỏ','Nâng cấp cả project lên bản Unity mới nhất','Bảo AI viết lại cho tới khi hết báo đỏ'],e:'Báo đỏ nghĩa là project không có hàm đó. Có thể AI bịa ra, hàm đã đổi tên, hoặc chỉ có ở bản Unity khác. Trang tài liệu có mục chọn phiên bản, tra đúng bản mình dùng là biết ngay.\nBảo AI viết lại tới khi hết đỏ thì có thể chạy được, nhưng bạn vẫn không biết nó làm gì.'},
{id:'z12',q:'AI đưa ra một thay đổi 900 dòng, chạy thử thấy ổn. Cách xử lý tốt nhất trước khi merge?',a:['Chia nhỏ, đọc hiểu từng phần rồi thử các ca biên','Merge luôn vì đã chạy thử và không thấy lỗi nào','Chỉ đọc các dòng có comment do AI viết giải thích','Nhờ chính AI đó xác nhận là code không có lỗi'],e:'"Chạy thử thấy ổn" thường chỉ là đi đúng con đường thuận lợi. 900 dòng thì không ai đọc kỹ nổi trong một lần, nên phải chia ra.\nVới mỗi phần, hãy thử mở lại lần hai, bấm nhanh, danh sách rỗng. Nhờ một AI khác soi thêm cũng tốt, nhưng bạn vẫn phải hiểu code.'}
]});
