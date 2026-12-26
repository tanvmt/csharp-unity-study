TOPIC({id:'math', n:'Vector và toán trong game',
ex:[
{n:'Di chuyển trong đúng 0.5 giây', bad:R`void Update()
{
    transform.position =
        Vector3.Lerp(transform.position, target, 0.1f);
}`, good:R`IEnumerator MoveTo(Vector3 target, float duration)
{
    var start = transform.position;
    for (float t = 0; t < duration; t += Time.deltaTime)
    {
        transform.position = Vector3.Lerp(start, target, t / duration);
        yield return null;
    }
    transform.position = target; // chốt đúng đích
}`, e:'Giữ `start` cố định và cho `t` chạy từ 0 tới 1 thì thời gian luôn đúng, dù FPS khác nhau.'}
],
qs:[
{id:'m1',q:'Độ dài của vector này là bao nhiêu?',c:R`var v = new Vector3(3, 0, 4);
Debug.Log(v.magnitude);`,o:'5',strict:true,e:'Độ dài vector tính như cạnh huyền của tam giác vuông: căn bậc hai của (3 x 3 + 0 + 4 x 4), tức là căn của 25, bằng 5.'},
{id:'m2',q:'Nhân vật đi chéo nhanh hơn đi thẳng. Vì sao?',c:R`var dir = new Vector3(inputX, 0, inputY);
transform.position += dir * speed * Time.deltaTime;`,a:['Vector (1, 0, 1) dài hơn 1, khoảng 1.41','Time.deltaTime lớn hơn khi đi theo đường chéo','speed bị nhân hai lần, một cho mỗi trục','Physics cộng thêm lực đẩy khi đi chéo'],e:'Bấm cùng lúc hai phím thì hướng là (1, 0, 1). Độ dài của nó khoảng 1.41, không phải 1, nên nhân vật đi nhanh hơn 41%.\nDùng `dir = Vector3.ClampMagnitude(dir, 1f)` để không bao giờ dài quá 1. Cách này vẫn giữ được khi người chơi đẩy nhẹ joystick, còn `normalized` thì luôn kéo lên đủ 1.'},
{id:'m3',q:'Kết quả âm thì mục tiêu ở đâu?',c:R`var toTarget = target.position - transform.position;
float d = Vector3.Dot(transform.forward, toTarget);`,a:['Phía sau','Phía trước','Bên trái','Phía trên'],e:'`Dot` cho biết hai hướng có cùng phía không. So hướng nhìn với hướng tới mục tiêu: dương là phía trước, 0 là ngang hông, âm là phía sau.\nMuốn biết trái hay phải thì làm y như vậy với `transform.right`.'},
{id:'m4',q:'Đoạn này in ra gì?',c:R`Debug.Log(Mathf.Lerp(0f, 10f, 1.5f));`,o:'10',e:'`Lerp` luôn giữ `t` trong khoảng 0 tới 1. Bạn đưa 1.5 thì nó coi là 1, nên ra 10.\nMuốn vượt quá đích, ví dụ nút phóng to quá một chút rồi co lại, thì dùng `LerpUnclamped`.'},
{id:'m5',q:'Muốn vật đi với tốc độ đều và dừng đúng đích, dùng gì trong Update?',a:['Vector3.MoveTowards','Vector3.Lerp(pos, target, 0.1f)','Vector3.Cross','Vector3.Reflect'],e:'`MoveTowards` mỗi lần tiến một đoạn cố định và dừng đúng đích.\n`Lerp(pos, target, 0.1f)` mỗi frame đi 10% quãng đường **còn lại**. Càng gần càng chậm, về lý thuyết không bao giờ tới, và máy FPS cao thì chạy nhanh hơn.'},
{id:'m6',q:'Cha ở x = 5, scale 2, không xoay, và là object gốc. Con có localPosition.x = 3. position.x của con là bao nhiêu?',o:'11',e:'Con cách cha 3 đơn vị tính theo thước của cha. Cha phóng to gấp 2 nên trong thế giới đó là 6 đơn vị.\nCha đứng ở 5, vậy con ở 5 + 6 = 11.'},
{id:'m7',q:'Vì sao so sánh kiểu này được ưa dùng khi kiểm tra tầm đánh cho nhiều quái?',c:R`if ((target.position - pos).sqrMagnitude < range * range)`,a:['Tránh phép căn bậc hai','Chính xác hơn trên mobile','Bỏ qua trục y','Tránh GC allocation'],e:'Tính khoảng cách thật phải lấy căn bậc hai. Nếu chỉ cần biết "có trong tầm không" thì so bình phương hai bên cũng cho cùng câu trả lời.\nNhớ bình phương cả `range`. Lợi ích này nhỏ, chỉ đáng kể khi tính cho rất nhiều quái.'},
{id:'m8',q:'Xoay object về -10 độ rồi đọc transform.eulerAngles.y thì thường nhận được bao nhiêu?',o:'350',e:'Unity trả góc trong khoảng 0 tới 360. Lùi 10 độ từ 0 giống kim đồng hồ quay ngược, thành 350.\nVì vậy câu `if (angle < 0)` không bao giờ đúng. Muốn so hai góc, hãy dùng `Mathf.DeltaAngle`.'},
{id:'m9',q:'Xác suất rơi: Vàng 70, Bạc 20, Kim cương 10. Random ra 85 (từ 0 tới dưới 100) thì được gì?',c:R`int roll = 85;
int[] weights = { 70, 20, 10 };
int i = 0;
while (roll >= weights[i])
{
    roll -= weights[i];
    i++;
}

Console.WriteLine(i); // 0 Vàng, 1 Bạc, 2 Kim cương`,a:['Bạc','Vàng','Kim cương','Lỗi vượt mảng'],e:'Hãy xếp 100 vé liền nhau: vé 0 tới 69 là Vàng, 70 tới 89 là Bạc, 90 tới 99 là Kim cương. Số 85 rơi vào Bạc.\nCode làm đúng như vậy: 85 không nhỏ hơn 70 nên trừ đi còn 15, rồi 15 nhỏ hơn 20 nên dừng ở vị trí 1.'},
{id:'m10',q:'Đoạn này in ra gì?',c:R`float t = Mathf.InverseLerp(0f, 200f, 50f);
Debug.Log(t * 100);`,o:'25',e:'`InverseLerp` hỏi "50 nằm ở bao nhiêu phần trên đoạn đường từ 0 tới 200". Câu trả lời là một phần tư, tức 0.25. Nhân 100 ra 25.\nNó làm ngược với `Lerp`, rất hợp cho thanh tiến trình.'},
{id:'m11',q:'Hướng (1, 1) tương ứng bao nhiêu độ?',c:R`var dir = new Vector2(1, 1);
float angle = Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg;`,o:'45',e:'Trục x là 0 độ, trục y là 90 độ. Hướng (1, 1) đi sang phải và đi lên bằng nhau, nên nằm chính giữa: 45 độ.\nChú ý `Atan2` nhận `y` trước, `x` sau, và trả về radian nên phải nhân `Rad2Deg`.'},
{id:'m12',q:'Dòng này luôn trả về vị trí của camera (camera phối cảnh). Thiếu gì?',c:R`var p = Camera.main.ScreenToWorldPoint(Input.mousePosition);`,a:['Khoảng cách từ camera, đặt vào trục z của điểm','Nhân kết quả với Time.deltaTime của frame đó','Gọi trong LateUpdate thay vì gọi trong Update','Chuyển mousePosition sang tỉ lệ từ 0 tới 1'],e:'Một điểm trên màn hình ứng với cả một tia đi vào trong cảnh. Unity cần biết "cách camera bao xa", và nó đọc số đó ở `z`. `mousePosition.z` luôn bằng 0, nên kết quả nằm ngay tại camera.\nVới game 3D, thường dùng `ScreenPointToRay` rồi raycast xuống mặt đất.'}
]});
