# Đảo Tin học – ôn tập Tin học lớp 5

Website tiếng Việt cho học sinh lớp 5. Hiện xong **Giai đoạn 1**: Level 1 – Đảo 7 (An toàn và bảo mật).

## Chạy lần đầu trên Windows

1. Cài **Node.js 24** từ trang nodejs.org (chọn bản LTS, bấm Next đến hết).
2. Mở thư mục `D:\Day_HS\Web_IC3`, bấm vào thanh địa chỉ, gõ `powershell` rồi Enter.
3. Gõ lần lượt từng lệnh:

```powershell
npm install
npm run caidat
npm run pdf
npm run dev
```

4. Mở trình duyệt vào **http://localhost:3000**. Muốn tắt web: bấm `Ctrl+C` trong cửa sổ PowerShell.

Các lần sau chỉ cần `npm run dev`. Nếu PowerShell báo không cho chạy script, dùng `npm.cmd` thay cho `npm`.

## Tài khoản

Nằm trong file **`.env.local`** (tạo tự động, không đưa lên git): email, mật khẩu giáo viên, mã lớp và PIN của An, Bình, Chi.

- Học sinh: http://localhost:3000/vao-lop
- Giáo viên: http://localhost:3000/giao-vien

Đổi mật khẩu giáo viên: sửa `ADMIN_PASSWORD` trong `.env.local`, tắt web, chạy `npm run admin:create`. Nếu đã đặt lại PIN trên web thì PIN trong `.env.local` không còn đúng.

**Học sinh chỉ thấy nội dung đã duyệt.** Lần đầu, vào *Duyệt nội dung → Đảo 7* để xem và duyệt.

## Các lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy web để dùng thử |
| `npm run build` rồi `npm start` | Chạy bản chính thức, nhanh hơn |
| `npm run caidat` | Chuẩn bị lần đầu; chạy lại được, không mất dữ liệu |
| `npm run content:check` | Kiểm tra lỗi nội dung trong `content/` |
| `npm run db:seed` | Nạp nội dung mới vào database |
| `npm run pdf` | Tạo lại PDF (dùng Edge hoặc Chrome có sẵn) |
| `npm run ve` | Vẽ lại hình SVG |
| `npm run lint`, `typecheck`, `test`, `test:e2e` | Kiểm tra mã (`test:e2e` cần `build` trước) |

Database cục bộ chỉ cho **một chương trình dùng một lúc**: hãy **tắt web trước** khi chạy `caidat`, `db:seed`, `pdf`, `admin:create`. Nếu quên, lệnh sẽ báo và không làm hỏng gì.

**Sao lưu:** tắt web, chép thư mục `data` và `storage` sang nơi khác.

## Cấu trúc

```
content/      Nội dung gốc (bài học, câu hỏi, phiếu), nhân vật, tên đảo
public/       Hình SVG nhân vật và minh họa
src/app/      Các trang và API
src/components/  Giao diện dùng chung (câu hỏi, bài học, âm thanh)
src/lib/      Luật thuần: chấm điểm, mở khóa, lịch ôn, kiểm tra nội dung
src/server/   Database, đăng nhập, học tập, PDF, lưu file
scripts/      Các lệnh chạy tay
drizzle/      Cấu trúc database
tests/        Kiểm thử
docs/         Tiến độ, quyết định, điểm cần kiểm tra
data/, storage/  Dữ liệu và PDF trên máy này (không đưa lên git)
```
