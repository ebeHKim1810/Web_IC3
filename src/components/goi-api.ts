/** Gọi API của chính trang web; lỗi luôn có lời nhắn tiếng Việt. */
export async function goi<T>(url: string, du?: unknown, cach = "POST"): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, cach === "GET" ? { cache: "no-store" } : { method: cach, headers: { "Content-Type": "application/json" }, body: JSON.stringify(du ?? {}) });
  } catch {
    throw new Error("Mất kết nối mạng. Em kiểm tra mạng rồi thử lại nhé!");
  }
  const kq = await r.json().catch(() => null);
  if (!r.ok) {
    // Hết phiên: tải lại để server chuyển về trang đăng nhập.
    if (r.status === 401) window.location.reload();
    throw new Error(kq?.loi ?? "Có trục trặc nhỏ. Em thử lại nhé!");
  }
  return kq as T;
}
