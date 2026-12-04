import { DemoPage } from "@/components/demo/demo-page";
import { demoBySlug } from "@/lib/catalog";
import { demoMetadata } from "@/lib/page-meta";
import { Northwind } from "./northwind";

const demo = demoBySlug("northwind");
export const metadata = demoMetadata(demo);

export default function NorthwindPage() {
  return (
    <DemoPage demo={demo}>
      <Northwind />
    </DemoPage>
  );
}
