TOPIC({id:'async', n:'Coroutine và async', th:[
 'Coroutine vẫn chạy khi `enabled = false`, nhưng dừng hẳn khi `SetActive(false)` hoặc `Destroy`. Bật lại object thì nó **không** chạy tiếp.',
 '`async/await` thường không gắn với vòng đời object: object bị destroy rồi code vẫn chạy tiếp. Truyền `destroyCancellationToken` (Unity 2022.2+) để huỷ.',
 '`WaitForSeconds` phụ thuộc `Time.timeScale`. Khi pause bằng `timeScale = 0`, dùng `WaitForSecondsRealtime`.',
 'Tránh `async void` trừ khi là hàm xử lý sự kiện: nơi gọi không `await` được và không bắt được exception.',
 '`yield return StartCoroutine(B())` chờ B xong rồi mới chạy tiếp. Gọi `StartCoroutine(B())` không có `yield` thì hai bên chạy song song.',
 'Sau mỗi `await`, thế giới có thể đã đổi: object bị destroy, popup đã đóng, dữ liệu đã khác. Kiểm tra lại trước khi dùng.',
 '`Task.WhenAll` chờ nhiều việc cùng lúc, nhanh hơn chờ lần lượt khi các việc không phụ thuộc nhau.'],
ex:[
{n:'Nút mua bị bấm hai lần', bad:R`async void OnClickBuy()
{
    await shop.BuyAsync();
    ShowReward();
}`, good:R`async void OnClickBuy()
{
    if (_busy)
        return;
    _busy = true;
    try
    {
        await shop.BuyAsync();
        if (this != null)
            ShowReward();
    }
    catch (Exception e)
    {
        Debug.LogException(e);
    }
    finally
    {
        _busy = false;
    }
}`, e:'Khoá trước `await`, mở trong `finally` để lỗi mạng không làm nút kẹt vĩnh viễn. `this != null` kiểm tra popup còn tồn tại không.'}
],
qs:[
{id:'a1',q:'Coroutine đang chạy thì enabled = false. Chuyện gì xảy ra?',a:['Coroutine vẫn chạy tiếp','Dừng hẳn','Tạm dừng, bật lại thì chạy tiếp','Chạy lại từ đầu'],e:'`enabled = false` chỉ ngừng `Update` và các hàm tương tự của script đó.'},
{id:'a2',q:'Coroutine đang chạy thì SetActive(false), sau đó SetActive(true). Chuyện gì xảy ra?',a:['Dừng hẳn, phải gọi StartCoroutine lại','Tạm dừng, bật lại thì chạy tiếp từ chỗ cũ','Vẫn chạy ngầm suốt lúc object bị tắt đi','Tự chạy lại từ đầu khi object được bật'],e:'Lỗi hay gặp: popup bị tắt giữa animation, bật lại thì kẹt ở trạng thái dở dang. Nên reset trạng thái trong `OnEnable`.'},
{id:'a3',q:'Người chơi đóng popup (Destroy) trong lúc chờ. Chuyện gì xảy ra?',c:R`async Task ShowReward()
{
    await Task.Delay(2000);
    transform.localScale = Vector3.one;
}`,a:['Code vẫn chạy tiếp và gây MissingReferenceException','Hàm tự dừng ở await, giống như một coroutine','Dòng cuối bị bỏ qua vì transform đã là null','Unity giữ popup lại cho tới khi hàm chạy xong'],e:'`Task` không biết gì về vòng đời object. Dùng `await Task.Delay(2000, destroyCancellationToken);` để huỷ khi object bị destroy.'},
{id:'a4',q:'Game pause bằng Time.timeScale = 0. Dòng nào vẫn đếm giờ?',a:['WaitForSecondsRealtime(1)','WaitForSeconds(1)','new WaitForFixedUpdate()','Không dòng nào trong số này'],e:'`WaitForSeconds` tính theo thời gian game nên đứng yên khi `timeScale = 0`. `FixedUpdate` lúc đó cũng ngừng chạy.'},
{id:'a5',q:'Vì sao nên tránh async void?',a:['Nơi gọi không await và không bắt được exception','Chạy chậm hơn nhiều so với async Task cùng nội dung','Không dùng được await ở bên trong thân hàm đó','Luôn chạy ở thread khác nên không chạm được UI'],e:'Trả về `Task` hoặc `UniTask` để nơi gọi chờ và xử lý lỗi. `async void` chỉ hợp cho hàm xử lý sự kiện.'},
{id:'a6',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`IEnumerator<int> Run()
{
    Console.WriteLine("A");
    yield return 0;
    Console.WriteLine("B");
}

var r = Run();
Console.WriteLine("C");
r.MoveNext();`,o:'C A',e:'Gọi `Run()` chưa chạy dòng nào bên trong. Mỗi `MoveNext()` chạy tới `yield` tiếp theo. `StartCoroutine` chính là nhờ Unity gọi `MoveNext()` giúp.'},
{id:'a7',q:'Vì sao StopCoroutine này không dừng được coroutine?',c:R`StartCoroutine(Blink());
// ...
StopCoroutine(Blink());`,a:['Blink() lần hai tạo một enumerator khác','StopCoroutine chỉ chạy trong Update','Coroutine không thể dừng giữa chừng','Thiếu yield break trong Blink'],e:'Giữ lại kết quả: `_co = StartCoroutine(Blink());` rồi `StopCoroutine(_co);`.'},
{id:'a8',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`async Task Load()
{
    Console.WriteLine("1");
    await Task.Delay(50);
    Console.WriteLine("3");
}

var t = Load();
Console.WriteLine("2");
await t;`,o:'1 2 3',e:'Hàm async chạy bình thường cho tới `await` đầu tiên chưa xong, rồi trả quyền về nơi gọi. Phần còn lại chạy sau.'},
{id:'a9',q:'Code này có vấn đề gì?',c:R`await Task.Run(() =>
{
    transform.position = Vector3.zero;
});`,a:['Gọi API Unity ngoài main thread sẽ báo lỗi','Task.Run luôn chạy ngay trên main thread của Unity','position không gán được từ bên trong một lambda','Thiếu StartCoroutine nên lambda không bao giờ chạy'],e:'`Task.Run` chạy ở thread khác, còn hầu hết API của Unity chỉ dùng được ở main thread. Tính toán nặng để trong `Task.Run`, gán vào object thì làm sau `await`.'},
{id:'a10',q:'yield return null nghĩa là gì?',a:['Chờ tới frame sau','Kết thúc coroutine','Chờ 1 giây','Chờ tới FixedUpdate kế tiếp'],e:'Kết thúc hẳn là `yield break`. Chờ bước physics là `WaitForFixedUpdate`.'},
{id:'a11',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`async Task Run(string name, int ms)
{
    Console.WriteLine(name + "1");
    await Task.Delay(ms);
    Console.WriteLine(name + "2");
}

await Task.WhenAll(Run("A", 500), Run("B", 50));`,o:'A1 B1 B2 A2',e:'Cả hai bắt đầu ngay, theo thứ tự gọi. B chờ ít hơn nên xong trước.'},
{id:'a12',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`async Task Fail()
{
    await Task.Delay(10);
    throw new Exception("lỗi");
}

try
{
    await Fail();
    Console.WriteLine("X");
}
catch
{
    Console.WriteLine("Y");
}
Console.WriteLine("Z");`,o:'Y Z',e:'`await` đưa exception về đúng chỗ chờ nên `try/catch` bắt được. Nếu gọi `Fail()` mà không `await` thì lỗi bị bỏ lỡ.'},
{id:'a13',q:'Dòng Log chạy khi nào?',c:R`IEnumerator Intro()
{
    yield return StartCoroutine(FadeIn()); // FadeIn mất 2 giây
    Debug.Log("Xong");
}`,a:['Sau khi FadeIn chạy xong, khoảng 2 giây','Ngay ở frame kế tiếp, FadeIn vẫn đang chạy','Ngay lập tức, trước cả khi FadeIn bắt đầu','Không bao giờ, vì coroutine không lồng được'],e:'`yield return` một coroutine là chờ nó kết thúc.'},
{id:'a14',q:'Cờ _busy nên được đặt lại thành false ở đâu cho chắc chắn?',a:['Trong finally, để cả khi có lỗi nó vẫn được đặt lại','Ngay trước await, để nút không bị khoá quá lâu','Trong Update, mỗi frame đặt lại một lần cho chắc','Ở dòng cuối của try, sau khi mọi việc thành công'],e:'Đặt ở cuối `try` thì khi có exception dòng đó bị bỏ qua và nút kẹt mãi.'}
]});
