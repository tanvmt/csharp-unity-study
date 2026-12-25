// Bài chấm. Đọc thoải mái, nhưng hãy sửa ở thư mục Bai: file này sẽ được chép lại từ De mỗi khi mở Unity.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Threading.Tasks;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using UnityEngine.TestTools.Constraints;
using Is = UnityEngine.TestTools.Constraints.Is;

namespace Cham
{
    public abstract class Base
    {
        readonly List<UnityEngine.Object> _made = new List<UnityEngine.Object>();

        protected T Track<T>(T made) where T : UnityEngine.Object
        {
            _made.Add(made);
            return made;
        }

        /// <summary>Tạo object đang tắt, gán dữ liệu, rồi mới bật lên.</summary>
        protected T Spawn<T>(Action<T> setup = null) where T : Component
        {
            var go = Track(new GameObject(typeof(T).Name));
            go.SetActive(false);
            var made = go.AddComponent<T>();
            setup?.Invoke(made);
            go.SetActive(true);
            return made;
        }

        [TearDown]
        public void Clean()
        {
            foreach (var made in _made)
                if (made != null)
                    UnityEngine.Object.DestroyImmediate(made);
            _made.Clear();
        }
    }

    [Category("Bai01")]
    public class Bai01
    {
        [Test, Description("Nhặt thêm món đã có thì số lượng cộng dồn")]
        public void Stack()
        {
            var bag = new global::Bai01.Inventory();
            bag.Add("bình máu", 2);
            bag.Add("bình máu", 3);
            Assert.AreEqual(5, bag.CountOf("bình máu"), "Nhặt 2 rồi nhặt 3 bình máu");
        }

        [Test, Description("Hoàn tác trả túi đồ về đúng lúc chụp")]
        public void Undo()
        {
            var bag = new global::Bai01.Inventory();
            bag.Add("kiếm", 1);
            var before = bag.Snapshot();
            bag.Add("khiên", 1);
            bag.Restore(before);
            Assert.AreEqual(1, bag.CountOf("kiếm"), "Số kiếm sau khi hoàn tác");
            Assert.AreEqual(0, bag.CountOf("khiên"), "Số khiên sau khi hoàn tác");
        }

        [Test, Description("Mỗi nút thêm đúng món của nó")]
        public void Buttons()
        {
            var bag = new global::Bai01.Inventory();
            var shelf = new global::Bai01.Shelf(bag, new List<string> { "kiếm", "khiên", "cung" });
            shelf.Buttons[1]();
            Assert.AreEqual(0, bag.CountOf("kiếm"), "Số kiếm sau khi bấm nút khiên");
            Assert.AreEqual(1, bag.CountOf("khiên"), "Số khiên sau khi bấm nút khiên");
            Assert.AreEqual(0, bag.CountOf("cung"), "Số cung sau khi bấm nút khiên");
        }
    }

    [Category("Bai02")]
    public class Bai02 : Base
    {
        [Test, Description("Event gửi đi lượng máu mới")]
        public void SendsNewValue()
        {
            var health = new global::Bai02.Health();
            int heard = -1;
            health.OnChanged += hp => heard = hp;
            health.TakeDamage(30);
            Assert.AreEqual(70, heard, "Máu nhận được qua event sau khi mất 30");
        }

        [Test, Description("Vừa bật lên đã hiện đúng máu hiện tại")]
        public void ShowsCurrentValue()
        {
            var health = new global::Bai02.Health();
            health.TakeDamage(40);
            var bar = Spawn<global::Bai02.HealthBar>(b => b.Target = health);
            Assert.AreEqual(60, bar.Shown, "Số trên thanh máu lúc vừa bật");
        }

        [Test, Description("Tắt bật nhiều lần vẫn chỉ cập nhật một lần mỗi cú đánh")]
        public void OneRefreshPerHit()
        {
            var health = new global::Bai02.Health();
            var bar = Spawn<global::Bai02.HealthBar>(b => b.Target = health);
            for (int i = 0; i < 3; i++)
            {
                bar.gameObject.SetActive(false);
                bar.gameObject.SetActive(true);
            }
            bar.RefreshCount = 0;
            health.TakeDamage(10);
            Assert.AreEqual(1, bar.RefreshCount, "Số lần cập nhật sau một cú đánh");
            bar.gameObject.SetActive(false);
            health.TakeDamage(10);
            Assert.AreEqual(1, bar.RefreshCount, "Đang tắt thì không được cập nhật nữa");
        }
    }

