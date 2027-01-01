# CLAUDE.md – Hướng dẫn dự án Web IC3 (học sinh lớp 5)

Thư mục dự án: `D:\Day_HS\Web_IC3` (máy Windows). Chỉ làm việc trong thư mục này.

Tôi là giáo viên Tin học. Dự án là một website tiếng Việt cho học sinh 10–11 tuổi ôn thi **IC3 GS6 Spark, đủ Level 1, 2, 3**. Word và Excel các em đã học xong nên chỉ cần phần **kiểm tra**, không cần bài lý thuyết.

## 0. Cách làm việc

1. Xem thư mục đang có gì trước. Nếu đã có file, không xóa hay ghi đè khi chưa hỏi tôi.
2. File này là đặc tả chính. Đầu mỗi phiên, đọc `docs/TIEN_DO.md` (nếu có) để biết đang ở giai đoạn nào; cuối mỗi phiên cập nhật file đó. Ghi lệnh chạy và cấu trúc thư mục vào `README.md`.
3. Làm theo các giai đoạn ở mục 10. Trong một giai đoạn thì làm liền mạch, không chờ duyệt kế hoạch. **Hết giai đoạn thì dừng lại**, báo ngắn gọn đã làm gì, cách chạy thử, còn thiếu gì, rồi chờ tôi đồng ý.
4. Chi tiết nhỏ thì tự quyết và ghi vào `docs/DECISIONS.md`. Chỉ hỏi khi lựa chọn ảnh hưởng lớn hoặc khó sửa lại.
5. Commit git cục bộ sau mỗi giai đoạn. Không push, không deploy, không tạo tài khoản dịch vụ khi tôi chưa yêu cầu.
6. Không ghi mật khẩu hay khóa bí mật vào code. Dùng `.env.local` (đã gitignore) và có `.env.example`.
7. Trả lời tôi bằng tiếng Việt. Toàn bộ chữ trên web là tiếng Việt có dấu.

## 1. Nguyên tắc sản phẩm

- Ít chữ, nhiều hình, chạm là có phản hồi, học như chơi game.
- Mỗi màn hình chỉ có 1 hình lớn và 1–2 câu ngắn (mỗi câu tối đa khoảng 20 từ).
- Dùng tốt trên laptop, tablet và điện thoại (rộng từ 360px).
- Nội dung đúng quan trọng hơn hiệu ứng đẹp.

## 2. Công nghệ

- Next.js (App Router, bản ổn định mới nhất), TypeScript strict, Tailwind CSS.
- PostgreSQL với Drizzle ORM. Production dùng Neon. Khi chưa có `DATABASE_URL`, chạy cục bộ bằng PGlite để tôi dùng thử được ngay.
- Lưu file qua một lớp `storage` chung: cục bộ dùng thư mục `storage/` (ngoài `public/`), production dùng Cloudflare R2.
- Kéo–thả: thư viện hỗ trợ cả chuột, cảm ứng và bàn phím (ví dụ dnd-kit).
- Kiểm thử: Vitest cho logic, Playwright cho luồng chính. Playwright cũng dùng để xuất PDF.
- Mục tiêu deploy: Vercel. Không ghi file vào ổ đĩa của server khi chạy production.

## 3. Giao diện

- Màu pastel: hồng chủ đạo, kèm vàng kem, xanh mint, tím nhạt. Chữ màu đậm, độ tương phản tối thiểu 4.5:1.
- Font Nunito hoặc Quicksand, có bộ ký tự tiếng Việt. Chữ nội dung tối thiểu 18px.
- Nút lớn (tối thiểu 48×48px), bo tròn, nảy nhẹ khi bấm. Tôn trọng `prefers-reduced-motion`.
- **Dàn nhân vật dễ thương:** xem mục 3.1.
- Hình minh họa: tự vẽ SVG đồng bộ phong cách. Không sao chép logo thương hiệu; dùng biểu tượng chung. Mọi hình có alt text, trừ khi alt làm lộ đáp án.
- Đúng/sai phải có cả biểu tượng và chữ, không chỉ dựa vào màu.
- Có nút bật/tắt âm thanh. Có nút đọc to bằng Web Speech API; ẩn nút nếu máy không có giọng tiếng Việt.

