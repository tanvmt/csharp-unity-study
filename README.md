# Ôn tập C# và Unity

Trang web học C# và Unity: hơn 230 câu hỏi có giải thích, lý thuyết kèm ví dụ code, lịch ôn lặp lại ngắt quãng, lộ trình 10 tuần kèm bài thực hành, lịch học, bài kiểm tra tính giờ, chế độ phiêu lưu RPG (đấu trùm, săn bug), ghi chú và sổ tay. Không cần cài đặt hay build.

## Dùng thử

Mở `index.html` bằng Chrome, Edge, Firefox hoặc Safari bản mới.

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
- Ví dụ code trong lý thuyết nằm ở `ex`: `{n:'Tên', bad:R`...`, good:R`...`, e:'Giải thích'}`, `bad` có thể bỏ.
- Viết các đáp án nhiễu dài tương đương đáp án đúng, `check.js` sẽ báo nếu lệch nhiều.
- `strict:true` nếu đáp án phân biệt chữ hoa và chữ thường.
- Chủ đề mới: tạo file trong `data/`, thêm thẻ `<script>` vào `index.html` và tên chủ đề vào `data/plan.js`.

Trước khi push (cần Node.js), cập nhật mã phiên bản rồi kiểm tra:

```
node tools/format.js   # xuống dòng code C# trong dữ liệu
node tools/stamp.js
node tools/check.js
node --test tools/test.js
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `data/` | Lý thuyết, câu hỏi, lộ trình |
| `js/core.js` | Lịch ôn, gộp dữ liệu |
| `js/sync.js` | Đồng bộ qua Gist |
| `js/app.js` | Giao diện |
| `js/rpg.js` | Nhân vật, đấu trùm, săn bug |
| `js/world.js`, `js/sprites.js` | Bản đồ, sân đấu, hình pixel (đều vẽ bằng code) |
| `css/game.css` | Giao diện game toàn màn hình (nạp sau `style.css`) |
| `js/audio.js` | Nhạc nền và hiệu ứng, tạo bằng code |
| `fonts/` | Font VT323, giấy phép SIL OFL |
| `tools/` | Kiểm tra dữ liệu và test |
