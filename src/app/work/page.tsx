import { JsonLd } from "@/components/JsonLd";
import { WorkPage } from "@/components/WorkPage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/work");

export default function Route() {
  return <><JsonLd path="/work" /><WorkPage /></>;
}
