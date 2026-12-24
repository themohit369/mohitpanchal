import { JsonLd } from "@/components/JsonLd";
import { HomePage } from "@/components/HomePage";
import { metadataFor } from "@/lib/seo";

export const generateMetadata = () => metadataFor("/");

export default function Route() {
  return <><JsonLd path="/" /><HomePage /></>;
}
