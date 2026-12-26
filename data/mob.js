TOPIC({id:'mob', n:'Mobile và build',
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
{id:'u1',q:'Người chơi vuốt tắt app và mất tiến độ. Nên lưu game ở đâu?',a:['OnApplicationPause(true) và sau các mốc quan trọng','Chỉ trong OnApplicationQuit khi app đóng hẳn','Trong OnDestroy của object quản lý file save','Trong LateUpdate, mỗi frame ghi file một lần'],e:'Người chơi muốn vuốt tắt app thì app phải xuống nền trước, và lúc đó `OnApplicationPause(true)` chạy. Đây là cơ hội lưu đáng tin nhất.\nCòn `OnApplicationQuit` và `OnDestroy` có thể không được gọi. Lưu thêm sau các mốc quan trọng như mua đồ hay qua màn.'},
{id:'u2',q:'Nút Back bị tai thỏ che trên một số máy. Xử lý đúng là gì?',a:['Đặt nút trong vùng Screen.safeArea','Dời nút xuống cố định 100 pixel','Tăng Sorting Order của nút lên cao','Phóng to nút gấp đôi trên mọi máy'],e:'Mỗi máy có tai thỏ to nhỏ khác nhau, xoay ngang lại nằm ở bên khác. Con số 100 pixel cố định sẽ đúng máy này, sai máy kia.\n`Screen.safeArea` cho biết vùng không bị che trên đúng máy đang chạy. Thường làm một component chỉnh khung UI theo vùng này.'},
{id:'u3',q:'Class chỉ được tạo qua reflection. Editor chạy tốt, bản IL2CPP báo thiếu constructor. Vì sao?',a:['Code bị cắt lúc build vì không thấy ai dùng trực tiếp','IL2CPP không hỗ trợ class có constructor công khai','Reflection chỉ dùng được với các class của UnityEngine','Android giới hạn số class tối đa trong một ứng dụng'],e:'Khi build, Unity bỏ đi code mà nó không thấy ai dùng. Class này chỉ được tạo bằng tên lúc đang chạy (reflection), nên Unity không thấy và cắt luôn constructor. Trong Editor không có bước cắt này nên vẫn chạy.\nThêm `[Preserve]` hoặc khai báo trong `link.xml`. Rất hay gặp với thư viện đọc JSON.'},
{id:'u4',q:'Build Android báo lỗi "The type or namespace name UnityEditor could not be found". Sửa thế nào?',c:R`using UnityEditor;

public class Spawner : MonoBehaviour { }`,a:['Đưa code Editor vào thư mục Editor hoặc #if UNITY_EDITOR','Cài thêm module Android Build Support trong Unity Hub','Đổi Scripting Backend từ IL2CPP sang Mono rồi build','Thêm UnityEditor.dll vào thư mục Assets/Plugins/Android'],e:'`UnityEditor` là bộ công cụ của phần mềm Unity, không đi theo game ra điện thoại. Script nào của game nhắc tới nó thì build sẽ hỏng.\nRất nhiều khi dòng `using UnityEditor;` là do IDE tự thêm và không ai dùng. Khi đó chỉ cần xoá đi.'},
{id:'u5',q:'Game chạy đúng 30 FPS trên máy Android mạnh, Profiler cho thấy CPU rất rảnh. Nghi gì?',a:['Chưa đặt Application.targetFrameRate','Texture chưa được nén theo chuẩn ASTC','Có quá nhiều object đang bật trong scene','GC phải dọn rác liên tục ở mỗi frame'],e:'CPU rảnh mà vẫn đúng 30 FPS nghĩa là game đang tự chờ, không phải làm không kịp. Trên mobile, Unity mặc định giới hạn 30 để đỡ tốn pin.\nĐặt `Application.targetFrameRate = 60;` lúc mở game. Nếu do nhiều object hay GC thì CPU đã phải bận.'},
{id:'u6',q:'UI đẹp trên máy thiết kế nhưng bé xíu trên máy độ phân giải cao. Kiểm tra gì trước?',a:['Canvas Scaler đã để Scale With Screen Size chưa','Camera chính đã đặt Field of View đủ lớn chưa','Các ảnh UI đã được gộp vào Sprite Atlas chưa','Player Settings đã bật Auto Graphics API chưa'],e:'Chế độ mặc định giữ nguyên số pixel: nút rộng 100 pixel thì trên máy nét gấp ba, nó chỉ còn bé bằng một phần ba.\nĐổi Canvas Scaler sang **Scale With Screen Size**, đặt độ phân giải gốc của bản thiết kế, và chọn Match theo chiều màn hình.'},
{id:'u7',q:'Người chơi chỉnh giờ máy tới ngày mai để nhận quà liên tục. Cách chặn chắc nhất?',a:['Dùng giờ từ server khi phát quà','Lưu giờ cũ vào PlayerPrefs để so','Dùng Time.time thay cho DateTime','Kiểm tra giờ máy trong mỗi Update'],e:'Mọi thứ nằm trên máy người chơi thì họ đều sửa được, kể cả đồng hồ. Chỉ có giờ của server là họ không đụng tới.\nSo với giờ đã lưu chỉ chặn được việc chỉnh lùi, không chặn được chỉnh tới ngày mai. `Time.time` thì chỉ đếm từ lúc mở game.'},
{id:'u8',q:'In ra gì?',c:R`var vi = new System.Globalization.CultureInfo("vi-VN");
var inv = System.Globalization.CultureInfo.InvariantCulture;
Console.WriteLine((1.5).ToString(vi) == (1.5).ToString(inv));`,o:'False',e:'Cùng là số một phẩy năm, tiếng Việt viết "1,5" còn InvariantCulture viết "1.5". Hai chuỗi khác nhau nên ra False.\nFile save ghi trên máy này rồi đọc trên máy khác có thể hỏng vì lý do này. Hãy luôn dùng `InvariantCulture` khi ghi và đọc file.'}
]});
