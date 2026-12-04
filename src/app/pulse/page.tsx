import { DemoPage } from "@/components/demo/demo-page";
import { demoBySlug } from "@/lib/catalog";
import { demoMetadata } from "@/lib/page-meta";
import { Pulse } from "./pulse";

const demo = demoBySlug("pulse");
export const metadata = demoMetadata(demo);

export default function PulsePage() {
  return (
    <DemoPage demo={demo}>
      <Pulse />
    </DemoPage>
  );
}
