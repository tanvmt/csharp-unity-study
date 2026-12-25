TOPIC({id:'phys', n:'Physics', th:[
 'Muốn có callback va chạm hoặc trigger, thường ít nhất một trong hai object phải có Rigidbody. Physics 2D và 3D là hai hệ riêng, không va chạm với nhau.',
 '`Is Trigger` bật: vật đi xuyên qua, nhận `OnTriggerEnter`. Tắt: vật bị chặn, nhận `OnCollisionEnter`.',
 'Rigidbody kinematic không bị lực và trọng lực tác động, do code điều khiển bằng `MovePosition`.',
 'Vật bay nhanh có thể xuyên tường vì giữa hai bước physics nó đã nhảy qua. Dùng Collision Detection kiểu Continuous hoặc tự raycast.',
 'Layer mask là các bit: layer 3 là `1 << 3`, không phải số 3.'],
qs:[
{id:'h1',q:'Hai object 3D đều có Collider, một cái bật Is Trigger, không cái nào có Rigidbody. OnTriggerEnter có chạy không?',a:['Không, cần ít nhất một Rigidbody','Có, chỉ cần Collider','Có, nhưng chỉ trong Editor','Không, cần cả hai có Rigidbody'],e:'Thêm Rigidbody (kinematic cũng được) vào object di chuyển. Đây là thứ nên kiểm tra đầu tiên khi trigger không chạy.'},
{id:'h2',q:'Vì sao raycast này không lọc theo layer?',c:R`int mask = LayerMask.GetMask("Enemy");
Physics.Raycast(ray, out var hit, mask);`,a:['Tham số thứ ba là maxDistance, mask bị hiểu là khoảng cách','GetMask trả về tên layer','Raycast không hỗ trợ layer','Phải gọi trong FixedUpdate'],e:'`int` tự đổi sang `float` nên không báo lỗi. Viết đủ: `Physics.Raycast(ray, out var hit, 100f, mask)`.'},
{id:'h3',q:'Layer mask của riêng layer 3 là số mấy?',c:R`int mask = 1 << 3;
Console.WriteLine(mask);`,o:'8',e:'Mỗi layer là một bit. Muốn cả layer 3 và 4: `(1 << 3) | (1 << 4)`.'},
{id:'h4',q:'Đạn bay nhanh xuyên qua tường mỏng. Sửa thế nào?',a:['Đặt Collision Detection thành Continuous','Tăng mass của đạn','Bật Is Trigger cho tường','Chuyển code bắn sang LateUpdate'],e:'Kiểu Discrete chỉ kiểm tra vị trí ở từng bước physics, đạn có thể nhảy qua tường giữa hai bước. Cách khác là raycast từ vị trí cũ tới vị trí mới.'},
{id:'h5',q:'Muốn nhân vật bật nhảy lên ngay tức thì, dùng ForceMode nào?',a:['Impulse','Force','Acceleration','Không cần ForceMode'],e:'`Impulse` là cú đẩy một lần, có tính khối lượng. `Force` dành cho lực đẩy liên tục qua nhiều bước, như động cơ.'},
{id:'h6',q:'Nên di chuyển Rigidbody kinematic (như thang máy) bằng cách nào?',a:['rb.MovePosition trong FixedUpdate','transform.position trong Update','rb.AddForce trong FixedUpdate','transform.Translate trong LateUpdate'],e:'Gán `transform.position` là dịch chuyển tức thời, bỏ qua tương tác vật lý trên đường đi. `AddForce` không tác động lên kinematic.'},
{id:'h7',q:'Object có BoxCollider2D dùng OnTriggerEnter thì sao?',c:R`void OnTriggerEnter(Collider other) { Collect(); }`,a:['Không bao giờ được gọi, phải dùng OnTriggerEnter2D','Vẫn chạy bình thường','Lỗi biên dịch','Chạy hai lần'],e:'Physics 2D có callback riêng: `OnTriggerEnter2D(Collider2D other)`. Sai tên thì Unity im lặng, không báo lỗi.'},
{id:'h8',q:'Nhân vật dùng Rigidbody trông bị rung khi camera bám theo. Thử gì trước?',a:['Bật Interpolate trên Rigidbody','Tăng Gravity','Tắt Collider','Giảm FPS của game'],e:'Physics chạy theo bước cố định (mặc định 0.02 giây), màn hình vẽ theo nhịp khác. Interpolate làm mượt vị trí giữa hai bước.'}
]});
