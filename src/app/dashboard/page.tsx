import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

/** The site with the dashboard panel open over it. */
export default function Route() {
  return <HomePage />;
}
