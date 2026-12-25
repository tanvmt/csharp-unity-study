TOPIC({id:'phys', n:'Physics', th:[
 'Muốn có callback va chạm hoặc trigger, thường ít nhất một trong hai object phải có Rigidbody. Physics 2D và 3D là hai hệ riêng, không va chạm với nhau.',
 '`Is Trigger` bật: vật đi xuyên qua, nhận `OnTriggerEnter`. Tắt: vật bị chặn, nhận `OnCollisionEnter`.',
 'Rigidbody kinematic không bị lực và trọng lực tác động, do code điều khiển bằng `MovePosition`.',
 'Vật bay nhanh có thể xuyên tường vì giữa hai bước physics nó đã nhảy qua. Dùng Collision Detection kiểu Continuous hoặc tự raycast.',
 'Layer mask là các bit: layer 3 là `1 << 3`, không phải số 3.',
 'Các hàm `NonAlloc` trả về **số lượng** trúng. Chỉ đọc đúng số đó, phần còn lại của mảng là dữ liệu cũ.',
 'Gán thẳng vận tốc mỗi bước sẽ ghi đè trọng lực. Muốn giữ rơi tự do thì giữ lại thành phần `y` cũ.',
 'Layer Collision Matrix trong Project Settings tắt va chạm giữa các layer không cần, vừa đúng luật chơi vừa nhẹ.'],
ex:[
{n:'Di chuyển mà vẫn rơi được', bad:R`rb.velocity = new Vector3(x, 0, z) * speed;`, good:R`var v = new Vector3(x, 0, z) * speed;
v.y = rb.velocity.y; // giữ vận tốc rơi
rb.velocity = v;`, e:'Từ Unity 6, `velocity` đổi tên thành `linearVelocity`.'}
],
qs:[
{id:'h1',q:'Hai object 3D đều có Collider, một cái bật Is Trigger, không cái nào có Rigidbody. OnTriggerEnter có chạy không?',a:['Không, cần ít nhất một Rigidbody','Có, chỉ cần Collider','Có, nhưng chỉ trong Editor','Không, cần cả hai có Rigidbody'],e:'Thêm Rigidbody (kinematic cũng được) vào object di chuyển. Đây là thứ nên kiểm tra đầu tiên khi trigger không chạy.'},
{id:'h2',q:'Vì sao raycast này không lọc theo layer?',c:R`int mask = LayerMask.GetMask("Enemy");
Physics.Raycast(ray, out var hit, mask);`,a:['Tham số thứ ba là maxDistance, không phải mask','GetMask trả về tên layer thay vì trả về số','Raycast chỉ lọc được layer khi có Rigidbody','Raycast chỉ lọc đúng khi gọi trong FixedUpdate'],e:'`int` tự đổi sang `float` nên không báo lỗi. Viết đủ: `Physics.Raycast(ray, out var hit, 100f, mask)`.'},
{id:'h3',q:'Layer mask của riêng layer 3 là số mấy?',c:R`int mask = 1 << 3;
Console.WriteLine(mask);`,o:'8',e:'Mỗi layer là một bit. Muốn cả layer 3 và 4: `(1 << 3) | (1 << 4)`.'},
{id:'h4',q:'Đạn bay nhanh xuyên qua tường mỏng. Sửa thế nào?',a:['Đặt Collision Detection thành Continuous','Tăng mass của đạn để va chạm mạnh hơn','Bật Is Trigger cho tường để nhận va chạm','Chuyển code bắn đạn sang chạy ở LateUpdate'],e:'Kiểu Discrete chỉ kiểm tra vị trí ở từng bước physics, đạn có thể nhảy qua tường giữa hai bước. Cách khác là raycast từ vị trí cũ tới vị trí mới.'},
{id:'h5',q:'Muốn nhân vật bật nhảy lên ngay tức thì, dùng ForceMode nào?',a:['Impulse','Force','Acceleration','Không cần ForceMode'],e:'`Impulse` là cú đẩy một lần, có tính khối lượng. `Force` dành cho lực đẩy liên tục qua nhiều bước, như động cơ.'},
{id:'h6',q:'Nên di chuyển Rigidbody kinematic (như thang máy) bằng cách nào?',a:['rb.MovePosition trong FixedUpdate','transform.position trong Update','rb.AddForce trong FixedUpdate','transform.Translate trong LateUpdate'],e:'Gán `transform.position` là dịch chuyển tức thời, bỏ qua tương tác vật lý trên đường đi. `AddForce` không tác động lên kinematic.'},
{id:'h7',q:'Object có BoxCollider2D dùng OnTriggerEnter thì sao?',c:R`void OnTriggerEnter(Collider other)
{
    Collect();
}`,a:['Không được gọi, phải dùng OnTriggerEnter2D','Vẫn được gọi, Unity tự đổi sang kiểu 2D','Lỗi biên dịch vì sai kiểu của tham số other','Được gọi hai lần, một cho 2D và một cho 3D'],e:'Physics 2D có callback riêng: `OnTriggerEnter2D(Collider2D other)`. Sai tên thì Unity im lặng, không báo lỗi.'},
{id:'h8',q:'Nhân vật dùng Rigidbody trông bị rung khi camera bám theo. Thử gì trước?',a:['Bật Interpolate trên Rigidbody','Tăng Gravity Scale của nhân vật','Tắt Collider trong lúc di chuyển','Giảm FPS xuống bằng nhịp physics'],e:'Physics chạy theo bước cố định (mặc định 0.02 giây), màn hình vẽ theo nhịp khác. Interpolate làm mượt vị trí giữa hai bước.'},
{id:'h9',q:'Fixed Timestep mặc định là 0.02 giây. Bình thường FixedUpdate chạy bao nhiêu lần mỗi giây?',o:'50',e:'1 / 0.02 = 50, không phụ thuộc FPS. Máy chạy 120 FPS thì nhiều frame không có `FixedUpdate` nào.'},
{id:'h10',q:'Đoạn này đôi khi gây sát thương cho quái đã đi xa. Sai ở đâu?',c:R`static readonly Collider[] _hits = new Collider[20];

void Explode()
{
    Physics.OverlapSphereNonAlloc(transform.position, 3f, _hits);
    foreach (var h in _hits)
        if (h != null)
            Damage(h);
}`,a:['Bỏ qua số lượng trả về nên đọc cả kết quả cũ trong mảng','Mảng 20 phần tử quá lớn cho một vụ nổ bán kính 3','Phải dùng OnCollisionEnter thì mới tìm được quái','Mảng static không chứa được kiểu Collider của Unity'],e:'Viết `int n = Physics.OverlapSphereNonAlloc(...)` rồi `for (int i = 0; i < n; i++)`. Từ vị trí `n` trở đi là kết quả của lần trước.'},
{id:'h11',q:'Đạn của người chơi không được chạm vào chính người chơi. Cách gọn nhất?',a:['Tắt cặp layer đó trong Layer Collision Matrix','Đặt mass của đạn về 0 để không va chạm','Kiểm tra khoảng cách tới người chơi mỗi frame','Tắt Collider của người chơi mỗi khi bắn đạn'],e:'Physics bỏ qua cặp layer đó ngay từ đầu, không cần code. Trường hợp riêng lẻ thì dùng `Physics.IgnoreCollision`.'}
]});
