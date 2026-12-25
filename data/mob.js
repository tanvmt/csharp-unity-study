TOPIC({id:'mob', n:'Mobile và build', th:[
 'Trên mobile, hệ điều hành có thể tắt app mà không gọi `OnApplicationQuit`. Lưu game ở `OnApplicationPause(true)` và sau các mốc quan trọng.',
 'Tai thỏ và thanh điều hướng che UI: đặt các nút trong vùng `Screen.safeArea`.',
 'Mobile mặc định thường chạy 30 FPS. Muốn 60 thì đặt `Application.targetFrameRate = 60`, đổi lại máy nóng và tốn pin hơn.',
 'Khi build IL2CPP, code không thấy ai gọi trực tiếp có thể bị cắt bỏ. Thứ chỉ dùng qua reflection cần `[Preserve]` hoặc `link.xml`.',
 'Số thập phân đổi theo ngôn ngữ máy: tiếng Việt dùng dấu phẩy. Đọc dữ liệu thì dùng `CultureInfo.InvariantCulture`.',
 'Đồng hồ trên máy do người chơi chỉnh được. Quà theo ngày có giá trị thì nên dùng giờ server.'],
ex:[
{n:'Đọc số từ file config', bad:R`float speed = float.Parse("1.5"); // máy tiếng Việt có thể ra 15 hoặc lỗi`, good:R`float speed = float.Parse("1.5", CultureInfo.InvariantCulture);`, e:'Lỗi này không lộ ra nếu cả team dùng máy tiếng Anh. Ghi số ra file cũng cần `InvariantCulture`.'},
{n:'Lưu game đúng lúc trên mobile', bad:R`void OnApplicationQuit()
{
    Save();
}`, good:R`void OnApplicationPause(bool paused)
{
    if (paused)
        Save();
}`, e:'Người chơi thường vuốt app ra khỏi danh sách, lúc đó `OnApplicationQuit` có thể không chạy.'}
],
qs:[
{id:'u1',q:'Người chơi vuốt tắt app và mất tiến độ. Nên lưu game ở đâu?',a:['OnApplicationPause(true) và sau các mốc quan trọng','Chỉ trong OnApplicationQuit khi app đóng hẳn','Trong OnDestroy của object quản lý file save','Trong LateUpdate, mỗi frame ghi file một lần'],e:'App chuyển xuống nền trước khi bị tắt, nên `OnApplicationPause(true)` là cơ hội lưu đáng tin nhất.'},
{id:'u2',q:'Nút Back bị tai thỏ che trên một số máy. Xử lý đúng là gì?',a:['Đặt nút trong vùng Screen.safeArea','Dời nút xuống cố định 100 pixel','Tăng Sorting Order của nút lên cao','Phóng to nút gấp đôi trên mọi máy'],e:'Mỗi máy có vùng che khác nhau, và xoay ngang lại khác nữa. Thường làm một component chỉnh RectTransform theo `Screen.safeArea`.'},
{id:'u3',q:'Class chỉ được tạo qua reflection. Editor chạy tốt, bản IL2CPP báo thiếu constructor. Vì sao?',a:['Code bị cắt lúc build vì không thấy ai dùng trực tiếp','IL2CPP không hỗ trợ class có constructor công khai','Reflection chỉ dùng được với các class của UnityEngine','Android giới hạn số class tối đa trong một ứng dụng'],e:'Thêm `[Preserve]` hoặc khai trong `link.xml`. Hay gặp với thư viện JSON và DI.'},
{id:'u4',q:'Build Android báo lỗi "The type or namespace name UnityEditor could not be found". Sửa thế nào?',c:R`using UnityEditor;

public class Spawner : MonoBehaviour { }`,a:['Đưa code Editor vào thư mục Editor hoặc #if UNITY_EDITOR','Cài thêm module Android Build Support trong Unity Hub','Đổi Scripting Backend từ IL2CPP sang Mono rồi build','Thêm UnityEditor.dll vào thư mục Assets/Plugins/Android'],e:'`UnityEditor` không tồn tại trong bản build. Dòng `using` thừa do IDE tự thêm là nguyên nhân rất hay gặp.'},
{id:'u5',q:'Game chạy đúng 30 FPS trên máy Android mạnh, Profiler cho thấy CPU rất rảnh. Nghi gì?',a:['Chưa đặt Application.targetFrameRate','Texture chưa được nén theo chuẩn ASTC','Có quá nhiều object đang bật trong scene','GC phải dọn rác liên tục ở mỗi frame'],e:'Mặc định trên mobile là 30 để tiết kiệm pin. CPU rảnh nghĩa là game đang chờ, không phải đang chậm.'},
{id:'u6',q:'UI đẹp trên máy thiết kế nhưng bé xíu trên máy độ phân giải cao. Kiểm tra gì trước?',a:['Canvas Scaler đã để Scale With Screen Size chưa','Camera chính đã đặt Field of View đủ lớn chưa','Các ảnh UI đã được gộp vào Sprite Atlas chưa','Player Settings đã bật Auto Graphics API chưa'],e:'Chế độ Constant Pixel Size giữ nguyên số pixel, nên màn càng nét thì UI càng nhỏ. Đặt cả Reference Resolution và Match cho hợp chiều màn hình.'},
{id:'u7',q:'Người chơi chỉnh giờ máy tới ngày mai để nhận quà liên tục. Cách chặn chắc nhất?',a:['Dùng giờ từ server khi phát quà','Lưu giờ cũ vào PlayerPrefs để so','Dùng Time.time thay cho DateTime','Kiểm tra giờ máy trong mỗi Update'],e:'So với giờ đã lưu chỉ chặn được việc chỉnh lùi. `Time.time` tính từ lúc mở game nên không biết hôm nay là ngày nào.'},
{id:'u8',q:'In ra gì?',c:R`var vi = new System.Globalization.CultureInfo("vi-VN");
var inv = System.Globalization.CultureInfo.InvariantCulture;
Console.WriteLine((1.5).ToString(vi) == (1.5).ToString(inv));`,o:'False',e:'Tiếng Việt viết 1,5 còn InvariantCulture viết 1.5. File save ghi trên máy này đọc trên máy khác có thể hỏng nếu không cố định culture.'}
]});
