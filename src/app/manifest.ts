import type { MetadataRoute } from "next";
import { defaultContent } from "@/content/default";

/** Name, icon and colours when someone adds the site to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  const { name } = defaultContent.site;
  return {
    name, short_name: name, start_url: "/", display: "browser", background_color: "#ffffff", theme_color: "#ffffff",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
