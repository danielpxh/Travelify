import { BrandLoader } from "@/components/brand/BrandLoader";

// Shown automatically by Next.js during route-segment navigation and while
// server components in a route are still streaming. Gives users a branded
// "page is loading" indicator across the whole app.
export default function Loading() {
  return <BrandLoader label="Loading your adventure…" />;
}
