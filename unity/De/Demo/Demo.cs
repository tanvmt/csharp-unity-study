// Phần chơi thử: mỗi bài một màn nhỏ để nhìn thấy lỗi bằng mắt. File này được chép lại từ De mỗi khi mở Unity.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.Profiling;

namespace PhongTap.Demo
{
    public abstract class Demo : MonoBehaviour
    {
        protected abstract string Title { get; }
        protected abstract void Draw();
        protected virtual Rect Area => new Rect(20, 20, 560, 440);

        void Start()
        {
            Camera.main.clearFlags = CameraClearFlags.SolidColor;
            Camera.main.backgroundColor = new Color(0.13f, 0.16f, 0.24f);
        }

        void OnGUI()
        {
            float scale = Mathf.Min(Screen.width / 600f, Screen.height / 480f);
            GUI.matrix = Matrix4x4.Scale(new Vector3(scale, scale, 1));
            GUI.skin.label.fontSize = GUI.skin.button.fontSize = 18;
            GUI.skin.label.wordWrap = true;
            GUILayout.BeginArea(Area);
            GUILayout.Label("<b>" + Title + "</b>", new GUIStyle(GUI.skin.label) { richText = true, fontSize = 22 });
            Draw();
            GUILayout.EndArea();
        }

        protected static bool Button(string text) => GUILayout.Button(text, GUILayout.Height(38));
    }

    public class DemoBai01 : Demo
    {
        static readonly List<string> Items = new List<string> { "kiếm", "khiên", "bình máu" };
        readonly global::Bai01.Inventory _bag = new global::Bai01.Inventory();
        global::Bai01.Shelf _shelf;
        List<global::Bai01.Slot> _saved;

        protected override string Title => "Nhặt đồ, bấm kệ hàng, rồi hoàn tác";

        void Awake() => _shelf = new global::Bai01.Shelf(_bag, Items);

        protected override void Draw()
        {
            foreach (var item in Items)
                GUILayout.Label(item + ": " + _bag.CountOf(item));
            GUILayout.BeginHorizontal();
            for (int i = 0; i < Items.Count; i++)
                if (Button("Kệ: " + Items[i]))
                    _shelf.Buttons[i]();
            GUILayout.EndHorizontal();
            if (Button("Nhặt 1 bình máu dưới đất"))
                _bag.Add("bình máu", 1);
            if (Button("Chụp lại túi đồ"))
                _saved = _bag.Snapshot();
            GUI.enabled = _saved != null;
            if (Button("Hoàn tác về lúc chụp"))
                _bag.Restore(_saved);
            GUI.enabled = true;
            GUILayout.Label("Bấm nút kệ hàng thì để ý cửa sổ Console.");
        }
    }

    public class DemoBai02 : Demo
    {
        readonly global::Bai02.Health _health = new global::Bai02.Health();
        global::Bai02.HealthBar _bar;

        protected override string Title => "Đánh nhân vật, rồi mở và đóng menu vài lần";

        void Awake()
        {
            var go = new GameObject("Thanh máu");
            go.SetActive(false);
            _bar = go.AddComponent<global::Bai02.HealthBar>();
            _bar.Target = _health;
            go.SetActive(true);
        }

        protected override void Draw()
        {
            GUILayout.Label("Máu thật: " + _health.Hp);
            GUILayout.Label("Thanh máu đang hiện: " + _bar.Shown);
            GUILayout.Label("Số lần cập nhật ở cú đánh vừa rồi: " + _bar.RefreshCount);
            if (Button("Đánh 10 máu"))
            {
                _bar.RefreshCount = 0;
                _health.TakeDamage(10);
            }
            if (Button("Mở rồi đóng menu (thanh máu tắt rồi bật)"))
            {
                _bar.gameObject.SetActive(false);
                _bar.gameObject.SetActive(true);
            }
        }
    }

    public class DemoBai03 : Demo, global::Bai03.IShop
    {
        global::Bai03.BuyPopup _popup;
        bool _online = true;
        int _calls;

        protected override string Title => "Mua vàng, server trả lời sau 1.5 giây";

        void Awake() => Open();

        void Open()
        {
            _popup = new GameObject("Popup").AddComponent<global::Bai03.BuyPopup>();
            _popup.Shop = this;
        }

        public async Task<int> BuyAsync()
        {
            _calls++;
            bool online = _online;
            await Task.Delay(1500);
            return online ? 100 : throw new Exception("Mất mạng");
        }

