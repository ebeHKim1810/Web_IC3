import { apiHocSinh } from "@/server/api";
import { xemXongBai } from "@/server/hoc";

export const POST = (_: Request, { params }: RouteContext<"/api/bai/[id]/xem">) =>
  apiHocSinh(async (hs) => xemXongBai(hs, (await params).id));