### 3.1 Dàn nhân vật

Tám nhân vật gốc, vẽ bằng SVG cùng một phong cách: đầu to, thân nhỏ, má hồng, nét viền mềm, màu pastel. Mỗi đảo có một bạn dẫn đường:

| Nơi xuất hiện | Nhân vật | Nét riêng |
|---|---|---|
| Trang chủ + Đảo 1 Công nghệ | **Bíp** – mèo robot | Ăng-ten phát sáng, bụng là màn hình nhỏ |
| Đảo 2 Công dân số | **Bơ** – capybara | Điềm tĩnh, đội quả bơ, đeo nơ |
| Đảo 3 Thông tin | **Soi** – cú mèo | Cầm kính lúp, áo thám tử |
| Đảo 4 Tạo nội dung | **Mực** – bạch tuộc | Mỗi tay một cây bút, cọ |
| Đảo 5 Giao tiếp | **Líu Lo** – vẹt | Đeo túi thư |
| Đảo 6 Cộng tác | **Mật** – ong | Ôm miếng ghép hình |
| Đảo 7 An toàn | **Khiên** – rùa | Mai là chiếc khiên có ổ khóa |
| Đảo Thi thử | **Bông** – kỳ giông axolotl | Băng đô "Cố lên!" |

- Mỗi nhân vật có 4 trạng thái: `chao`, `goi-y`, `vui`, `dong-vien`, có chuyển động nhẹ (chớp mắt, nhún, vỗ tay).
- Mỗi bạn có giọng nói riêng, lời thoại tối đa 15 từ. Mỗi trạng thái có ít nhất 5 câu để không lặp. Khi học sinh sai: luôn động viên, không chê.
- Học sinh chọn một trong 8 bạn làm avatar. Đạt 100% một đảo thì nhận sticker của bạn ở đảo đó trong "Sổ sticker".
- Nhân vật không được che nội dung hay nút bấm. Khi làm bài test và thi thử, nhân vật đứng yên, không gợi ý.
- **Đổi được ảnh nhân vật:** khai báo nhân vật trong `content/nhan-vat.json` (tên, đảo, lời thoại, đường dẫn 4 ảnh). Trang Admin có mục "Nhân vật" để giáo viên tải ảnh của mình lên (PNG/WebP nền trong suốt, GIF; tối đa 2MB) thay cho từng trạng thái, đổi tên và khôi phục mặc định. Thiếu ảnh trạng thái nào thì dùng ảnh `chao`. Không tự tải ảnh từ Internet.

## 4. Người dùng và đăng nhập

**Học sinh:** nhập mã lớp → chọn tên gọi + avatar → nhập PIN 4 số. Không dùng email. Chỉ lưu tên gọi, lớp, avatar và kết quả học; không thu thập ngày sinh, địa chỉ, số điện thoại, ảnh.

**Giáo viên (Admin):** email + mật khẩu. Tài khoản đầu tiên tạo bằng lệnh đọc từ biến môi trường.

**Bảo mật bắt buộc:**
- Băm PIN và mật khẩu; cookie phiên httpOnly; giới hạn số lần nhập sai theo cả học sinh và IP.
- Kiểm tra quyền **ở server** cho mọi trang, API và file. Học sinh chỉ xem được dữ liệu của mình.
- Chấm điểm ở server. Không gửi đáp án đúng xuống trình duyệt trước khi học sinh trả lời (luyện tập) hoặc nộp bài (kiểm tra, thi thử).
- Giáo viên đặt lại được PIN cho học sinh.

## 5. Khu vực học sinh

### 5.1 Chọn Level và bản đồ
- Ba thẻ Level: **Level 1 – Khám phá**, **Level 2 – Thực hành**, **Level 3 – Nâng cao**. Giáo viên quyết định lớp được mở Level nào; mặc định mở Level 1.
- Mỗi Level có bản đồ 7 đảo (mục 8) và **Đảo Thi thử**. Hiện % hoàn thành từng đảo.
- Mở khóa lần lượt: đạt từ 70% bài test cuối đảo thì mở đảo kế tiếp; đạt cả 7 đảo thì mở Thi thử. Giáo viên có thể tắt khóa.

