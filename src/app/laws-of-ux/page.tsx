import { JsonLd } from "@/components/JsonLd";
import { LawsPage } from "@/components/LawsPage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/laws-of-ux");

export default function Route() {
  return <><JsonLd path="/laws-of-ux" /><LawsPage /></>;
}
