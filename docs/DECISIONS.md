# Các quyết định nhỏ

## Nội dung và mở khóa
- **Đảo chưa có nội dung đã duyệt thì hiện "Sắp có" và không chặn đảo sau.** Nhờ vậy Đảo 7 mở được ngay ở Giai đoạn 1. Khi các đảo 1–6 có nội dung, khóa tuần tự tự hoạt động đủ.
- Thi thử chỉ mở khi cả 7 đảo có nội dung và đều đạt.
- Hoàn thành một bài = xem hết thẻ **và** làm xong lượt luyện tập (không cần đúng hết). Lúc đó mới cộng 10 sao.
- % đảo = (số bài xong + test đạt) ÷ (số bài + 1). Đủ 100% thì nhận sticker và huy hiệu.
- Không bắt học hết bài mới được làm test, chỉ nhắc.
- Test chỉ mở khi có từ 5 câu đã duyệt, để ẩn vài câu không làm mất cả bài.
- Nội dung gốc thay đổi rồi seed lại thì mục đó về **Nháp** để duyệt lại. Mục đã sửa trên web được giữ nguyên.
- Câu chỉ đúng khi đúng hoàn toàn, không chia điểm từng phần.
- Làm dở trong 24 giờ thì vào lại đúng lượt đó.

## Bảo mật
- Mã phương án được đổi ngẫu nhiên mỗi lượt, nên thứ tự và mã không để lộ đáp án.
- Phản hồi của thẻ tình huống cũng chỉ gửi sau khi học sinh chọn.
- Sai PIN 5 lần thì học sinh bị khóa 15 phút; đặt lại PIN sẽ mở khóa và thoát mọi phiên cũ. Giới hạn theo IP cao hơn vì cả lớp dùng chung mạng.
- Phiên học sinh 8 giờ, giáo viên 12 giờ.
- Học sinh chỉ tải được PDF khi nội dung đã duyệt hết **và** PDF là bản mới nhất.

## Kỹ thuật
- TypeScript 5.9 và ESLint 9 thay vì bản mới nhất, vì bộ quy tắc của Next.js chắc chắn chạy với hai bản này.
- PGlite có file khóa `data/pglite.lock` để hai chương trình không mở cùng lúc.
- PDF dựng từ HTML bằng cùng mẫu với nút "Xem trang in", không cần bật web.
- Âm thanh tạo bằng Web Audio, không cần file nhạc.
- Phân loại, nối cặp, sắp xếp dùng chung một bộ kéo–thả: kéo, chạm–chạm, hoặc bàn phím.
- Vùng bấm trên hình có thể nhỏ hơn 48px ở điện thoại. Bù lại, web hiện tên vùng đã chọn và chỉ chấm khi bấm "Kiểm tra".
- Tên hiển thị tạm là "Đảo Tin học", tránh gây hiểu nhầm là trang chính thức của IC3.
