/** Chuẩn bị lần đầu: tạo .env.local, database, nội dung và dữ liệu demo. Chạy lại nhiều lần được. */
import { existsSync, writeFileSync } from "node:fs";
import { chay } from "./chung";
import { taoChuoi, taoPin } from "../src/server/ma-hoa";
import { demo, seed, taoGiaoVien } from "./viec";

if (!existsSync(".env.local")) {
  writeFileSync(".env.local", `# File riêng trên máy này, KHÔNG gửi cho người khác, KHÔNG commit.
# Tạo tự động bởi "npm run caidat". Đổi mật khẩu rồi chạy: npm run admin:create

# ===== GIÁO VIÊN: http://localhost:3000/giao-vien =====
ADMIN_EMAIL=giaovien@example.com
ADMIN_PASSWORD=${taoChuoi(4)}-${taoChuoi(4)}-${taoChuoi(4)}
ADMIN_TEN="Thầy cô"

# ===== HỌC SINH DEMO: http://localhost:3000/vao-lop =====
DEMO_MA_LOP=${taoChuoi(6)}
# Mã PIN của từng bạn: An, Bình, Chi
DEMO_PIN_AN=${taoPin()}
DEMO_PIN_BINH=${taoPin()}
DEMO_PIN_CHI=${taoPin()}
`, { flag: "wx" });
  console.log("✔ Đã tạo .env.local với mật khẩu và PIN ngẫu nhiên");
  process.loadEnvFile(".env.local");
}

void chay(async () => {
  await seed();
  await demo(await taoGiaoVien());
  console.log("\nXong! Chạy web bằng lệnh: npm run dev\nTài khoản demo nằm trong file .env.local\n");
});
