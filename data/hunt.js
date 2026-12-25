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
_slots[index] = slot;`, e:'`Slot` là struct nên `slot` là bản sao. Phải gán lại vào list.'},
{id:'nut-man-choi', t:'clo', q:'Bấm nút màn nào cũng vào cùng một màn cuối cùng.', c:R`void BuildButtons()
{
    for (int i = 0; i < levels.Count; i++)
    {
        var btn = Instantiate(prefab, parent);
        btn.SetLabel(i + 1);
        btn.OnClick += () => LoadLevel(i); //!
    }
}`, fix:R`int index = i;
btn.OnClick += () => LoadLevel(index);`, e:'Mọi lambda dùng chung biến `i`. Nhãn thì đúng vì `SetLabel` chạy ngay trong vòng lặp.'},
{id:'thanh-mau', t:'evt', q:'Mở shop càng nhiều lần thì mỗi lần mua, thanh tiền càng cập nhật nhiều lần.', c:R`void OnEnable()
{
    player.OnHit += Refresh;
    shop.OnBuy += Refresh;
}

void OnDisable()
{
    player.OnHit -= Refresh;
    shop.OnBuy += Refresh; //!
}`, fix:R`shop.OnBuy -= Refresh;`, e:'Copy từ `OnEnable` xuống mà quên đổi dấu. Lỗi kiểu này rất khó thấy khi đọc lướt.'},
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
Shoot(_target.transform.position);`, e:'`?.` không nhận ra object Unity đã bị destroy, nên vẫn đọc `transform` và lỗi.'},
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
}`, e:'`BuyAsync` ném exception thì dòng mở khoá không bao giờ chạy.'},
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
    StopCoroutine(_blink);`, e:'`Blink()` tạo một enumerator mới, không phải cái đang chạy. Biến `_blink` đã lưu sẵn mà quên dùng.'},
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
_hp -= dmg;`, e:'ScriptableObject là asset dùng chung cho cả bầy.'},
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
}`, fix:R`if (_spawned && _tiles.All(t => t.Matched))`, e:'`All` trên danh sách rỗng luôn là `true`. Cần biết chắc đã sinh xong ô.'},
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
}`, fix:R`for (int i = _bullets.Count - 1; i >= 0; i--)`, e:'Xoá xong thì phần tử sau dồn lên, còn `i` vẫn tăng nên bỏ qua nó. Duyệt ngược là hết.'},
{id:'nut-liet', t:'perf', q:'Đóng popup xong thì không bấm được nút nào bên dưới.', c:R`public void Hide()
{
    group.alpha = 0f;
    group.interactable = false;
    group.blocksRaycasts = true; //!
    OnHidden?.Invoke();
}`, fix:R`group.blocksRaycasts = false;`, e:'Popup trong suốt nhưng vẫn phủ kín màn hình và nuốt mọi lần bấm.'},
{id:'nhay-tren-khong', t:'phys', q:'Nhân vật nhảy được liên tục khi đang ở trên không.', c:R`bool IsGrounded()
{
    int mask = LayerMask.GetMask("Ground");
    var origin = transform.position + Vector3.up * 0.1f;
    return Physics.Raycast(origin, Vector3.down, mask); //!
}`, fix:R`return Physics.Raycast(origin, Vector3.down, 0.2f, mask);`, e:'Tham số thứ ba là khoảng cách. Mask của "Ground" là một số lớn, nên tia dài hàng chục mét và luôn chạm đất.'},
{id:'tam-danh', t:'math', q:'Tầm đánh đặt là 9 nhưng quái phải lại gần khoảng 3 mới bị đánh.', c:R`[SerializeField] float range = 9f;

bool InRange(Transform target)
{
    var offset = target.position - transform.position;
    offset.y = 0f;
    return offset.sqrMagnitude < range; //!
}`, fix:R`return offset.sqrMagnitude < range * range;`, e:'Khoảng cách đã bình phương thì tầm cũng phải bình phương. Căn của 9 là 3, đúng với triệu chứng.'},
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
}`, fix:R`int index = row * _width + col;`, e:'Mỗi hàng có `_width` ô. Lưới vuông che mất lỗi vì hai số bằng nhau, nên hãy luôn test với lưới không vuông.'},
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
    continue;`, e:'Chỉ số hợp lệ cao nhất là `width - 1`. Exception nằm ở dòng đọc `mines`, nhưng nguyên nhân là dòng kiểm tra ngay phía trên.'},
{id:'toc-do-la', t:'mob', q:'Trên một số máy dùng tiếng Việt, quái chạy nhanh gấp 10 lần.', c:R`float LoadSpeed(string line)
{
    // line có dạng "slime;2.5"
    var parts = line.Split(';');
    if (parts.Length < 2)
        return 1f;
    var text = parts[1].Trim();
    return float.Parse(text); //!
}`, fix:R`return float.Parse(text, CultureInfo.InvariantCulture);`, e:'Tiếng Việt dùng dấu chấm để ngăn hàng nghìn, nên "2.5" bị đọc thành 25.'},
{id:'mat-tien-do', t:'mob', q:'Vuốt tắt game thì mất tiến độ, nhưng chuyển sang app khác rồi quay lại thì lại lưu được.', c:R`void OnApplicationPause(bool paused)
{
    if (!paused) //!
    {
        _save.LastPlayed = DateTime.UtcNow.Ticks;
        SaveSystem.Write(_save);
    }
}`, fix:R`if (paused)`, e:'Điều kiện bị ngược: game chỉ lưu lúc quay lại, không lưu lúc rời đi.'},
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
await PlayChestAnimation();`, e:'Đã ghi là nhận rồi nhưng tiền chưa cộng. Hai thay đổi này phải nằm trong cùng một lần lưu.'},
{id:'khong-thoat', t:'pat', q:'Chuyển từ Chạy sang Đứng, hiệu ứng bụi khi chạy vẫn còn.', c:R`public void Change(IState next)
{
    if (next == _current)
        return;
    _current = next; //!
    _current?.Exit(); //!
    _current?.Enter();
}`, fix:R`_current?.Exit();
_current = next;
_current?.Enter();`, e:'Gán trước nên `Exit` chạy trên trạng thái mới, còn trạng thái cũ không bao giờ được dọn.'},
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
PlayerPrefs.SetInt("best", _best);`, e:'Lưu trước khi cập nhật. Trên màn hình vẫn đúng nên khi chơi thử một ván sẽ không thấy lỗi.'},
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
}`, fix:R`int today = (int)(DateTime.UtcNow - DateTime.UnixEpoch).TotalDays;`, e:'`Day` chỉ là số từ 1 tới 31, nên ngày 5 tháng này bằng ngày 5 tháng trước. Cần một số tăng mãi. Nhớ sửa ở cả hai hàm.'}
];
