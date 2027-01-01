import { z } from "zod";
import { zTraLoi } from "@/lib/noi-dung/schema";
import { apiHocSinh } from "@/server/api";
import { traLoi } from "@/server/hoc";

const zVao = z.object({ thuTu: z.number().int().min(0).max(200), traLoi: zTraLoi });

export const POST = (req: Request, { params }: RouteContext<"/api/luot/[id]/tra-loi">) => apiHocSinh(async (hs) => {
  const v = zVao.parse(await req.json());
  return traLoi(hs, (await params).id, v.thuTu, v.traLoi);
});