    [Category("Bai03")]
    public class Bai03 : Base
    {
        class FakeShop : global::Bai03.IShop
        {
            public readonly List<TaskCompletionSource<int>> Calls = new List<TaskCompletionSource<int>>();

            public Task<int> BuyAsync()
            {
                Calls.Add(new TaskCompletionSource<int>());
                return Calls[Calls.Count - 1].Task;
            }
        }

        FakeShop _shop;
        global::Bai03.BuyPopup _popup;

        [SetUp]
        public void Open()
        {
            _shop = new FakeShop();
            _popup = Spawn<global::Bai03.BuyPopup>(p => p.Shop = _shop);
        }

        [UnityTest, Description("Bấm hai lần liền chỉ mua một lần")]
        public IEnumerator DoubleClick()
        {
            _popup.OnClickBuy();
            _popup.OnClickBuy();
            Assert.AreEqual(1, _shop.Calls.Count, "Số lần gọi server");
            _shop.Calls[0].SetResult(100);
            yield return null;
            yield return null;
            Assert.AreEqual(100, _popup.Coins, "Số vàng nhận được");
            _popup.OnClickBuy();
            Assert.AreEqual(2, _shop.Calls.Count, "Mua xong thì phải mua tiếp được");
        }

        [UnityTest, Description("Mất mạng thì báo cho người chơi và mở lại nút")]
        public IEnumerator Offline()
        {
            _popup.OnClickBuy();
            _shop.Calls[0].SetException(new Exception("mất mạng"));
            yield return null;
            yield return null;
            Assert.IsFalse(_popup.Busy, "Busy vẫn là true nên nút bị khoá");
            Assert.IsNotEmpty(_popup.Message, "Message đang trống");
            Assert.AreEqual(0, _popup.Coins, "Mua hỏng thì không được cộng vàng");
        }

        [UnityTest, Description("Đóng popup lúc đang chờ thì không lỗi")]
        public IEnumerator ClosedWhileWaiting()
        {
            _popup.OnClickBuy();
            UnityEngine.Object.Destroy(_popup.gameObject);
            yield return null;
            _shop.Calls[0].SetResult(100);
            yield return null;
            yield return null;
            LogAssert.NoUnexpectedReceived();
        }
    }

    [Category("Bai04")]
    public class Bai04 : Base
    {
        [Test, Description("Đánh một con quái, con khác không mất máu")]
        public void SharedData()
        {
            var data = Track(ScriptableObject.CreateInstance<global::Bai04.EnemyData>());
            var a = Spawn<global::Bai04.Enemy>(e => e.Data = data);
            var b = Spawn<global::Bai04.Enemy>(e => e.Data = data);
            a.TakeDamage(10);
            Assert.AreEqual(20, a.Hp, "Máu của con bị đánh");
            Assert.AreEqual(30, b.Hp, "Máu của con không bị đánh");
            Assert.AreEqual(30, data.MaxHp, "Thông số gốc trong asset");
        }

        [Test, Description("Save bản cũ giữ được vàng và trang phục")]
        public void OldSave()
        {
            var store = new global::Bai04.SaveStore { File = "{\"coins\":500,\"skins\":[\"áo đỏ\"]}" };
            var data = store.Load();
            Assert.AreEqual(500, data.gold, "Vàng đọc từ save bản 1");
            Assert.AreEqual(2, data.version, "version sau khi chuyển");
            CollectionAssert.AreEqual(new[] { "áo đỏ" }, data.skins, "Trang phục đọc từ save bản 1");
            data.gold = 0;
            store.Save(data);
            Assert.AreEqual(0, store.Load().gold, "Tiêu hết vàng, lưu rồi mở lại thì không được có lại vàng cũ");
        }

        [Test, Description("Save bản mới lưu và đọc lại nguyên vẹn")]
        public void NewSave()
        {
            var store = new global::Bai04.SaveStore();
            var data = store.Load();
            data.gold = 7;
            store.Save(data);
            Assert.AreEqual(7, store.Load().gold, "Vàng sau khi lưu rồi đọc lại");
        }

        [Test, Description("Save hỏng thì vẫn vào game và còn giữ bản hỏng")]
        public void BrokenSave()
        {
            const string broken = "{\"gold\":12,\"ski";
            var store = new global::Bai04.SaveStore { File = broken };
            global::Bai04.SaveData data = null;
            Assert.DoesNotThrow(() => data = store.Load(), "Load không được ném lỗi ra ngoài");
            Assert.IsNotNull(data, "Load phải trả về một save mới");
            Assert.AreEqual(broken, store.Backup, "Nội dung hỏng phải được giữ trong Backup");
        }
    }

