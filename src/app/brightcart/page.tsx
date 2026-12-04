import { DemoPage } from "@/components/demo/demo-page";
import { demoBySlug } from "@/lib/catalog";
import { demoMetadata } from "@/lib/page-meta";
import { Brightcart } from "./brightcart";

const demo = demoBySlug("brightcart");
export const metadata = demoMetadata(demo);

export default function BrightcartPage() {
  return (
    <DemoPage demo={demo}>
      <Brightcart />
    </DemoPage>
  );
}