        protected override void Draw()
        {
            _online = GUILayout.Toggle(_online, " Có mạng");
            GUILayout.Label("Số lần server bị gọi: " + _calls);
            if (_popup == null)
            {
                if (Button("Mở popup"))
                    Open();
                return;
            }
            GUILayout.Label("Vàng: " + _popup.Coins + "   Đang chờ: " + (_popup.Busy ? "có" : "không"));
            GUILayout.Label("Thông báo: " + _popup.Message);
            if (Button("Mua 100 vàng (thử bấm thật nhanh)"))
                _popup.OnClickBuy();
            if (Button("Đóng popup"))
                Destroy(_popup.gameObject);
        }
    }

    public class DemoBai04 : Demo
    {
        readonly List<global::Bai04.Enemy> _enemies = new List<global::Bai04.Enemy>();
        readonly global::Bai04.SaveStore _store = new global::Bai04.SaveStore();
        string _result = "";

        protected override string Title => "Đánh quái và mở các loại file save";

        void Awake()
        {
            var data = ScriptableObject.CreateInstance<global::Bai04.EnemyData>();
            for (int i = 0; i < 3; i++)
            {
                var go = new GameObject("Slime " + (i + 1));
                go.SetActive(false);
                var enemy = go.AddComponent<global::Bai04.Enemy>();
                enemy.Data = data;
                go.SetActive(true);
                _enemies.Add(enemy);
            }
        }

        protected override void Draw()
        {
            GUILayout.BeginHorizontal();
            foreach (var enemy in _enemies)
                if (Button(enemy.name + ": " + enemy.Hp + " máu"))
                    enemy.TakeDamage(5);
            GUILayout.EndHorizontal();
            if (Button("Mở save bản cũ, có 500 vàng"))
                Open("{\"coins\":500,\"skins\":[\"áo đỏ\"]}");
            if (Button("Mở save bị hỏng"))
                Open("{\"gold\":12,\"ski");
            GUILayout.Label(_result);
        }

        void Open(string file)
        {
            _result = "Game không mở được, xem Console.";
            _store.File = file;
            var data = _store.Load();
            _result = "Vào game được. Vàng: " + data.gold + ", bản sao file hỏng: " + (_store.Backup == "" ? "không có" : _store.Backup);
        }
    }

    public class DemoBai05 : Demo
    {
        readonly global::Bai05.ScoreHud _hud = new global::Bai05.ScoreHud();
        readonly global::Bai05.Squad _squad = new global::Bai05.Squad();
        readonly global::Bai05.BulletPool _pool = new global::Bai05.BulletPool();
        Recorder _recorder;
        Action _tick, _count;
        int _hudAllocs, _squadAllocs, _shot;
        string _hits = "";

        protected override string Title => "Mỗi khung hình tạo ra bao nhiêu rác?";

        void Awake()
        {
            for (int i = 0; i < 20; i++)
                _squad.Units.Add(new global::Bai05.Unit());
            _recorder = Recorder.Get("GC.Alloc");
            _recorder.enabled = false;
            _tick = _hud.Tick;
            _count = () => _squad.AliveCount();
        }

        void Update()
        {
            _hudAllocs = Measure(_tick);
            _squadAllocs = Measure(_count);
        }

        int Measure(Action action)
        {
            _recorder.FilterToCurrentThread();
            _recorder.enabled = true;
            action();
            _recorder.enabled = false;
            _recorder.CollectFromAllThreads();
            return _recorder.sampleBlockCount;
        }

        protected override void Draw()
        {
            GUILayout.Label(_hud.Text);
            GUILayout.Label("Bảng điểm: " + _hudAllocs + " lần cấp phát mỗi khung hình");
            GUILayout.Label("Đếm quân: " + _squadAllocs + " lần cấp phát mỗi khung hình");
            if (Button("Cộng điểm"))
                _hud.Score++;
            if (Button("Bắn một viên đạn lấy từ pool"))
            {
                int shot = ++_shot;
                _hits = "";
                var bullet = _pool.Get();
                bullet.OnHit += () => _hits += "phát " + shot + " trúng; ";
                bullet.Hit();
                _pool.Release(bullet);
            }
            GUILayout.Label("Vừa nghe được: " + _hits);
        }
    }

    public class DemoBai06 : Demo
    {
        global::Bai06.Bullet _bullet;
        Transform _hero;
        bool _flying;

        protected override string Title => "Bắn vào tường mỏng, đi bằng phím mũi tên";
        protected override Rect Area => new Rect(20, 10, 560, 200);

        void Awake()
        {
            var wall = GameObject.CreatePrimitive(PrimitiveType.Cube);
            wall.name = "Tường";
            wall.transform.position = new Vector3(3, 0, 0);
            wall.transform.localScale = new Vector3(0.2f, 3, 3);

            var ball = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            ball.name = "Đạn";
            DestroyImmediate(ball.GetComponent<Collider>());
            ball.transform.localScale = Vector3.one * 0.4f;
            ball.transform.rotation = Quaternion.Euler(0, 90, 0);
            _bullet = ball.AddComponent<global::Bai06.Bullet>();
            Reload();

            _hero = GameObject.CreatePrimitive(PrimitiveType.Capsule).transform;
            _hero.name = "Nhân vật";
            DestroyImmediate(_hero.GetComponent<Collider>());
            _hero.localScale = Vector3.one * 0.5f;
            _hero.position = new Vector3(-2, -2.5f, 0);
        }

