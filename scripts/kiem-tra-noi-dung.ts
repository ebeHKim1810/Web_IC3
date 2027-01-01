import { docFileNoiDung } from "../src/server/noi-dung";
import { nhanVatGoc } from "../src/lib/nhan-vat";

const ds = docFileNoiDung();
let loi = 0;
for (const f of ds) {
  loi += f.loi.length;
  const d = f.dao;
  const tk = d ? ` – ${d.bai.length} bài, ${d.bai.flatMap((b) => b.the).length} thẻ, ${d.bai.flatMap((b) => b.luyenTap).length} câu luyện tập, ${d.test.length} câu test` : "";
  console.log(`${f.loi.length ? "✖" : "✔"} ${f.file}${tk}`);
  f.loi.forEach((l) => console.log(`    ${l}`));
}
for (const n of nhanVatGoc) for (const [tt, ds2] of Object.entries(n.loiThoai)) {
  if (ds2.length < 5) { loi++; console.log(`✖ nhan-vat ${n.id}/${tt}: cần ít nhất 5 câu thoại`); }
  for (const c of ds2) if (c.trim().split(/\s+/).length > 15) { loi++; console.log(`✖ nhan-vat ${n.id}/${tt}: dài hơn 15 từ: ${c}`); }
}
if (!ds.length) { loi++; console.log("✖ Chưa có file nội dung nào"); }
console.log(loi ? `\n${loi} lỗi cần sửa.` : "\nNội dung đạt.");
process.exitCode = loi ? 1 : 0;
