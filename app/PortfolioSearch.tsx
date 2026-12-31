"use client";

import { Command, defaultFilter } from "cmdk";
import { useContext, useEffect, useRef } from "react";
import { ArrowUpRight, FileText, Folder, Search, X } from "lucide-react";
import {
  enabled,
  matchesProject,
  projectSearchText,
  safeLink,
  type Content,
} from "@/lib/portfolio";
import { DraftPreview, SiteLink } from "./SiteLink";

export default function PortfolioSearch({
  data,
  onClose,
}: {
  data: Content;
  onClose: () => void;
}) {
  const { settings: s, lists: l } = data;
  const preview = useContext(DraftPreview);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus({ preventScroll: true });
  }, []);
  const pages = [
    { title: s.homeLabel, link: "/" },
    ...l.navigation,
    { title: s.resumeLabel, link: "/resume" },
    { title: s.contactLabel, link: "/contact" },
    { title: s.toolsLabel, link: "/uses" },
  ].filter(
    (page, i, all) =>
      enabled(s, page.link) &&
      safeLink(page.link) &&
      all.findIndex((p) => p.link === page.link) === i,
  );
  const groups = [
    {
      label: s.pagesLabel,
      icon: ArrowUpRight,
      items: pages.map((p) => ({
        title: p.title,
        link: p.link,
        keywords: p.link === "/resume" ? "resume cv" : "",
      })),
    },
    {
      label: s.allProjects,
      icon: Folder,
      items: l.projects.map((p) => ({
        title: p.title,
        link: "/work/" + p.slug,
        keywords: projectSearchText(p),
      })),
    },
    {
      label: s.blogLabel,
      icon: FileText,
      items: l.posts.map((p) => ({
        title: p.title,
        link: "/blog/" + p.slug,
        keywords: p.tags || "",
      })),
    },
  ];
  function go(link: string) {
    const target = new URL(link, location.href);
    if (preview && target.origin === location.origin)
      target.searchParams.set("preview", "1");
    dialog.current?.close();
    location.assign(target.href);
  }
  return (
    <dialog
      ref={dialog}
      className="portfolioSearch"
      aria-label={s.searchLabel}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <Command
        label={s.searchLabel}
        loop
        filter={(value, query, keywords) =>
          value.includes(" /work/") && keywords?.[0]
            ? Number(matchesProject(keywords[0], query))
            : defaultFilter(value, query, keywords)
        }
      >
        <div className="queryBar">
          <Search size={20} />
          <Command.Input
            placeholder={s.searchLabel}
            aria-label={s.searchLabel}
            autoFocus
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <Command.List>
          <Command.Empty>
            {s.noMatches}{" "}
            <SiteLink href="/work" className="under">
              {s.clearProjectFilters}
            </SiteLink>
          </Command.Empty>
          {groups.map(
            ({ label, icon: Icon, items }) =>
              items.length > 0 && (
                <Command.Group heading={label} key={label}>
                  {items.map((item) => (
                    <Command.Item
                      key={item.link}
                      value={item.title + " " + item.link}
                      keywords={[item.keywords]}
                      onSelect={() => go(item.link)}
                    >
                      <Icon size={16} />
                      {item.title}
                    </Command.Item>
                  ))}
                </Command.Group>
              ),
          )}
        </Command.List>
      </Command>
    </dialog>
  );
}
