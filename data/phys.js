TOPIC({id:'phys', n:'Physics',
ex:[
{n:'Di chuyển mà vẫn rơi được', bad:R`rb.velocity = new Vector3(x, 0, z) * speed;`, good:R`var v = new Vector3(x, 0, z) * speed;
v.y = rb.velocity.y; // giữ vận tốc rơi
rb.velocity = v;`, e:'Từ Unity 6, `velocity` đổi tên thành `linearVelocity`.'}
],
qs:[
{id:'h1',q:'Hai object 3D đều có Collider, một cái bật Is Trigger, không cái nào có Rigidbody. OnTriggerEnter có chạy không?',a:['Không, cần ít nhất một Rigidbody','Có, chỉ cần Collider','Có, nhưng chỉ trong Editor','Không, cần cả hai có Rigidbody'],e:'Collider chỉ là hình dạng. Phải có ít nhất một Rigidbody thì Unity mới theo dõi vật đó va vào ai. Cả hai không có thì không hàm nào được gọi.\nThêm Rigidbody vào vật di chuyển, bật Kinematic nếu không muốn nó rơi. Đây là thứ nên kiểm tra đầu tiên khi trigger im lặng.'},
{id:'h2',q:'Vì sao raycast này không lọc theo layer?',c:R`int mask = LayerMask.GetMask("Enemy");
Physics.Raycast(ray, out var hit, mask);`,a:['Tham số thứ ba là maxDistance, không phải mask','GetMask trả về tên layer thay vì trả về số','Raycast chỉ lọc được layer khi có Rigidbody','Raycast chỉ lọc đúng khi gọi trong FixedUpdate'],e:'Ở vị trí thứ ba, `Raycast` chờ **khoảng cách**. Bạn đưa mask vào đó, `int` tự đổi thành `float` nên C# không báo gì. Tia bắn đi rất xa và không lọc layer nào.\nViết đủ cả hai: `Physics.Raycast(ray, out var hit, 100f, mask)`.'},
{id:'h3',q:'Layer mask của riêng layer 3 là số mấy?',c:R`int mask = 1 << 3;
Console.WriteLine(mask);`,o:'8',e:'Mask là một hàng công tắc. `1 << 3` nghĩa là lấy số 1 đẩy sang trái 3 chỗ, thành 1000 trong hệ nhị phân, tức là 8.\nMuốn bật cả layer 3 và 4: `(1 << 3) | (1 << 4)`. Trong thực tế, dùng `LayerMask.GetMask("Tên")` dễ đọc hơn.'},
{id:'h4',q:'Đạn bay nhanh xuyên qua tường mỏng. Sửa thế nào?',a:['Đặt Collision Detection thành Continuous','Tăng mass của đạn để va chạm mạnh hơn','Bật Is Trigger cho tường để nhận va chạm','Chuyển code bắn đạn sang chạy ở LateUpdate'],e:'Physics chỉ kiểm tra ở từng bước, như xem phim bị nhảy hình. Bước này đạn ở trước tường, bước sau đã ở sau tường, và không lúc nào thấy nó chạm.\nChế độ Continuous kiểm tra cả quãng đường ở giữa. Cách khác là tự bắn raycast từ vị trí cũ tới vị trí mới.'},
{id:'h5',q:'Muốn nhân vật bật nhảy lên ngay tức thì, dùng ForceMode nào?',a:['Impulse','Force','Acceleration','Không cần ForceMode'],e:'`Impulse` là một cú đẩy ngay lập tức, có tính khối lượng: vật nặng bay thấp hơn. Đúng với động tác nhảy.\n`Force` và `Acceleration` là lực đẩy đều qua nhiều bước, như động cơ xe. Gọi một lần thì gần như không thấy gì.'},
{id:'h6',q:'Nên di chuyển Rigidbody kinematic (như thang máy) bằng cách nào?',a:['rb.MovePosition trong FixedUpdate','transform.position trong Update','rb.AddForce trong FixedUpdate','transform.Translate trong LateUpdate'],e:'Gán `transform.position` giống dịch chuyển tức thời: thang máy biến mất ở đây và hiện ở kia, nên không đẩy được người đứng trên.\n`MovePosition` thì di chuyển thật trong thế giới physics. Còn `AddForce` không có tác dụng với vật kinematic.'},
{id:'h7',q:'Object có BoxCollider2D dùng OnTriggerEnter thì sao?',c:R`void OnTriggerEnter(Collider other)
{
    Collect();
}`,a:['Không được gọi, phải dùng OnTriggerEnter2D','Vẫn được gọi, Unity tự đổi sang kiểu 2D','Lỗi biên dịch vì sai kiểu của tham số other','Được gọi hai lần, một cho 2D và một cho 3D'],e:'Physics 2D và 3D là hai hệ riêng, mỗi hệ gọi hàm của mình. Vật 2D thì cần `OnTriggerEnter2D(Collider2D other)`.\nViết nhầm tên, Unity không báo lỗi, hàm chỉ đơn giản là không bao giờ chạy.'},
{id:'h8',q:'Nhân vật dùng Rigidbody trông bị rung khi camera bám theo. Thử gì trước?',a:['Bật Interpolate trên Rigidbody','Tăng Gravity Scale của nhân vật','Tắt Collider trong lúc di chuyển','Giảm FPS xuống bằng nhịp physics'],e:'Physics cập nhật 50 lần mỗi giây, còn màn hình có thể vẽ 60 hay 120 lần. Có frame nhân vật nhích, có frame đứng yên, nên mắt thấy rung.\nInterpolate cho Unity vẽ nhân vật ở vị trí nằm giữa hai bước, nên chuyển động mượt hơn.'},
{id:'h9',q:'Fixed Timestep mặc định là 0.02 giây. Bình thường FixedUpdate chạy bao nhiêu lần mỗi giây?',o:'50',e:'Mỗi bước cách nhau 0.02 giây, nên một giây có 1 / 0.02 = 50 bước. Con số này không phụ thuộc FPS.\nGame chạy 120 FPS thì hơn một nửa số frame không có `FixedUpdate` nào.'},
{id:'h10',q:'Đoạn này đôi khi gây sát thương cho quái đã đi xa. Sai ở đâu?',c:R`static readonly Collider[] _hits = new Collider[20];

void Explode()
{
    Physics.OverlapSphereNonAlloc(transform.position, 3f, _hits);
    foreach (var h in _hits)
        if (h != null)
            Damage(h);
}`,a:['Bỏ qua số lượng trả về nên đọc cả kết quả cũ trong mảng','Mảng 20 phần tử quá lớn cho một vụ nổ bán kính 3','Phải dùng OnCollisionEnter thì mới tìm được quái','Mảng static không chứa được kiểu Collider của Unity'],e:'Mảng `_hits` được dùng lại mãi. Lần này trúng 2 con thì chỉ hai ô đầu là mới, các ô sau vẫn là quái của vụ nổ trước, và vẫn khác null.\nHàm có trả về số lượng trúng, phải dùng con số đó: `int n = Physics.OverlapSphereNonAlloc(...)`, rồi chỉ duyệt tới `n`.'},
{id:'h11',q:'Đạn của người chơi không được chạm vào chính người chơi. Cách gọn nhất?',a:['Tắt cặp layer đó trong Layer Collision Matrix','Đặt mass của đạn về 0 để không va chạm','Kiểm tra khoảng cách tới người chơi mỗi frame','Tắt Collider của người chơi mỗi khi bắn đạn'],e:'Bảng này nằm trong Project Settings. Bỏ tick ô giao giữa layer "đạn của người chơi" và layer "người chơi" là hai bên đi xuyên qua nhau, không cần dòng code nào và nhẹ hơn cho physics.\nChỉ cần bỏ qua một cặp vật cụ thể thì dùng `Physics.IgnoreCollision`.'}
]});
