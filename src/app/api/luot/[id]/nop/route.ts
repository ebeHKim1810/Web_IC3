import { apiHocSinh } from "@/server/api";
import { layLuotChoEm, nopTest } from "@/server/hoc";

export const POST = (_: Request, { params }: RouteContext<"/api/luot/[id]/nop">) => apiHocSinh(async (hs) => {
  const { id } = await params;
  await nopTest(hs, id);
  return layLuotChoEm(hs, id);
});
