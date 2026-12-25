TOPIC({id:'async', n:'Coroutine và async', th:[
 'Coroutine vẫn chạy khi `enabled = false`, nhưng dừng hẳn khi `SetActive(false)` hoặc `Destroy`. Bật lại object thì nó **không** chạy tiếp.',
 '`async/await` thường không gắn với vòng đời object: object bị destroy rồi code vẫn chạy tiếp. Truyền `destroyCancellationToken` (Unity 2022.2+) để huỷ.',
 '`WaitForSeconds` phụ thuộc `Time.timeScale`. Khi pause bằng `timeScale = 0`, dùng `WaitForSecondsRealtime`.',
 'Tránh `async void` trừ khi là hàm xử lý sự kiện: nơi gọi không `await` được và không bắt được exception.'],
qs:[
{id:'a1',q:'Coroutine đang chạy thì enabled = false. Chuyện gì xảy ra?',a:['Coroutine vẫn chạy tiếp','Dừng hẳn','Tạm dừng, bật lại thì chạy tiếp','Chạy lại từ đầu'],e:'`enabled = false` chỉ ngừng `Update` và các hàm tương tự của script đó.'},
{id:'a2',q:'Coroutine đang chạy thì SetActive(false), sau đó SetActive(true). Chuyện gì xảy ra?',a:['Dừng hẳn, phải StartCoroutine lại','Chạy tiếp từ chỗ dừng','Vẫn chạy ngầm suốt lúc tắt','Tự chạy lại từ đầu'],e:'Lỗi hay gặp: popup bị tắt giữa animation, bật lại thì kẹt ở trạng thái dở dang. Nên reset trạng thái trong `OnEnable`.'},
{id:'a3',q:'Người chơi đóng popup (Destroy) trong lúc chờ. Chuyện gì xảy ra?',c:R`async Task ShowReward()
{
    await Task.Delay(2000);
    transform.localScale = Vector3.one;
}`,a:['Code vẫn chạy tiếp và gây MissingReferenceException','Tự dừng như coroutine','Popup được tạo lại','Game treo 2 giây'],e:'`Task` không biết gì về vòng đời object. Dùng `await Task.Delay(2000, destroyCancellationToken);` để huỷ khi object bị destroy.'},
{id:'a4',q:'Game pause bằng Time.timeScale = 0. Dòng nào vẫn đếm giờ?',a:['WaitForSecondsRealtime(1)','WaitForSeconds(1)','Cả hai','Không dòng nào'],e:'`WaitForSeconds` tính theo thời gian game nên đứng yên khi `timeScale = 0`.'},
{id:'a5',q:'Vì sao nên tránh async void?',a:['Nơi gọi không await và không bắt được exception','Chạy chậm hơn async Task nhiều lần','Không dùng được await bên trong','Không biên dịch được trên mobile'],e:'Trả về `Task` hoặc `UniTask` để nơi gọi chờ và xử lý lỗi. `async void` chỉ hợp cho hàm xử lý sự kiện.'},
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
});`,a:['Gọi API Unity ngoài main thread sẽ báo lỗi','Task.Run không dùng được trong Unity','position không gán được trong lambda','Thiếu StartCoroutine'],e:'`Task.Run` chạy ở thread khác, còn hầu hết API của Unity chỉ dùng được ở main thread. Tính toán nặng để trong `Task.Run`, gán vào object thì làm sau `await`.'},
{id:'a10',q:'yield return null nghĩa là gì?',a:['Chờ tới frame sau','Kết thúc coroutine','Chờ 1 giây','Chờ tới FixedUpdate kế tiếp'],e:'Kết thúc hẳn là `yield break`. Chờ bước physics là `WaitForFixedUpdate`.'}
]});
