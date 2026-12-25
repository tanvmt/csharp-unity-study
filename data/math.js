TOPIC({id:'math', n:'Vector và toán trong game', th:[
 'Hướng từ A tới B là `B - A`. `normalized` giữ hướng, đưa độ dài về 1.',
 '`Vector3.Dot` của hai hướng: dương là cùng phía, 0 là vuông góc, âm là ngược phía. Dùng để biết mục tiêu ở trước hay sau.',
 'So khoảng cách thì dùng `sqrMagnitude` với bình phương tầm, tránh phép căn.',
 '`Lerp(a, b, t)` giới hạn `t` trong 0 tới 1. `MoveTowards` đi với tốc độ đều và tới đúng đích.',
 '`localPosition` tính theo object cha, `position` tính theo thế giới. Tránh cộng trừ trực tiếp trên `eulerAngles`, hãy dùng `Quaternion`.'],
qs:[
{id:'m1',q:'Độ dài của vector này là bao nhiêu?',c:R`var v = new Vector3(3, 0, 4);
Debug.Log(v.magnitude);`,o:'5',strict:true,e:'Căn bậc hai của 3² + 0² + 4², tức căn của 25.'},
{id:'m2',q:'Nhân vật đi chéo nhanh hơn đi thẳng. Vì sao?',c:R`var dir = new Vector3(inputX, 0, inputY);
transform.position += dir * speed * Time.deltaTime;`,a:['Vector (1, 0, 1) dài khoảng 1.41, chưa được giới hạn về 1','deltaTime lớn hơn khi đi chéo','speed bị cộng hai lần','Do FPS không ổn định'],e:'Dùng `dir = Vector3.ClampMagnitude(dir, 1f)`. Cách này giữ được mức đẩy nhẹ của joystick, còn `normalized` thì luôn đưa về 1.'},
{id:'m3',q:'Kết quả âm thì mục tiêu ở đâu?',c:R`var toTarget = target.position - transform.position;
float d = Vector3.Dot(transform.forward, toTarget);`,a:['Phía sau','Phía trước','Bên trái','Phía trên'],e:'Dot dương là phía trước, 0 là ngang hông, âm là phía sau. Muốn biết trái hay phải thì dùng Dot với `transform.right`.'},
{id:'m4',q:'Đoạn này in ra gì?',c:R`Debug.Log(Mathf.Lerp(0f, 10f, 1.5f));`,o:'10',e:'`Lerp` giới hạn `t` trong khoảng 0 tới 1. Muốn vượt quá thì dùng `LerpUnclamped`, ví dụ cho hiệu ứng nảy.'},
{id:'m5',q:'Muốn vật đi với tốc độ đều và dừng đúng đích, dùng gì trong Update?',a:['Vector3.MoveTowards','Vector3.Lerp(pos, target, 0.1f)','Vector3.Cross','Vector3.Reflect'],e:'`Lerp` từ vị trí hiện tại với `t` cố định sẽ chậm dần, không tới đúng đích, và tốc độ phụ thuộc FPS.'},
{id:'m6',q:'Cha ở x = 5, scale 2, không xoay, và là object gốc. Con có localPosition.x = 3. position.x của con là bao nhiêu?',o:'11',e:'Toạ độ thế giới = vị trí cha + toạ độ local nhân scale của cha: 5 + 3 × 2 = 11.'},
{id:'m7',q:'Vì sao so sánh kiểu này được ưa dùng khi kiểm tra tầm đánh cho nhiều quái?',c:R`if ((target.position - pos).sqrMagnitude < range * range)`,a:['Tránh phép căn bậc hai','Chính xác hơn trên mobile','Bỏ qua trục y','Tránh GC allocation'],e:'Kết quả đúng như `Vector3.Distance(...) < range`. Lợi ích nhỏ, chỉ đáng kể khi tính rất nhiều lần, nhưng nhớ bình phương cả `range`.'},
{id:'m8',q:'Xoay object về -10 độ rồi đọc transform.eulerAngles.y thì thường nhận được bao nhiêu?',o:'350',e:'Unity trả góc trong khoảng 0 tới 360. Vì vậy so sánh `angle < 0` không chạy đúng. Dùng `Mathf.DeltaAngle` để so góc.'},
{id:'m9',q:'Xác suất rơi: Vàng 70, Bạc 20, Kim cương 10. Random ra 85 (từ 0 tới dưới 100) thì được gì?',c:R`int roll = 85;
int[] weights = { 70, 20, 10 };
int i = 0;
while (roll >= weights[i]) { roll -= weights[i]; i++; }
Console.WriteLine(i); // 0 Vàng, 1 Bạc, 2 Kim cương`,a:['Bạc','Vàng','Kim cương','Lỗi vượt mảng'],e:'85 - 70 = 15, và 15 nhỏ hơn 20 nên dừng ở vị trí 1. Đây là cách random theo trọng số hay dùng cho gacha và loot.'}
]});