### 5.2 Mỗi đảo
1. **Học:** 3–5 bài ngắn, mỗi bài 5–6 thẻ. Loại thẻ: khái niệm, thẻ lật, chạm khám phá (hotspot), so sánh 2 cột, tình huống.
2. **Luyện tập:** 8 câu sau mỗi bài. Sai thì hiện gợi ý và được thử lại; sai 2 lần thì hiện đáp án và giải thích.
3. **Test cuối đảo:** 15 câu, chỉ hiện đáp án sau khi nộp.
4. **Tải PDF** để in.

### 5.3 Các dạng câu hỏi
- Chọn một đáp án (có thể bằng hình)
- Chọn nhiều đáp án (đề ghi rõ cần chọn mấy đáp án)
- Có/Không hoặc Đúng/Sai (một câu có thể gồm nhiều nhận định)
- Kéo–thả phân loại
- Kéo–thả sắp xếp thứ tự
- Nối cặp
- Nhập đáp án ngắn (bỏ qua hoa/thường và khoảng trắng thừa; chấp nhận nhiều đáp án đúng)
- Bấm đúng vùng trên hình

Câu kéo–thả, nối cặp và bấm vùng phải làm được bằng cách "chạm để chọn, chạm để đặt" và bằng bàn phím.

### 5.4 Thi thử
- Mặc định 50 phút, thang 1000, đạt từ 700. Số câu: Level 1 = 31, Level 2 = 36, Level 3 = 42. **Giáo viên sửa được tất cả các số này**, vì cấu trúc đề thật có thể thay đổi.
- Lấy câu ngẫu nhiên từ ngân hàng của Level đó, chia tương đối đều cho 7 đảo; trộn câu và trộn đáp án.
- Có đồng hồ, thanh chuyển câu, đánh dấu câu xem lại, xác nhận khi nộp. Giờ kết thúc do server giữ; tải lại trang không mất bài; hết giờ tự nộp.
- Không gợi ý, không hiệu ứng đúng/sai trong lúc thi.
- Điểm = làm tròn(số câu đúng ÷ tổng số câu × 1000). Ghi rõ đây là **điểm ước lượng**, không phải cách chấm chính thức.
- Kết quả: điểm, % theo từng đảo, xem lại câu sai kèm giải thích, gợi ý đảo nên ôn.

### 5.5 Ôn câu sai
Câu trả lời sai vào "Hộp ôn lại" và xuất hiện lại sau 1, 3, 7 ngày. Trả lời đúng thì sang mốc tiếp theo, sai thì về mốc 1 ngày. Trang chủ hiện "Hôm nay em có N câu cần ôn".

### 5.6 Test Word và Excel
Mục riêng "Kiểm tra Word" và "Kiểm tra Excel", không cần mở khóa. Mỗi mục có ngân hàng 30 câu, mỗi lượt lấy 15 câu. Dùng các dạng câu ở 5.3, nhất là bấm đúng vùng trên **hình giao diện tự vẽ** (nút B, căn giữa, ô B2...). Không làm trình giả lập Word/Excel.
- Word: định dạng chữ, căn lề, chèn ảnh/bảng, lưu, in, phím tắt.
- Excel: ô, hàng, cột, địa chỉ ô, nhập dữ liệu, SUM, AVERAGE, MAX, MIN, sắp xếp, biểu đồ.

### 5.7 Điểm thưởng
- Hoàn thành một bài học lần đầu: +10 sao. Test cuối đảo: +20 sao khi đạt lần đầu, +10 sao khi đạt 100% lần đầu. Học lại không cộng thêm.
- Huy hiệu cho mỗi đảo đạt 100% và mỗi lần đầu đạt Thi thử ở từng Level.
- Giáo viên trừ sao khi học sinh đổi quà ngoài đời, có lưu lịch sử.
- Không xếp hạng công khai giữa các học sinh.

## 6. Khu vực giáo viên

