import { BaiHoc } from "@/components/bai-hoc";
import { trangBai } from "@/server/hoc";
import { canHocSinh } from "@/server/phien";
import { hoacVe } from "@/server/trang";

export default async function TrangBai({ params }: PageProps<"/hoc/bai/[bai]">) {
  const hs = await canHocSinh();
  const d = await hoacVe(trangBai(hs, (await params).bai), "/hoc");
  return <BaiHoc key={d.bai.id} bai={d.bai} the={d.the} nhanVat={d.dao.nhanVat} coLuyenTap={d.coLuyenTap} veDao={`/hoc/${d.dao.level}/${d.dao.id}`} />;
}
