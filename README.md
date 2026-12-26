# Ôn tập C# và Unity

Trang web học C# và Unity: hơn 230 câu hỏi có giải thích, lý thuyết kèm ví dụ code, lịch ôn lặp lại ngắt quãng, lộ trình 10 tuần kèm bài thực hành, lịch học, 10 bài sửa bug trong Unity 6 có chấm tự động, bài kiểm tra tính giờ, chế độ phiêu lưu RPG (đấu trùm, săn bug), ghi chú và sổ tay. Không cần cài đặt hay build.

## Dùng thử

Mở `index.html` bằng Chrome, Edge, Firefox hoặc Safari bản mới.

## Bài thực hành trong Unity

Mở thư mục `unity/` bằng Unity Hub (**Add**), dùng Unity 6 bản 6000.3.27f2. Bảng bài tập tự hiện ra, hoặc mở ở menu **Phòng tập**. Với mỗi bài: **Chơi thử** để thấy lỗi, **Mở code** để sửa, **Chấm bài** để kiểm tra. Đạt hết thì nhập mã hoàn thành vào mục **Unity** trên web.

- Bài bạn đang làm nằm ở `unity/Assets/BaiTap/Bai/`. Git bỏ qua thư mục này, nên `git pull` không ghi đè bài của bạn.
- `unity/De/` là đề gốc và bài chấm, `unity/DapAn/` là code đã sửa.
- Tên bài, triệu chứng, gợi ý nằm ở `data/lab.js`. Sửa xong thì chạy `node tools/lab.js`.
- Chấm cả 10 bài bằng dòng lệnh, kết quả ở `unity/Logs/ket-qua.txt`: `Unity.exe -batchmode -projectPath unity -executeMethod PhongTap.Lab.BatchGrade`

## Đưa lên web bằng GitHub Pages

Vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`. Sau vài phút trang có ở `https://<tên-github>.github.io/<tên-repo>/`. Với tài khoản miễn phí, repo phải ở chế độ public.

## Tiến độ học lưu ở đâu

Tiến độ nằm trong trình duyệt của từng người, không nằm trong repo. Muốn học tiếp trên máy khác, vào trang **Đồng bộ**:

- **Qua GitHub Gist:** tạo token chỉ có quyền `gist` rồi dán vào từng máy. Tiến độ từ các máy được gộp lại, câu nào trả lời sau thì lấy kết quả đó.
- **Qua file:** xuất file ở máy này, nhập ở máy kia.

Không commit token hoặc file tiến độ vào repo.

## Thêm câu hỏi

Mỗi chủ đề là một file trong `data/`. Thêm một mục vào `qs`:

```js
// Gõ đáp án
{id:'r14', q:'Đoạn này in ra gì?', c:R`Console.WriteLine(1 + 1);`, o:'2', e:'Giải thích.'},
// Trắc nghiệm: đáp án ĐẦU TIÊN là đáp án đúng, trang sẽ tự xáo
{id:'r15', q:'Câu hỏi?', a:['Đúng','Sai 1','Sai 2','Sai 3'], e:'Giải thích, dùng `code` được.'},
```

- `id` không được trùng, và **không đổi `id` của câu đã có** vì tiến độ lưu theo `id`.
- Bài săn bug nằm ở `data/hunt.js`, đánh dấu dòng lỗi bằng `//!` ở cuối dòng.
- Lý thuyết nằm ở `data/theory.js`: `s` là ví dụ đời thường mở đầu, mỗi ý trong `th` là `['kết luận', 'giải thích', code nếu cần]`. Viết cho người mới gặp khái niệm lần đầu.
- Ví dụ sửa code nằm ở `ex`: `{n:'Tên', bad:R`...`, good:R`...`, e:'Giải thích'}`, `bad` có thể bỏ.
- Viết các đáp án nhiễu dài tương đương đáp án đúng, `check.js` sẽ báo nếu lệch nhiều.
- Giải thích (`e`) viết cho người vừa trả lời sai: đi từng bước, nói vì sao dễ nhầm, rồi cách sửa. Dùng `\n` để xuống đoạn.
- `strict:true` nếu đáp án phân biệt chữ hoa và chữ thường.
- Chủ đề mới: tạo file trong `data/`, thêm thẻ `<script>` vào `index.html` tên chủ đề vào `data/plan.js`, lý thuyết vào `data/theory.js`.

Trước khi push (cần Node.js), cập nhật mã phiên bản rồi kiểm tra:

```
node tools/format.js   # xuống dòng code C# trong dữ liệu
node tools/lab.js      # chép tên bài Unity sang project
node tools/stamp.js
node tools/check.js
node --test tools/test.js
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `data/` | Lý thuyết, câu hỏi, lộ trình |
| `unity/` | Project Unity 6 cho bài thực hành |
| `js/core.js` | Lịch ôn, gộp dữ liệu |
| `js/sync.js` | Đồng bộ qua Gist |
| `js/app.js` | Giao diện |
| `js/rpg.js` | Nhân vật, đấu trùm, săn bug |
| `js/world.js`, `js/sprites.js` | Bản đồ, sân đấu, hình pixel (đều vẽ bằng code) |
| `css/game.css` | Giao diện game toàn màn hình (nạp sau `style.css`) |
| `js/audio.js` | Nhạc nền và hiệu ứng, tạo bằng code |
| `fonts/` | Font VT323, giấy phép SIL OFL |
| `tools/` | Kiểm tra dữ liệu và test |
