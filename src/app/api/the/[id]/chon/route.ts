import { z } from "zod";
import { apiHocSinh } from "@/server/api";
import { chonTinhHuong } from "@/server/hoc";

export const POST = (req: Request, { params }: RouteContext<"/api/the/[id]/chon">) => apiHocSinh(async (hs) => {
  const { chon } = z.object({ chon: z.number().int().min(0).max(9) }).parse(await req.json());
  return chonTinhHuong(hs, (await params).id, chon);
});
