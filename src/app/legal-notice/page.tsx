import { JsonLd } from "@/components/JsonLd";
import { TextPage } from "@/components/TextPage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/legal-notice");

export default function Route() {
  return <><JsonLd path="/legal-notice" /><TextPage kind="legal" /></>;
}
