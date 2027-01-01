import { LamBai } from "@/components/lam-bai";
import { layLuotChoEm } from "@/server/hoc";
import { canHocSinh } from "@/server/phien";
import { hoacVe } from "@/server/trang";

export default async function TrangLam({ params }: PageProps<"/lam/[luot]">) {
  const hs = await canHocSinh();
  const l = await hoacVe(layLuotChoEm(hs, (await params).luot), "/hoc");
  return <LamBai key={l.id} luot={l} />;
}