1. **Lớp học:** tạo lớp, mã lớp, thêm học sinh (từng em hoặc dán danh sách), đặt lại PIN, bật/tắt Level, đảo, bài test và khóa tuần tự.
2. **Tổng quan:** % hoàn thành theo đảo và Level, điểm qua các lần thi, lần học gần nhất.
3. **Chi tiết học sinh:** lịch sử làm bài (ngày, thời lượng, điểm), từng câu trả lời, số sao.
4. **Câu hay sai:** lọc theo lớp/học sinh/Level/đảo/kỹ năng. Hiện tỉ lệ sai, số lượt làm và đáp án sai hay chọn nhất. Có nút "Chiếu câu này" để giảng lại toàn màn hình.
5. **Ngân hàng câu hỏi và bài học:** thêm, sửa, xem trước, nhân bản, ẩn; tải ảnh lên (PNG/JPG/WebP, tối đa 2MB); nhập/xuất Excel `.xlsx` có file mẫu và báo lỗi theo từng dòng.
6. **Duyệt nội dung:** mỗi bài học và câu hỏi có trạng thái `Nháp` / `Đã duyệt`. **Học sinh chỉ thấy nội dung đã duyệt.** Giáo viên duyệt từng mục hoặc duyệt cả đảo.
7. **Kho PDF:** tải mọi file, gồm cả đáp án.
8. **Cài đặt thi thử** theo từng Level.
9. **Nhân vật:** đổi ảnh, tên và lời thoại (mục 3.1).

Sửa câu hỏi không được làm thay đổi kết quả cũ: mỗi lượt làm bài lưu bản chụp của câu hỏi tại thời điểm đó.

## 7. PDF để in

Mỗi đảo của mỗi Level có 3 file A4 dọc:

| File | Nội dung | Quyền tải |
|---|---|---|
| Lý thuyết (1–2 trang) | Hình, từ khóa, khung "Ghi nhớ" | Học sinh + giáo viên |
| Phiếu bài tập (1–2 trang) | Nối, điền, khoanh, xử lý tình huống; có chỗ ghi tên, lớp | Học sinh + giáo viên |
| Đáp án | Lời giải và lỗi hay gặp | **Chỉ giáo viên** |

- Có bản gộp cả 7 đảo cho mỗi Level, riêng cho từng loại file.
- Tạo từ cùng dữ liệu với web: trang HTML in riêng → lệnh `npm run pdf` dùng Playwright xuất PDF → đưa vào `storage`. Chạy lệnh này trên máy tôi, không chạy trên Vercel.
- Nếu nội dung đã sửa sau lần xuất gần nhất, trang Admin báo "PDF cần tạo lại".
- Chữ tối thiểu 12pt, lề 15mm, nhúng font tiếng Việt, rõ khi in đen trắng, không cắt đôi bài tập qua 2 trang.
- File đáp án không đặt trong `public/`, phải tải qua route có kiểm tra quyền.

## 8. Nội dung: 7 đảo × 3 Level

Khung này dựa trên 7 lĩnh vực của chuẩn IC3 GS6, đã giản lược cho lớp 5. Đây **không phải** đề cương chính thức của bản Spark. Hãy để nội dung dễ thêm bớt; không viết trên web rằng đây là nội dung hay đề thi chính thức.

### Đảo 1 – Công nghệ cơ bản
- **L1:** các loại máy tính; thiết bị nhập, xuất; cáp và cổng kết nối; phần cứng và phần mềm; CPU, RAM, bộ nhớ lưu trữ; hệ điều hành máy tính và điện thoại; trình duyệt; Wi-Fi, mạng, router; kiểm tra khi mất mạng.
- **L2:** chỉnh cài đặt thiết bị và trình duyệt; lịch điện tử; đám mây; tự động sửa và tự động điền; âm thanh, độ sáng; máy in laser và phun mực, máy in mặc định.
- **L3:** chọn thiết bị, phần mềm theo nhu cầu; đọc yêu cầu cấu hình; các bước xử lý sự cố; giấy phép và phiên bản phần mềm; ứng dụng mặc định.

