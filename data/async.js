TOPIC({id:'async', n:'Coroutine và async',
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
{id:'a1',q:'Coroutine đang chạy thì enabled = false. Chuyện gì xảy ra?',a:['Coroutine vẫn chạy tiếp','Dừng hẳn','Tạm dừng, bật lại thì chạy tiếp','Chạy lại từ đầu'],e:'`enabled = false` chỉ khiến Unity thôi gọi `Update` và các hàm tương tự của script. Coroutine do GameObject giữ, mà GameObject vẫn đang bật, nên nó chạy tiếp.\nMuốn dừng thì gọi `StopCoroutine`, hoặc tắt cả GameObject.'},
{id:'a2',q:'Coroutine đang chạy thì SetActive(false), sau đó SetActive(true). Chuyện gì xảy ra?',a:['Dừng hẳn, phải gọi StartCoroutine lại','Tạm dừng, bật lại thì chạy tiếp từ chỗ cũ','Vẫn chạy ngầm suốt lúc object bị tắt đi','Tự chạy lại từ đầu khi object được bật'],e:'Tắt GameObject là coroutine bị huỷ, không phải tạm dừng. Bật lại, Unity không nhớ nó đang chạy tới đâu.\nLỗi hay gặp: popup bị tắt giữa lúc đang phóng to, mở lại thì kẹt ở nửa kích thước. Hãy đặt lại trạng thái và chạy lại coroutine trong `OnEnable`.'},
{id:'a3',q:'Người chơi đóng popup (Destroy) trong lúc chờ. Chuyện gì xảy ra?',c:R`async Task ShowReward()
{
    await Task.Delay(2000);
    transform.localScale = Vector3.one;
}`,a:['Code vẫn chạy tiếp và gây MissingReferenceException','Hàm tự dừng ở await, giống như một coroutine','Dòng cuối bị bỏ qua vì transform đã là null','Unity giữ popup lại cho tới khi hàm chạy xong'],e:'Coroutine thì dừng theo object, nhưng `async` thì không. Sau 2 giây, dòng cuối vẫn chạy và chạm vào `transform` của popup đã mất.\nHãy truyền tín hiệu huỷ: `await Task.Delay(2000, destroyCancellationToken);`. Popup bị destroy thì việc chờ cũng bị huỷ theo.'},
{id:'a4',q:'Game pause bằng Time.timeScale = 0. Dòng nào vẫn đếm giờ?',a:['WaitForSecondsRealtime(1)','WaitForSeconds(1)','new WaitForFixedUpdate()','Không dòng nào trong số này'],e:'`WaitForSeconds` đếm theo thời gian trong game. `timeScale = 0` làm thời gian đó đứng yên, nên nó chờ mãi. `FixedUpdate` cũng ngừng, nên `WaitForFixedUpdate` cũng không xong.\nChữ `Realtime` nghĩa là đếm theo đồng hồ thật, không quan tâm game có đang dừng hay không.'},
{id:'a5',q:'Vì sao nên tránh async void?',a:['Nơi gọi không await và không bắt được exception','Chạy chậm hơn nhiều so với async Task cùng nội dung','Không dùng được await ở bên trong thân hàm đó','Luôn chạy ở thread khác nên không chạm được UI'],e:'`async Task` trả về một thứ để nơi gọi cầm và chờ. `async void` không trả gì, nên nơi gọi không biết khi nào xong, và cũng không bắt được lỗi bên trong.\nChỉ dùng `async void` cho hàm xử lý sự kiện như bấm nút, và tự `try/catch` ở trong.'},
{id:'a6',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`IEnumerator<int> Run()
{
    Console.WriteLine("A");
    yield return 0;
    Console.WriteLine("B");
}

var r = Run();
Console.WriteLine("C");
r.MoveNext();`,o:'C A',e:'`Run()` mới chỉ tạo ra "băng ghi" của hàm, chưa chạy dòng nào. Vì vậy C được in trước.\n`MoveNext()` chạy từ đầu tới `yield` đầu tiên, in ra A rồi dừng. Không ai gọi lần nữa nên B không được in.\nVới coroutine, `StartCoroutine` chính là nhờ Unity gọi `MoveNext()` giúp bạn.'},
{id:'a7',q:'Vì sao StopCoroutine này không dừng được coroutine?',c:R`StartCoroutine(Blink());
// ...
StopCoroutine(Blink());`,a:['Blink() lần hai tạo một enumerator khác','StopCoroutine chỉ chạy trong Update','Coroutine không thể dừng giữa chừng','Thiếu yield break trong Blink'],e:'Mỗi lần viết `Blink()` là tạo ra một lượt chạy mới. Bạn đang bảo Unity dừng một lượt chưa từng chạy, còn lượt đang chạy thì không ai đụng tới.\nHãy giữ lại lượt đã chạy: `_co = StartCoroutine(Blink());` rồi `StopCoroutine(_co);`'},
{id:'a8',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`async Task Load()
{
    Console.WriteLine("1");
    await Task.Delay(50);
    Console.WriteLine("3");
}

var t = Load();
Console.WriteLine("2");
await t;`,o:'1 2 3',e:'Gọi `Load()` thì nó chạy ngay như hàm thường, in 1. Tới `await` phải chờ, nó trả quyền lại cho nơi gọi.\nNơi gọi in 2, rồi `await t` để đợi. Hết 50 mili giây, `Load` chạy tiếp và in 3.'},
{id:'a9',q:'Code này có vấn đề gì?',c:R`await Task.Run(() =>
{
    transform.position = Vector3.zero;
});`,a:['Gọi API Unity ngoài main thread sẽ báo lỗi','Task.Run luôn chạy ngay trên main thread của Unity','position không gán được từ bên trong một lambda','Thiếu StartCoroutine nên lambda không bao giờ chạy'],e:'`Task.Run` đưa việc sang một luồng khác. Hầu hết hàm của Unity chỉ được gọi trên luồng chính, nên đụng vào `transform` ở đây sẽ báo lỗi.\nCách chia đúng: phần tính toán nặng để trong `Task.Run`, còn gán vị trí thì viết ở sau `await`.'},
{id:'a10',q:'yield return null nghĩa là gì?',a:['Chờ tới frame sau','Kết thúc coroutine','Chờ 1 giây','Chờ tới FixedUpdate kế tiếp'],e:'`null` ở đây nghĩa là "không cần chờ điều kiện gì, frame sau gọi lại tôi". Đây là cách để làm việc mỗi frame trong coroutine.\nMuốn kết thúc hẳn thì viết `yield break`.'},
{id:'a11',q:'In ra gì? (cách nhau bằng dấu cách)',c:R`async Task Run(string name, int ms)
{
    Console.WriteLine(name + "1");
    await Task.Delay(ms);
    Console.WriteLine(name + "2");
}

await Task.WhenAll(Run("A", 500), Run("B", 50));`,o:'A1 B1 B2 A2',e:'`WhenAll` cần cả hai việc, nên cả hai được gọi ngay, lần lượt: in A1, rồi B1.\nSau đó cùng chờ một lúc. B chỉ chờ 50 mili giây nên xong trước, in B2. A chờ 500 nên in A2 sau cùng.'},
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
Console.WriteLine("Z");`,o:'Y Z',e:'`Fail()` ném lỗi sau 10 mili giây. Nhờ có `await`, lỗi được đưa về đúng dòng đang chờ, nên X bị bỏ qua và `catch` in Y.\nLỗi đã được bắt nên chương trình chạy tiếp, in Z. Nếu quên `await`, lỗi sẽ trôi mất mà bạn không biết.'},
{id:'a13',q:'Dòng Log chạy khi nào?',c:R`IEnumerator Intro()
{
    yield return StartCoroutine(FadeIn()); // FadeIn mất 2 giây
    Debug.Log("Xong");
}`,a:['Sau khi FadeIn chạy xong, khoảng 2 giây','Ngay ở frame kế tiếp, FadeIn vẫn đang chạy','Ngay lập tức, trước cả khi FadeIn bắt đầu','Không bao giờ, vì coroutine không lồng được'],e:'`yield return` đứng trước `StartCoroutine` nghĩa là "đợi coroutine này xong đã". Vì vậy phải hết 2 giây mới tới dòng Log.\nNếu bỏ `yield return`, chỉ gọi `StartCoroutine(FadeIn())`, thì Log chạy ngay.'},
{id:'a14',q:'Cờ _busy nên được đặt lại thành false ở đâu cho chắc chắn?',a:['Trong finally, để cả khi có lỗi nó vẫn được đặt lại','Ngay trước await, để nút không bị khoá quá lâu','Trong Update, mỗi frame đặt lại một lần cho chắc','Ở dòng cuối của try, sau khi mọi việc thành công'],e:'Có lỗi giữa chừng thì code nhảy ra khỏi `try` ngay, dòng cuối của `try` không được chạy. Cờ vẫn là true và nút bị khoá mãi.\n`finally` chạy trong cả hai trường hợp, thành công hay lỗi, nên là chỗ an toàn để mở khoá.'}
]});
