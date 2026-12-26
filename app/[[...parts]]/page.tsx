import { auth, current } from "@/lib/server";
import { publicContent } from "@/lib/portfolio";
import Portfolio from "../Portfolio";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ parts?: string[] }>;
  searchParams: Promise<{ preview?: string; service?: string | string[] }>;
};
export async function generateMetadata({ params }: Props) {
  const [key, slug] = (await params).parts || [];
  const { settings: s, lists: l } = publicContent((await current()).content);
  const item = (key === "work" ? l.projects : l.posts).find(
    (r) => slug && r.slug === slug,
  );
  const title =
    item?.seoTitle ||
    (key
      ? (item?.title || key.charAt(0).toUpperCase() + key.slice(1)) +
        " · " +
        s.brand
      : s.seoTitle);
  return {
    title,
    description: item?.description || item?.summary || s.description,
  };
}
export default async function Page({ params, searchParams }: Props) {
  const parts = (await params).parts || [];
  const query = await searchParams;
  const preview = query.preview === "1" && (await auth()) === "owner";
  const initial =
    typeof query.service === "string" ? query.service.slice(0, 135) : "";
  const data = publicContent((await current(preview)).content);
  const [key, slug] = parts;
  if (
    parts.length > 2 ||
    (key &&
      ![
        "about",
        "work",
        "services",
        "contact",
        "resume",
        "blog",
        "lab",
        "uses",
      ].includes(key)) ||
    (slug &&
      !(
        key === "work"
          ? data.lists.projects
          : key === "blog"
            ? data.lists.posts
            : []
      ).some((r) => r.slug === slug))
  )
    notFound();
  return (
    <Portfolio
      initial={initial}
      data={data}
      path={parts.join("/")}
      preview={preview}
    />
  );
}
