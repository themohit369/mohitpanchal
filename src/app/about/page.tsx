import { JsonLd } from "@/components/JsonLd";
import { AboutPage } from "@/components/AboutPage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/about");

export default function Route() {
  return <><JsonLd path="/about" /><AboutPage /></>;
}
