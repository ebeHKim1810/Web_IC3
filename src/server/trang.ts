import { notFound, redirect } from "next/navigation";
import { LoiHoc } from "./hoc";

/** Đổi lỗi nghiệp vụ thành trang 404 hoặc quay về nơi an toàn. */
export async function hoacVe<T>(viec: Promise<T>, ve: string): Promise<T> {
  try {
    return await viec;
  } catch (e) {
    if (!(e instanceof LoiHoc)) throw e;
    if (e.ma === 404) notFound();
    redirect(ve);
  }
}