    [Category("Bai05")]
    public class Bai05
    {
        [Test, Description("Điểm không đổi thì bảng điểm không tạo rác")]
        public void Hud()
        {
            var hud = new global::Bai05.ScoreHud { Score = 5 };
            hud.Tick();
            Assert.AreEqual("Điểm: 5", hud.Text);
            hud.Tick();
            Assert.That(() => { hud.Tick(); }, Is.Not.AllocatingGCMemory(), "Tick vẫn cấp phát bộ nhớ");
            hud.Score = 6;
            hud.Tick();
            Assert.AreEqual("Điểm: 6", hud.Text, "Điểm đổi thì chữ phải đổi theo");
        }

        [Test, Description("Đếm quân đúng và không tạo rác")]
        public void Count()
        {
            var squad = new global::Bai05.Squad();
            for (int i = 0; i < 5; i++)
                squad.Units.Add(new global::Bai05.Unit { Alive = i != 2 });
            Assert.AreEqual(4, squad.AliveCount(), "Số quân còn sống");
            Assert.That(() => { squad.AliveCount(); }, Is.Not.AllocatingGCMemory(), "AliveCount vẫn cấp phát bộ nhớ");
        }

        [Test, Description("Đạn dùng lại không gọi hàm của lần bắn trước")]
        public void Pool()
        {
            var pool = new global::Bai05.BulletPool();
            var first = pool.Get();
            int hits = 0;
            first.OnHit += () => hits++;
            first.Hit();
            pool.Release(first);
            var second = pool.Get();
            Assert.AreSame(first, second, "Pool phải đưa lại viên đạn cũ");
            second.Hit();
            Assert.AreEqual(1, hits, "Số lần hàm của lần bắn đầu được gọi");
        }
    }

    [Category("Bai06")]
    public class Bai06 : Base
    {
        Collider Wall(float z)
        {
            var wall = Track(GameObject.CreatePrimitive(PrimitiveType.Cube));
            wall.transform.position = new Vector3(0, 0, z);
            wall.transform.localScale = new Vector3(5, 5, 0.2f);
            Physics.SyncTransforms();
            return wall.GetComponent<Collider>();
        }

        [Test, Description("Đạn nhanh không xuyên tường mỏng")]
        public void ThinWall()
        {
            var wall = Wall(5);
            var bullet = Spawn<global::Bai06.Bullet>();
            for (int i = 0; i < 5; i++)
                bullet.Step(0.02f);
            Assert.AreEqual(wall, bullet.Hit, "Collider mà đạn trúng");
            Assert.LessOrEqual(bullet.transform.position.z, 5.1f, "Đạn phải dừng ở tường");
        }

        [Test, Description("Chưa tới tường thì chưa tính là trúng")]
        public void NotTooEarly()
        {
            Wall(5);
            var bullet = Spawn<global::Bai06.Bullet>();
            bullet.Step(0.02f);
            Assert.IsNull(bullet.Hit, "Mới đi 2 mét, tường ở mét thứ 5");
            Assert.AreEqual(2f, bullet.transform.position.z, 0.01f, "Quãng đường sau một bước");
        }

        [Test, Description("Phân biệt đúng trước mặt và sau lưng")]
        public void Front()
        {
            var me = Spawn<BoxCollider>().transform;
            me.position = new Vector3(0, 0, 10);
            Assert.IsFalse(global::Bai06.Steering.IsInFront(me, new Vector3(0, 0, 5)), "Mình ở mét 10 nhìn tới, mục tiêu ở mét 5");
            Assert.IsTrue(global::Bai06.Steering.IsInFront(me, new Vector3(0, 0, 15)), "Mình ở mét 10 nhìn tới, mục tiêu ở mét 15");
        }

        [Test, Description("Đi chéo bằng đi thẳng, gạt nhẹ thì đi chậm")]
        public void Diagonal()
        {
            float Distance(float x, float y) => global::Bai06.Steering.Move(Vector3.zero, new Vector2(x, y), 5f, 1f).magnitude;
            Assert.AreEqual(5f, Distance(1, 0), 0.01f, "Đi thẳng một giây");
            Assert.AreEqual(5f, Distance(1, 1), 0.01f, "Đi chéo một giây");
            Assert.AreEqual(2.5f, Distance(0.5f, 0), 0.01f, "Gạt nửa cần trong một giây");
        }
    }

