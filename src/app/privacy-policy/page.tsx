import { JsonLd } from "@/components/JsonLd";
import { TextPage } from "@/components/TextPage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/privacy-policy");

export default function Route() {
  return <><JsonLd path="/privacy-policy" /><TextPage kind="privacy" /></>;
}
