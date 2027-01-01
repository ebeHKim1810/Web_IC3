import { apiHocSinh } from "@/server/api";
import { layLuotChoEm } from "@/server/hoc";

export const GET = (_: Request, { params }: RouteContext<"/api/luot/[id]">) =>
  apiHocSinh(async (hs) => layLuotChoEm(hs, (await params).id));
