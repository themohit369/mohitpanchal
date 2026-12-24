import { structuredData } from "@/lib/seo";

export async function JsonLd({ path }: { path: string }) {
  const json = JSON.stringify(await structuredData(path)).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
