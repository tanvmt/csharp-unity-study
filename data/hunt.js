// Nhiệm vụ săn bug. t = chủ đề, q = triệu chứng, c = code, dòng lỗi được đánh dấu bằng //! ở cuối dòng.
// Đừng đổi id của bài đã có, vì tiến độ lưu theo id.
globalThis.HUNT = [
{id:'tui-do', t:'ref', q:'Nhặt đồ nhưng số lượng trong túi không bao giờ tăng.', c:R`struct Slot
{
    public int Count;
}

readonly List<Slot> _slots = new List<Slot>();

void AddItem(int index)
{
    var slot = _slots[index]; //!
    slot.Count++; //!
    Debug.Log("Đã nhặt");
}`, fix:R`slot.Count++;
_slots[index] = slot;`, e:'`Slot` là struct, nên `var slot = _slots[index]` chép ra một bản riêng. `slot.Count++` tăng số trên bản đó, còn trong list vẫn là số cũ.\nSửa xong phải gán trở lại: `_slots[index] = slot;`. Dòng Log vẫn hiện nên rất dễ tưởng là đã chạy đúng.'},
{id:'nut-man-choi', t:'clo', q:'Bấm nút màn nào cũng vào cùng một màn cuối cùng.', c:R`void BuildButtons()
{
    for (int i = 0; i < levels.Count; i++)
    {
        var btn = Instantiate(prefab, parent);
        btn.SetLabel(i + 1);
        btn.OnClick += () => LoadLevel(i); //!
    }
}`, fix:R`int index = i;
btn.OnClick += () => LoadLevel(index);`, e:'Mọi lambda dùng chung một biến `i`. Khi người chơi bấm thì vòng lặp đã xong, `i` đã là số cuối cùng, nên nút nào cũng vào cùng một chỗ.\nSố trên nút vẫn đúng, vì `SetLabel` chạy ngay trong vòng lặp. Điều đó làm lỗi khó đoán hơn. Chép ra `int index = i;` là xong.'},
{id:'thanh-mau', t:'evt', q:'Mở shop càng nhiều lần thì mỗi lần mua, thanh tiền càng cập nhật nhiều lần.', c:R`void OnEnable()
{
    player.OnHit += Refresh;
    shop.OnBuy += Refresh;
}

void OnDisable()
{
    player.OnHit -= Refresh;
    shop.OnBuy += Refresh; //!
}`, fix:R`shop.OnBuy -= Refresh;`, e:'Trong `OnDisable` đáng lẽ phải gỡ, nhưng dòng thứ hai lại viết `+=`. Mỗi lần đóng mở shop, thay vì gỡ một lần, nó đăng ký thêm.\nĐây là lỗi copy từ `OnEnable` xuống mà quên đổi dấu. Khi đọc code, hãy so từng cặp `+=` và `-=`.'},
{id:'muc-tieu-chet', t:'life', q:'Tháp bắn báo MissingReferenceException ngay sau khi quái bị tiêu diệt.', c:R`void Update()
{
    _cooldown -= Time.deltaTime;
    if (_cooldown > 0f)
        return;

    var pos = _target?.transform.position; //!
    if (pos == null)
        return;

    Shoot(pos.Value);
    _cooldown = fireRate;
}`, fix:R`if (_target == null)
    return;
Shoot(_target.transform.position);`, e:'Quái đã bị destroy nhưng phần C# vẫn còn. Dấu `?.` chỉ thấy phần này nên tưởng quái còn sống, đọc tiếp `transform` và báo lỗi.\nVới object của Unity, hãy kiểm tra bằng `if (_target == null) return;`.'},
{id:'nut-ket', t:'async', q:'Mất mạng đúng một lần lúc mua, từ đó nút Mua không bấm được nữa.', c:R`async void OnClickBuy()
{
    if (_busy)
        return;
    _busy = true;
    await shop.BuyAsync(); //!
    ShowReward();
    _busy = false; //!
}`, fix:R`try
{
    await shop.BuyAsync();
    ShowReward();
}
catch (Exception e)
{
    Debug.LogException(e);
}
finally
{
    _busy = false;
}`, e:'Mất mạng làm `BuyAsync` báo lỗi, và code nhảy ra khỏi hàm ngay tại dòng đó. Dòng `_busy = false` ở dưới không bao giờ tới lượt, nên nút bị khoá mãi.\nĐặt việc mở khoá vào `finally`, vì nó chạy cả khi thành công lẫn khi lỗi.'},
{id:'nhap-nhay', t:'async', q:'Hết choáng rồi mà nhân vật vẫn nhấp nháy mãi.', c:R`Coroutine _blink;

void StartStun()
{
    _blink = StartCoroutine(Blink());
}

void EndStun()
{
    StopCoroutine(Blink()); //!
    sprite.enabled = true;
}`, fix:R`if (_blink != null)
    StopCoroutine(_blink);`, e:'Viết `Blink()` lần nữa là tạo ra một lượt chạy mới, và bạn đang dừng cái mới đó. Lượt đang nhấp nháy thì vẫn chạy.\nBiến `_blink` đã lưu đúng lượt đang chạy, chỉ là quên dùng: `StopCoroutine(_blink);`.'},
{id:'mau-dung-chung', t:'data', q:'Đánh một con slime thì cả bầy cùng mất máu.', c:R`public class Slime : MonoBehaviour
{
    [SerializeField] EnemyData data; // ScriptableObject

    public void TakeDamage(int dmg)
    {
        data.hp -= dmg; //!
        if (data.hp <= 0)
            Destroy(gameObject);
    }
}`, fix:R`int _hp;
void Awake()
{
    _hp = data.hp;
}

// trong TakeDamage:
_hp -= dmg;`, e:'`data` là một file ScriptableObject, cả bầy slime cùng trỏ tới. Trừ máu ở đó là trừ của tất cả.\nMỗi con phải có biến máu riêng: chép `data.hp` vào `_hp` trong `Awake`, rồi chỉ trừ `_hp`. File dữ liệu chỉ để đọc.'},
{id:'thang-ngay', t:'lin', q:'Vừa vào màn đã hiện "Chiến thắng", các ô còn chưa kịp xuất hiện.', c:R`readonly List<Tile> _tiles = new List<Tile>();

void Start()
{
    StartCoroutine(SpawnTiles()); // sinh dần trong 1 giây
}

void Update()
{
    if (_won)
        return;
    if (_tiles.All(t => t.Matched)) //!
    {
        _won = true;
        ShowWin();
    }
}`, fix:R`if (_spawned && _tiles.All(t => t.Matched))`, e:'`All` hỏi "có ô nào chưa khớp không". Frame đầu tiên chưa có ô nào, nên không ô nào vi phạm, và nó trả lời `true`. Game tưởng là đã thắng.\nHãy thêm một cờ báo đã sinh xong ô, rồi mới bắt đầu kiểm tra thắng.'},
{id:'dan-sot', t:'gc', q:'Khi nhiều viên đạn cùng hết hạn, luôn có vài viên sót lại trên màn hình thêm một lúc.', c:R`void CleanUp()
{
    for (int i = 0; i < _bullets.Count; i++) //!
    {
        var b = _bullets[i];
        if (!b.Expired)
            continue;
        _pool.Release(b);
        _bullets.RemoveAt(i); //!
    }
}`, fix:R`for (int i = _bullets.Count - 1; i >= 0; i--)`, e:'Xoá viên ở vị trí `i` thì viên phía sau dồn vào đúng chỗ đó. Nhưng `i` lại tăng lên, nên viên vừa dồn vào bị bỏ qua.\nDuyệt từ cuối về đầu: những viên bị dồn đều đã được xét rồi, nên không sót viên nào.'},
{id:'nut-liet', t:'perf', q:'Đóng popup xong thì không bấm được nút nào bên dưới.', c:R`public void Hide()
{
    group.alpha = 0f;
    group.interactable = false;
    group.blocksRaycasts = true; //!
    OnHidden?.Invoke();
}`, fix:R`group.blocksRaycasts = false;`, e:'`alpha = 0` chỉ làm popup trong suốt. `blocksRaycasts` vẫn bật nên nó như tấm kính phủ kín màn hình, hứng hết mọi cú bấm.\nKhi ẩn popup phải đặt `blocksRaycasts = false`, và khi hiện thì bật lại.'},
{id:'nhay-tren-khong', t:'phys', q:'Nhân vật nhảy được liên tục khi đang ở trên không.', c:R`bool IsGrounded()
{
    int mask = LayerMask.GetMask("Ground");
    var origin = transform.position + Vector3.up * 0.1f;
    return Physics.Raycast(origin, Vector3.down, mask); //!
}`, fix:R`return Physics.Raycast(origin, Vector3.down, 0.2f, mask);`, e:'Tham số thứ ba của `Raycast` là **khoảng cách**, không phải mask. Mask là một số nguyên khá lớn, nên tia dài hàng chục mét trở lên và nhảy cao tới đâu cũng chạm đất.\nC# không báo lỗi vì `int` tự đổi được sang `float`. Hãy viết đủ cả khoảng cách lẫn mask.'},
{id:'tam-danh', t:'math', q:'Tầm đánh đặt là 9 nhưng quái phải lại gần khoảng 3 mới bị đánh.', c:R`[SerializeField] float range = 9f;

bool InRange(Transform target)
{
    var offset = target.position - transform.position;
    offset.y = 0f;
    return offset.sqrMagnitude < range; //!
}`, fix:R`return offset.sqrMagnitude < range * range;`, e:'`sqrMagnitude` là bình phương của khoảng cách, nhưng lại được so với tầm chưa bình phương. Quái cách 3 mét cho ra 9, vừa bằng tầm 9, nên phải lại gần dưới 3 mới bị đánh.\nBình phương cả hai bên: `range * range`.'},
{id:'luoi-lech', t:'algo', q:'Lưới 6 x 6 chạy đúng. Đổi thành rộng 8, cao 5 thì ô bị lấy nhầm.', c:R`readonly int _width, _height;
readonly Cell[] _cells;

Cell Get(int row, int col)
{
    if (row < 0 || row >= _height)
        return null;
    if (col < 0 || col >= _width)
        return null;
    int index = row * _height + col; //!
    return _cells[index];
}`, fix:R`int index = row * _width + col;`, e:'Muốn xuống một hàng thì phải đi qua hết một hàng ô, tức là `_width` ô. Code lại nhân với chiều cao.\nLưới 6 x 6 có hai số bằng nhau nên lỗi không lộ ra. Vì vậy hãy luôn thử với lưới không vuông.'},
{id:'vuot-bien', t:'dbg', q:'Bấm ô ở mép phải hoặc mép dưới thì IndexOutOfRangeException.', c:R`int CountMines(int x, int y)
{
    int count = 0;
    for (int dy = -1; dy <= 1; dy++)
    for (int dx = -1; dx <= 1; dx++)
    {
        int nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0)
            continue;
        if (nx > width || ny > height) //!
            continue; //!
        if (mines[nx, ny])
            count++;
    }
    return count;
}`, fix:R`if (nx >= width || ny >= height)
    continue;`, e:'Lưới rộng 10 thì cột cuối là 9, và cột 10 không tồn tại. Điều kiện `nx > width` để lọt đúng trường hợp `nx == width`, rồi dòng đọc `mines` báo lỗi.\nPhải dùng `>=`. Nơi báo lỗi và nơi sai cách nhau vài dòng, chuyện này rất hay gặp.'},
{id:'toc-do-la', t:'mob', q:'Trên một số máy dùng tiếng Việt, quái chạy nhanh gấp 10 lần.', c:R`float LoadSpeed(string line)
{
    // line có dạng "slime;2.5"
    var parts = line.Split(';');
    if (parts.Length < 2)
        return 1f;
    var text = parts[1].Trim();
    return float.Parse(text); //!
}`, fix:R`return float.Parse(text, CultureInfo.InvariantCulture);`, e:'Trong tiếng Việt, dấu chấm dùng để ngăn hàng nghìn, như 1.000. Vì vậy "2.5" bị đọc thành 25, gấp 10 lần.\nĐọc dữ liệu từ file thì luôn chỉ định kiểu viết cố định: `CultureInfo.InvariantCulture`.'},
{id:'mat-tien-do', t:'mob', q:'Vuốt tắt game thì mất tiến độ, nhưng chuyển sang app khác rồi quay lại thì lại lưu được.', c:R`void OnApplicationPause(bool paused)
{
    if (!paused) //!
    {
        _save.LastPlayed = DateTime.UtcNow.Ticks;
        SaveSystem.Write(_save);
    }
}`, fix:R`if (paused)`, e:'`paused` là true khi game bị đưa xuống nền, false khi quay lại. Dấu `!` làm ngược ý: game chỉ lưu lúc quay lại, còn lúc rời đi thì không.\nVuốt tắt app là rời đi mà không quay lại, nên tiến độ mất. Chỉ cần bỏ dấu `!`.'},
{id:'mat-qua', t:'sys', q:'Tắt game đúng lúc rương đang mở thì phần thưởng biến mất.', c:R`async Task Claim(Quest quest)
{
    if (quest.Claimed)
        return;
    quest.Claimed = true;
    save.Write();
    await PlayChestAnimation(); //!
    wallet.Add(quest.Coins); //!
    save.Write();
}`, fix:R`quest.Claimed = true;
wallet.Add(quest.Coins);
save.Write();
await PlayChestAnimation();`, e:'Code ghi "đã nhận" và lưu, rồi mới chạy animation, cuối cùng mới cộng tiền. Tắt game ở giữa thì save nói là đã nhận, nhưng tiền chưa có, và cũng không nhận lại được.\nĐánh dấu và cộng tiền phải nằm trong cùng một lần lưu. Animation để sau cùng.'},
{id:'khong-thoat', t:'pat', q:'Chuyển từ Chạy sang Đứng, hiệu ứng bụi khi chạy vẫn còn.', c:R`public void Change(IState next)
{
    if (next == _current)
        return;
    _current = next; //!
    _current?.Exit(); //!
    _current?.Enter();
}`, fix:R`_current?.Exit();
_current = next;
_current?.Enter();`, e:'`_current` bị đổi sang trạng thái mới trước, nên dòng `Exit()` sau đó gọi vào trạng thái **mới**. Trạng thái Chạy không bao giờ được dọn, và bụi vẫn còn.\nThứ tự đúng: thoát cái cũ, đổi biến, rồi vào cái mới.'},
{id:'ky-luc-cu', t:'rev', q:'Mở lại game, kỷ lục luôn là kỷ lục của lần trước đó.', c:R`void OnGameOver(int score)
{
    if (score > _best)
    {
        PlayerPrefs.SetInt("best", _best); //!
        PlayerPrefs.Save();
        _best = score;
    }
    bestText.text = _best.ToString();
}`, fix:R`_best = score;
PlayerPrefs.SetInt("best", _best);`, e:'Code lưu `_best` khi nó vẫn còn là kỷ lục cũ, sau đó mới cập nhật. Số trên màn hình lấy từ biến nên vẫn đúng, chỉ mở lại game mới thấy sai.\nVì vậy khi test tính năng lưu, phải tắt game rồi mở lại. Cách sửa là cập nhật trước, lưu sau.'},
{id:'qua-hang-thang', t:'rev', q:'Người chơi nghỉ đúng một tháng rồi quay lại, không nhận được quà hằng ngày.', c:R`bool CanClaim()
{
    int last = PlayerPrefs.GetInt("lastDay", -1);
    int today = DateTime.UtcNow.Day; //!
    return today != last;
}

void Claim()
{
    PlayerPrefs.SetInt("lastDay", DateTime.UtcNow.Day); //!
    GiveReward();
}`, fix:R`int today = (int)(DateTime.UtcNow - DateTime.UnixEpoch).TotalDays;`, e:'`Day` chỉ là ngày trong tháng, từ 1 tới 31. Người chơi nhận quà ngày 5 tháng này, quay lại ngày 5 tháng sau thì hai số bằng nhau, và game tưởng là cùng một ngày.\nCần một con số luôn tăng, như số ngày tính từ năm 1970. Nhớ sửa ở cả hai hàm, `CanClaim` và `Claim`.'}
];
