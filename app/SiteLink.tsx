"use client";
import { createContext, useContext, type ComponentProps } from "react";

export const DraftPreview = createContext(false);

// Cross-document View Transitions use native links. Preserve draft mode across
// CMS navigation, including links rendered later by search or a card switch.
export function SiteLink({ href, ...props }: ComponentProps<"a">) {
  const draft = useContext(DraftPreview);
  if (
    draft &&
    href?.startsWith("/") &&
    !href.startsWith("//") &&
    !href.startsWith("/api/")
  ) {
    const url = new URL(href, "https://preview.invalid");
    url.searchParams.set("preview", "1");
    href = url.pathname + url.search + url.hash;
  }
  return <a {...props} href={href} />;
}