### Đảo 2 – Công dân số
- **L1:** danh tính số; dấu chân số; giữ hình ảnh tốt trên mạng; xử lý khi gặp nội dung hoặc hành vi xấu.
- **L2:** phân biệt danh tính cá nhân và ở trường; quản lý nhiều tài khoản; lịch sự trên mạng; chọn lúc gửi tin; tôn trọng khác biệt văn hóa; tìm trợ giúp.
- **L3:** bảo vệ quyền riêng tư; không dùng hay chia sẻ mật khẩu, thông tin của người khác; báo cáo hành vi nguy hiểm một cách có trách nhiệm.

### Đảo 3 – Quản lý thông tin
- **L1:** chọn từ khóa; thu hẹp kết quả; tìm trong tài liệu (Ctrl+F); biết nội dung nào có bản quyền hoặc giấy phép.
- **L2:** lọc kết quả; kiểm tra độ chính xác, độ tin cậy, mức liên quan, thiên lệch; cách thu thập dữ liệu; điền biểu mẫu trực tuyến.
- **L3:** viết câu tìm kiếm hiệu quả với dấu ngoặc kép, AND, OR, NOT; so sánh nhiều nguồn; nhận ra quan điểm của trang web.

### Đảo 4 – Tạo nội dung
- **L1:** tạo văn bản và bài trình chiếu đơn giản; ghi nguồn; lưu và sao lưu; in cơ bản.
- **L2:** tổ chức tệp, thư mục; nén tệp; tệp chỉ đọc; đặt mật khẩu cho tệp; phiên bản tệp; phím tắt; sửa ảnh cơ bản; chọn định dạng tệp; bảng tính cơ bản.
- **L3:** chọn biểu đồ phù hợp; sơ đồ các bước; ảnh, âm thanh, video; thiết kế dễ đọc (tương phản, cỡ chữ, alt text); quyền tác giả; thử nghiệm và cải tiến sản phẩm.

### Đảo 5 – Giao tiếp
- **L1:** các cách giao tiếp số (email, chat, gọi video); thể hiện ý rõ ràng, lịch sự.
- **L2:** chọn kênh phù hợp; viết email (To, Cc, Bcc, tiêu đề, đính kèm); tham gia cộng đồng; thanh toán số; mua hàng trong ứng dụng và rủi ro; phát trực tuyến.
- **L3:** làm rõ tin nhắn dễ hiểu lầm; điều chỉnh lời nhắn theo người nhận; trao đổi để tìm ra vấn đề.

### Đảo 6 – Cộng tác
- **L1:** làm việc nhóm trực tuyến là gì; phép lịch sự khi làm nhóm.
- **L2:** công cụ cộng tác; quyền xem, nhận xét, sửa; cùng sửa một lúc và sửa khác lúc; góp ý cho bạn; quy tắc họp video.
- **L3:** chia việc; giải quyết vấn đề trong nhóm; đóng góp tích cực cho dự án.

### Đảo 7 – An toàn và bảo mật
- **L1:** virus, lừa đảo, thư rác; mật khẩu mạnh; khóa và cập nhật thiết bị; ứng dụng thu thập dữ liệu (vị trí, camera, micro); tư thế ngồi và nghỉ mắt.
- **L2:** người giả danh trên mạng; nỗi sợ bỏ lỡ (FOMO); hậu quả của bài đăng xấu; USB lạ; mã hóa; khi nào chặn camera; bảo vệ tệp.
- **L3:** xác thực nhiều lớp; quét virus; xóa dữ liệu trước khi cho hoặc bán thiết bị; ảnh hưởng của thiết bị số tới cơ thể và môi trường, rác thải điện tử.

### Số lượng cho mỗi đảo của mỗi Level
- 3–5 bài học, mỗi bài 5–6 thẻ, kèm 8 câu luyện tập.
- 15 câu test riêng, không trùng câu luyện tập.
- Mỗi đảo có ít nhất 5 dạng câu hỏi khác nhau.

