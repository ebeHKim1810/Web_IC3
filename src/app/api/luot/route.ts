import { z } from "zod";
import { apiHocSinh } from "@/server/api";
import { batDau } from "@/server/hoc";

const zVao = z.object({ loai: z.enum(["luyen-tap", "test"]), noiId: z.string().max(40) });

export const POST = (req: Request) => apiHocSinh(async (hs) => {
  const { loai, noiId } = zVao.parse(await req.json());
  return { id: await batDau(hs, loai, noiId) };
});
