import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/CasePage";
import { loadContent, metadataFor } from "@/lib/seo";

interface Props { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => Object.keys((await loadContent()).cases).map((slug) => ({ slug }));
export const generateMetadata = async ({ params }: Props) => metadataFor(`/work/${(await params).slug}`);

export default async function Route({ params }: Props) {
  const { slug } = await params;
  if (!(await loadContent()).cases[slug]) notFound();
  return <><JsonLd path={`/work/${slug}`} /><CasePage slug={slug} /></>;
}
