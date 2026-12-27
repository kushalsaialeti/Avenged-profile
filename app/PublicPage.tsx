import { notFound } from "next/navigation";
import { auth } from "@/lib/admin";
import { current } from "@/lib/server";
import { publicContent, enabled, safeLink } from "@/lib/portfolio";
import Portfolio from "./Portfolio";

type Section =
  | ""
  | "about"
  | "work"
  | "services"
  | "contact"
  | "resume"
  | "blog"
  | "uses";
type Props = {
  params: Promise<{ slug?: string }>;
  searchParams: Promise<{ preview?: string; service?: string | string[] }>;
};

// Resolve one version per request. Public metadata must never reveal a draft title.
export function portfolioPage(section: Section) {
  async function generateMetadata({ params, searchParams }: Props) {
    const { slug } = await params;
    const { settings: s, lists: l } = publicContent((await current()).content);
    const item =
      slug &&
      (section === "work" ? l.projects : l.posts).find(
        (row) => row.slug === slug,
      );
    const label =
      (item && (item.seoTitle || item.title)) ||
      s[section + "SeoTitle"] ||
      section.charAt(0).toUpperCase() + section.slice(1);
    const title = section ? label + " · " + s.brand : s.seoTitle;
    const description =
      (item && (item.description || item.summary)) ||
      s[section + "SeoDescription"] ||
      s.description;
    const origin = process.env.APP_ORIGIN?.replace(/\/$/, "");
    const path = "/" + section + (slug ? "/" + slug : "");
    return {
      title,
      description,
      icons: { icon: safeLink(s.favicon) || "/favicon.svg" },
      openGraph: { title, description, type: "website" },
      alternates: origin ? { canonical: origin + path } : undefined,
      robots: (await searchParams).preview
        ? { index: false, follow: false }
        : undefined,
    };
  }
  async function Page({ params, searchParams }: Props) {
    const { slug } = await params;
    const query = await searchParams;
    const preview = query.preview === "1" && (await auth()) === "owner";
    const initial =
      typeof query.service === "string" ? query.service.slice(0, 135) : "";
    const data = publicContent((await current(preview)).content);
    if (!enabled(data.settings, "/" + section)) notFound();
    if (
      slug &&
      !(section === "work" ? data.lists.projects : data.lists.posts).some(
        (row) => row.slug === slug,
      )
    )
      notFound();
    return (
      <Portfolio
        connected={Boolean(process.env.DATABASE_URL)}
        initial={initial}
        data={data}
        path={section + (slug ? "/" + slug : "")}
        preview={preview}
      />
    );
  }
  return { Page, generateMetadata };
}
