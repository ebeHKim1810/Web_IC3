import { z } from "zod";
import { LoiHoc } from "./hoc";
import { hocSinhHienTai } from "./phien";
import type { HocSinh } from "./xac-thuc";

const dap = (du: unknown, status = 200) => Response.json(du, { status, headers: { "Cache-Control": "private, no-store" } });

/** Khung chung cho API học sinh: bắt buộc đăng nhập, lỗi trả về lời nhắn tiếng Việt. */
export async function apiHocSinh(viec: (hs: HocSinh) => Promise<unknown>): Promise<Response> {
  try {
    const hs = await hocSinhHienTai();
    if (!hs) return dap({ loi: "Em cần vào lớp trước nhé!" }, 401);
    return dap((await viec(hs)) ?? { ok: true });
  } catch (e) {
    if (e instanceof LoiHoc) return dap({ loi: e.message }, e.ma);
    if (e instanceof z.ZodError || e instanceof SyntaxError) return dap({ loi: "Dữ liệu gửi lên chưa đúng." }, 400);
    console.error(e);
    return dap({ loi: "Có trục trặc nhỏ. Em thử lại nhé!" }, 500);
  }
}