        void Reload()
        {
            _flying = false;
            _bullet.Hit = null;
            _bullet.transform.position = new Vector3(-6, 0, 0);
        }

        void FixedUpdate()
        {
            if (_flying && _bullet.transform.position.x < 8)
                _bullet.Step(Time.fixedDeltaTime);
        }

        int _x, _y;
        float _speed;

        void Update()
        {
            var next = global::Bai06.Steering.Move(_hero.position, new Vector2(_x, _y), 3f, Time.deltaTime);
            _speed = (next - _hero.position).magnitude / Mathf.Max(Time.deltaTime, 0.0001f);
            next.x = Mathf.Clamp(next.x, -6, 6);
            next.z = Mathf.Clamp(next.z, -4, 6);
            _hero.position = next;
        }

        protected override void Draw()
        {
            // Đọc phím qua IMGUI để chạy được với cả Input Manager cũ lẫn Input System mới.
            var e = Event.current;
            if (e.type == EventType.KeyDown || e.type == EventType.KeyUp)
            {
                int on = e.type == EventType.KeyDown ? 1 : 0;
                if (e.keyCode == KeyCode.RightArrow) _x = on;
                if (e.keyCode == KeyCode.LeftArrow) _x = -on;
                if (e.keyCode == KeyCode.UpArrow) _y = on;
                if (e.keyCode == KeyCode.DownArrow) _y = -on;
            }
            GUILayout.BeginHorizontal();
            if (Button("Bắn"))
            {
                Reload();
                _flying = true;
            }
            if (Button("Nạp lại"))
                Reload();
            GUILayout.EndHorizontal();
            GUILayout.Label("Đạn trúng: " + (_bullet.Hit != null ? _bullet.Hit.name : "chưa trúng gì"));
            GUILayout.Label($"Tốc độ đi: {_speed:0.0} m/s. Bức tường đang ở phía "
                + (global::Bai06.Steering.IsInFront(_bullet.transform, new Vector3(3, 0, 0)) ? "trước" : "sau") + " viên đạn");
        }
    }

    public class DemoBai07 : Demo
    {
        static readonly Color[] Colors = { Color.gray, new Color(1, .4f, .4f), new Color(.4f, .7f, 1), new Color(1, .9f, .3f), new Color(.5f, 1, .5f) };
        global::Bai07.ColorGrid _grid;
        int _color = 3;
        GUIStyle _cell;
        string _result = "";

        protected override string Title => "Chọn màu rồi bấm vào một ô";

        void Awake() => Restart();
        void Restart() => _grid = new global::Bai07.ColorGrid("111222", "112212", "122111", "222111");

        /// <summary>Ô màu phẳng để dễ phân biệt màu.</summary>
        bool Cell(string text)
        {
            if (_cell == null)
            {
                _cell = new GUIStyle(GUI.skin.button);
                foreach (var state in new[] { _cell.normal, _cell.hover, _cell.active })
                {
                    state.background = Texture2D.whiteTexture;
                    state.textColor = Color.black;
                }
            }
            return GUILayout.Button(text, _cell, GUILayout.Height(38));
        }

        protected override void Draw()
        {
            GUILayout.BeginHorizontal();
            for (int c = 1; c < Colors.Length; c++)
            {
                GUI.backgroundColor = Colors[c];
                if (Cell(c == _color ? "đang chọn" : " "))
                    _color = c;
            }
            GUILayout.EndHorizontal();
            GUILayout.Space(10);
            for (int y = 0; y < _grid.Height; y++)
            {
                GUILayout.BeginHorizontal();
                for (int x = 0; x < _grid.Width; x++)
                {
                    int cell = _grid.Get(x, y);
                    GUI.backgroundColor = Colors[Mathf.Clamp(cell, 0, Colors.Length - 1)];
                    if (Cell(cell.ToString()))
                    {
                        _result = "Có lỗi, xem Console.";
                        _result = "Đã tô " + _grid.Fill(x, y, _color) + " ô";
                    }
                }
                GUILayout.EndHorizontal();
            }
            GUI.backgroundColor = Color.white;
            GUILayout.Label(_result);
            GUILayout.Label("Đề là: 111222 / 112212 / 122111 / 222111");
            if (Button("Làm lại lưới"))
                Restart();
        }
    }

    public class DemoBai08 : Demo
    {
        global::Bai08.AutoSave _save;
        string _speed = "";

        protected override string Title => "Giả lập điện thoại 1000 x 2000";

