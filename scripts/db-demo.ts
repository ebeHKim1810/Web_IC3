import { chay } from "./chung";
import { demo, taoGiaoVien } from "./viec";

void chay(async () => {
  await demo(await taoGiaoVien());
});
