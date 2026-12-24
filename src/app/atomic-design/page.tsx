import { JsonLd } from "@/components/JsonLd";
import { AtomicPage } from "@/components/AtomicPage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/atomic-design");

export default function Route() {
  return <><JsonLd path="/atomic-design" /><AtomicPage /></>;
}