    [Category("Bai07")]
    public class Bai07
    {
        static string Show(global::Bai07.ColorGrid grid)
        {
            var text = "";
            for (int y = 0; y < grid.Height; y++)
            {
                for (int x = 0; x < grid.Width; x++)
                    text += grid.Get(x, y);
                text += y < grid.Height - 1 ? " " : "";
            }
            return text;
        }

        [Test, Description("Đọc đúng ô trên lưới không vuông")]
        public void Read()
        {
            Assert.AreEqual("1234 5678", Show(new global::Bai07.ColorGrid("1234", "5678")), "Đọc lại lưới 4 x 2");
        }

        [Test, Description("Tô đúng vùng liền nhau, kể cả sát mép")]
        public void Region()
        {
            var grid = new global::Bai07.ColorGrid("112", "122", "211");
            grid.Fill(2, 2, 5);
            Assert.AreEqual("112 122 255", Show(grid), "Lưới sau khi tô góc dưới bên phải");
        }

        [Test, Description("Đếm đúng số ô đã tô")]
        public void Count()
        {
            Assert.AreEqual(9, new global::Bai07.ColorGrid("111", "111", "111").Fill(1, 1, 5), "Lưới 3 x 3 cùng màu");
        }

        [Test, Description("Tô bằng màu đang có thì không làm gì")]
        public void SameColor()
        {
            var grid = new global::Bai07.ColorGrid("11", "11");
            Assert.AreEqual(0, grid.Fill(0, 0, 1), "Số ô đã đổi màu");
            Assert.AreEqual("11 11", Show(grid));
        }
    }

    [Category("Bai08")]
    public class Bai08 : Base
    {
        [Test, Description("Vùng an toàn đúng trên cả màn dọc và màn ngang")]
        public void Anchors()
        {
            var tall = global::Bai08.SafeArea.ToAnchors(new Rect(0, 100, 1000, 1800), 1000, 2000);
            Assert.AreEqual(0.05f, tall.min.y, 0.001f, "Màn dọc 1000 x 2000: mép dưới");
            Assert.AreEqual(0.95f, tall.max.y, 0.001f, "Màn dọc 1000 x 2000: mép trên");
            var wide = global::Bai08.SafeArea.ToAnchors(new Rect(100, 0, 1800, 1000), 2000, 1000);
            Assert.AreEqual(0.05f, wide.min.x, 0.001f, "Màn ngang 2000 x 1000: mép trái");
            Assert.AreEqual(1f, wide.max.y, 0.001f, "Màn ngang 2000 x 1000: mép trên");
        }

        [Test, Description("Đọc config giống nhau trên mọi ngôn ngữ của máy")]
        public void Culture()
        {
            var old = CultureInfo.CurrentCulture;
            try
            {
                foreach (var name in new[] { "en-US", "vi-VN", "de-DE" })
                {
                    CultureInfo.CurrentCulture = new CultureInfo(name);
                    Assert.AreEqual(2.5f, global::Bai08.EnemyConfig.ReadSpeed("slime;2.5"), 0.001f, "Máy dùng ngôn ngữ " + name);
                }
            }
            finally
            {
                CultureInfo.CurrentCulture = old;
            }
        }

        [Test, Description("Lưu khi app bị đưa xuống nền")]
        public void Pause()
        {
            var save = Spawn<global::Bai08.AutoSave>();
            save.SaveCount = 0;
            save.SendMessage("OnApplicationPause", true, SendMessageOptions.DontRequireReceiver);
            Assert.AreEqual(1, save.SaveCount, "Số lần lưu khi app xuống nền");
            save.SendMessage("OnApplicationPause", false, SendMessageOptions.DontRequireReceiver);
            Assert.AreEqual(1, save.SaveCount, "Quay lại app thì không cần lưu thêm");
        }
    }

    [Category("Bai09")]
    public class Bai09
    {
        [Test, Description("Gỡ hết buff thì chỉ số về đúng như cũ")]
        public void BuffOff()
        {
            var stat = new global::Bai09.Stat(101);
            stat.AddBuff(1.1f);
            stat.AddBuff(1.5f);
            stat.RemoveBuff(1.1f);
            stat.RemoveBuff(1.5f);
            Assert.AreEqual(101, stat.Value, "Chỉ số sau khi gỡ hết buff");
        }