        void Awake() => _save = new GameObject("Tự lưu").AddComponent<global::Bai08.AutoSave>();

        protected override void Draw()
        {
            var (min, max) = global::Bai08.SafeArea.ToAnchors(new Rect(0, 100, 1000, 1800), 1000, 2000);
            GUILayout.Label($"Khung giao diện: từ {min.y:P0} tới {max.y:P0} chiều cao màn hình (đúng là 5% tới 95%)");
            GUILayout.BeginHorizontal();
            foreach (var name in new[] { "en-US", "vi-VN" })
                if (Button("Đọc \"slime;2.5\" trên máy " + name))
                {
                    var old = CultureInfo.CurrentCulture;
                    CultureInfo.CurrentCulture = new CultureInfo(name);
                    float speed = global::Bai08.EnemyConfig.ReadSpeed("slime;2.5");
                    CultureInfo.CurrentCulture = old;
                    _speed = name + " đọc ra tốc độ " + speed.ToString(CultureInfo.InvariantCulture);
                }
            GUILayout.EndHorizontal();
            GUILayout.Label(_speed);
            if (Button("Vuốt app xuống nền"))
                _save.SendMessage("OnApplicationPause", true, SendMessageOptions.DontRequireReceiver);
            GUILayout.Label("Số lần đã lưu: " + _save.SaveCount);
        }
    }

    public class DemoBai09 : Demo
    {
        readonly global::Bai09.Wallet _wallet = new global::Bai09.Wallet();
        global::Bai09.Stat _stat = new global::Bai09.Stat(101);
        global::Bai09.Quest _quest;
        global::Bai09.QuestBook _book;
        string _file = "chưa lưu lần nào";
        bool _buffed;

        protected override string Title => "Buff và nhận thưởng, rương mở mất 2 giây";

        void Awake()
        {
            _book = new global::Bai09.QuestBook(_wallet, () => _file = _wallet.Coins + " vàng, đã nhận: " + (_quest.Claimed ? "rồi" : "chưa"));
            NewQuest(5);
        }

        void NewQuest(int progress) => _quest = new global::Bai09.Quest { Progress = progress, Target = 5, Reward = 50 };

        protected override void Draw()
        {
            GUILayout.Label("Tấn công: " + _stat.Value + " (gốc " + _stat.Base + ")");
            GUILayout.BeginHorizontal();
            if (Button(_buffed ? "Gỡ buff 10%" : "Thêm buff 10%"))
            {
                if (_buffed)
                    _stat.RemoveBuff(1.1f);
                else
                    _stat.AddBuff(1.1f);
                _buffed = !_buffed;
            }
            if (Button("Lên cấp, gốc cộng 10"))
                _stat.Base += 10;
            GUILayout.EndHorizontal();
            GUILayout.Space(10);
            GUILayout.Label($"Nhiệm vụ: {_quest.Progress}/{_quest.Target}. Vàng: {_wallet.Coins}");
            GUILayout.Label("Trong file save: " + _file);
            if (Button("Nhận thưởng (thử bấm hai lần)"))
                _ = _book.Claim(_quest, () => Task.Delay(2000));
            GUILayout.BeginHorizontal();
            if (Button("Nhiệm vụ mới, đã xong"))
                NewQuest(5);
            if (Button("Nhiệm vụ mới, làm dở"))
                NewQuest(2);
            GUILayout.EndHorizontal();
        }
    }

    public class DemoBai10 : Demo
    {
        readonly global::Bai10.DailyReward _daily = new global::Bai10.DailyReward();
        DateTime _now = new DateTime(2026, 3, 1, 20, 0, 0);
        string _result = "";

        protected override string Title => "Tua thời gian và nhận quà";

        protected override void Draw()
        {
            GUILayout.Label("Bây giờ là " + _now.ToString("HH:mm dd/MM/yyyy", CultureInfo.InvariantCulture));
            GUILayout.Label("Chuỗi ngày: " + _daily.Streak + "   Bảng quà: " + string.Join(", ", global::Bai10.DailyReward.Coins));
            GUILayout.Label("Ngày mới sau " + global::Bai10.DailyReward.Countdown(_now.Date.AddDays(1) - _now));
            if (Button("Nhận quà"))
            {
                int coins = _daily.Claim(_now);
                _result = coins > 0 ? "Nhận " + coins + " vàng" : "Chưa nhận được";
            }
            GUILayout.Label(_result);
            GUILayout.BeginHorizontal();
            if (Button("+ 1 giờ 7 phút"))
                _now = _now.AddMinutes(67);
            if (Button("+ 12 giờ"))
                _now = _now.AddHours(12);
            if (Button("+ 3 ngày"))
                _now = _now.AddDays(3);
            GUILayout.EndHorizontal();
        }
    }
}
