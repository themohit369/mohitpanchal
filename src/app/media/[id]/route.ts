import { readDocument } from "@/lib/server-content";

const SAFE = /^(image\/(webp|png|jpeg|gif)|font\/(woff2?|ttf|otf)|application\/pdf)$/;

/** Serves a file uploaded in the dashboard. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return new Response("Not found", { status: 404 });
  const file = await readDocument(`site_media/${id}`, 86400);
  if (!file || !SAFE.test(String(file.type))) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(String(file.data), "base64")), {
    headers: { "Content-Type": String(file.type), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