        [Test, Description("Lên cấp lúc đang có buff thì được tính ngay")]
        public void LevelUp()
        {
            var stat = new global::Bai09.Stat(100);
            stat.AddBuff(2f);
            Assert.AreEqual(200, stat.Value, "Gốc 100, buff gấp đôi");
            stat.Base = 150;
            Assert.AreEqual(300, stat.Value, "Gốc lên 150, buff gấp đôi");
        }

        global::Bai09.Wallet _wallet;
        global::Bai09.Quest _quest;
        global::Bai09.QuestBook _book;
        TaskCompletionSource<bool> _chest;
        int _savedCoins;
        bool _savedClaimed;

        [SetUp]
        public void Open()
        {
            _wallet = new global::Bai09.Wallet();
            _quest = new global::Bai09.Quest { Progress = 5, Target = 5, Reward = 50 };
            _chest = new TaskCompletionSource<bool>();
            _savedCoins = 0;
            _savedClaimed = false;
            _book = new global::Bai09.QuestBook(_wallet, () =>
            {
                _savedCoins = _wallet.Coins;
                _savedClaimed = _quest.Claimed;
            });
        }

        [Test, Description("Tắt game lúc rương đang mở vẫn còn thưởng")]
        public void SaveBeforeChest()
        {
            _ = _book.Claim(_quest, () => _chest.Task);
            Assert.AreEqual(50, _savedCoins, "Vàng trong file save lúc rương đang mở");
            Assert.IsTrue(_savedClaimed, "File save phải ghi là đã nhận, nếu không mở lại game sẽ nhận được lần nữa");
        }

        [UnityTest, Description("Bấm hai lần chỉ nhận một lần")]
        public IEnumerator DoubleClick()
        {
            _ = _book.Claim(_quest, () => _chest.Task);
            _ = _book.Claim(_quest, () => _chest.Task);
            _chest.SetResult(true);
            yield return null;
            yield return null;
            Assert.AreEqual(50, _wallet.Coins, "Vàng sau khi bấm hai lần");
        }

        [UnityTest, Description("Chưa làm xong thì chưa được nhận")]
        public IEnumerator NotDone()
        {
            _quest.Progress = 2;
            _ = _book.Claim(_quest, () => _chest.Task);
            _chest.SetResult(true);
            yield return null;
            yield return null;
            Assert.AreEqual(0, _wallet.Coins, "Vàng khi mới làm được 2 trên 5");
            Assert.IsFalse(_quest.Claimed, "Chưa nhận thì không được đánh dấu đã nhận");
        }
    }

    [Category("Bai10")]
    public class Bai10
    {
        static DateTime At(int day, int hour) => new DateTime(2026, 3, day, hour, 0, 0);

        [Test, Description("Sang ngày mới là nhận được, trong ngày thì không")]
        public void NewDay()
        {
            var daily = new global::Bai10.DailyReward();
            Assert.Greater(daily.Claim(At(1, 20)), 0, "Lần nhận đầu tiên, 20 giờ ngày 1");
            Assert.AreEqual(0, daily.Claim(At(1, 23)), "Nhận lần nữa lúc 23 giờ cùng ngày");
            Assert.Greater(daily.Claim(At(2, 8)), 0, "8 giờ sáng ngày 2");
        }

        [Test, Description("Bỏ lỡ một ngày thì chuỗi về lại 1")]
        public void Missed()
        {
            var daily = new global::Bai10.DailyReward();
            daily.Claim(At(1, 9));
            daily.Claim(At(2, 10));
            Assert.AreEqual(2, daily.Streak, "Chuỗi sau hai ngày liền");
            daily.Claim(At(5, 11));
            Assert.AreEqual(1, daily.Streak, "Chuỗi sau khi nghỉ ngày 3 và 4");
        }

        [Test, Description("Quà đúng thứ tự trong bảng, hết thì quay lại đầu")]
        public void Order()
        {
            var daily = new global::Bai10.DailyReward();
            var got = new List<int>();
            for (int day = 1; day <= 5; day++)
                got.Add(daily.Claim(At(day, 9 + day)));
            Assert.AreEqual("10, 20, 30, 50, 10", string.Join(", ", got), "Quà của 5 ngày liền");
        }

        [Test, Description("Đồng hồ luôn đủ hai chữ số")]
        public void Clock()
        {
            Assert.AreEqual("09:05:03", global::Bai10.DailyReward.Countdown(new TimeSpan(9, 5, 3)));
            Assert.AreEqual("23:59:00", global::Bai10.DailyReward.Countdown(new TimeSpan(23, 59, 0)));
        }
    }
}