### Quy tắc soạn nội dung
- Tự soạn hoàn toàn. Không chép từ đề thi thật, GMetrix, giáo trình hay web luyện thi.
- Từ ngữ hợp lớp 5; thuật ngữ tiếng Anh kèm giải nghĩa, ví dụ "router (bộ định tuyến)".
- Mỗi câu chỉ có một cách hiểu, mỗi đáp án sai phải hợp lý. Không đặt đáp án đúng dài hơn hẳn. Tránh "tất cả các đáp án trên".
- Mỗi câu có: Level, đảo, kỹ năng, độ khó (1–3), gợi ý và giải thích 1–2 câu. Gợi ý không được nói thẳng đáp án.
- Chủ đề người lạ, bắt nạt, lừa đảo: viết nhẹ nhàng, không gây sợ, luôn khuyên em kể với bố mẹ hoặc thầy cô.
- Nội dung do AI soạn luôn nhập ở trạng thái `Nháp`. Điểm nào không chắc đúng thì ghi vào `docs/CAN_KIEM_TRA.md`.

## 9. Dữ liệu

Nội dung gốc đặt trong `content/level-{1,2,3}/dao-{1..7}.json`, có schema Zod và lệnh `npm run content:check` để kiểm tra: thiếu trường, đáp án không hợp lệ, trùng ID, trùng câu, thiếu số lượng. Lệnh seed nạp nội dung vào database theo ID ổn định, chạy lại nhiều lần được và **không ghi đè mục tôi đã sửa trên web**. Sau khi nạp, database là nguồn chính cho web và PDF.

Các nhóm bảng cần có: giáo viên, lớp, học sinh, phiên đăng nhập, Level/đảo, bài học, thẻ, câu hỏi, lượt làm bài, câu trả lời, tiến độ, hộp ôn lại, giao dịch sao, huy hiệu, sticker, nhân vật, file PDF, cài đặt.

Lưu giờ theo UTC, hiển thị theo giờ Việt Nam (Asia/Ho_Chi_Minh).

## 10. Các giai đoạn

**Giai đoạn 1 – Một đảo hoàn chỉnh.** Dựng dự án, giao diện, đủ 8 nhân vật, database, đăng nhập học sinh và giáo viên. Làm trọn **Level 1 – Đảo 7**: bài học, luyện tập, test cuối đảo, 3 file PDF, trang duyệt nội dung. Đủ 8 dạng câu hỏi; dạng nào Đảo 7 không cần thì có câu mẫu ở trang xem thử của giáo viên. Có dữ liệu demo: 1 lớp, 3 học sinh.

**Giai đoạn 2 – Quản lý và theo dõi.** Toàn bộ mục 6, hộp ôn câu sai, sao, huy hiệu, sổ sticker.

**Giai đoạn 3 – Đủ Level 1.** Sáu đảo còn lại, Thi thử Level 1, test Word và Excel, PDF gộp.

**Giai đoạn 4 – Level 2.** Nội dung 7 đảo, Thi thử, PDF.

**Giai đoạn 5 – Level 3.** Nội dung 7 đảo, Thi thử, PDF.

**Giai đoạn 6 – Đưa lên mạng.** Viết `docs/DEPLOY.md` từng bước cho Vercel, Neon, R2; kiểm tra bảo mật, tốc độ, hiển thị trên điện thoại; hướng dẫn sao lưu. Chỉ deploy khi tôi đồng ý.

Ở giai đoạn 3–5, soạn từng đảo một. Xong mỗi đảo thì chạy `content:check` và tự đọc lại từng đáp án trước khi sang đảo khác.

## 11. Hoàn thành mỗi giai đoạn khi

- `npm run lint`, `typecheck`, `test`, `build` và `content:check` đều đạt.
- Có test cho: chấm từng dạng câu, tính điểm thi thử, hết giờ, mở khóa, lịch ôn 1–3–7 ngày, không cộng sao hai lần, phân quyền.
- Có test chứng minh học sinh **không** lấy được đáp án trước khi nộp và **không** tải được PDF đáp án.
- Đã mở web thật, chụp màn hình ở 1366×768 và 390×844 để tự kiểm tra; đã mở PDF xem lỗi font và ngắt trang.
- `README.md` có hướng dẫn chạy trên Windows cho người mới.
