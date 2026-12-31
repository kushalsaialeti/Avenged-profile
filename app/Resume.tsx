"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowUpRight, Download, FileText, Share2 } from "lucide-react";
import { resumeFile, slugify, type Row } from "@/lib/portfolio";
import { SiteLink } from "./SiteLink";
import "./resume.css";

const Reader = dynamic(() => import("./ResumeReader"), {
  ssr: false,
  loading: () => <p role="status">Loading PDF…</p>,
});

export default function Resume({ s, preview }: { s: Row; preview: boolean }) {
  const file = resumeFile(s);
  const [notice, announce] = useState("");
  const [busy, wait] = useState(false);
  const [copyLink, showLink] = useState("");
  const title = s.name + " · " + s.resumeLabel;
  async function share() {
    // Share the stable public page, never a signed asset link or draft URL.
    const url = new URL("/resume", location.origin).href;
    announce("");
    if (navigator.share) {
      try {
        await navigator.share({ url, title });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      announce(s.resumeCopied);
    } catch {
      showLink(url);
    }
  }
  async function download() {
    wait(true);
    announce("");
    try {
      const result = await fetch(file, {
        credentials: "omit",
        signal: AbortSignal.timeout(30000),
      });
      if (!result.ok) throw Error();
      const blob = await result.blob();
      if (!(await blob.slice(0, 1024).text()).includes("%PDF-")) throw Error();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (slugify(s.name) || "portfolio") + "-resume.pdf";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      announce(
        "The file couldn’t be downloaded here. Open the PDF to save a copy.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <section className="wrap resumePage">
      <div className="resumeHeading">
        <h1>{s.resumeLabel}</h1>
        {file && (
          <div className="resumeActions">
            <a href={file} target="_blank" rel="noopener noreferrer">
              {s.openResume} <ArrowUpRight size={16} />
            </a>
            {!preview && (
              <button type="button" onClick={share}>
                <Share2 size={16} />
                {s.shareResume}
              </button>
            )}
            <button type="button" disabled={busy} onClick={download}>
              <Download size={16} />
              {s.downloadResume}
            </button>
          </div>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      {copyLink && (
        <input
          aria-label="Copy résumé link"
          value={copyLink}
          readOnly
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      {file ? (
        <Reader file={file} key={file} />
      ) : (
        <div className="resumeMissing">
          <FileText size={52} strokeWidth={1.2} />
          <p>
            {preview
              ? "Choose a résumé PDF in Identity & links, then save the draft."
              : s.resumeEmpty}
          </p>
          {!preview && (
            <SiteLink
              className="btn"
              href={"/contact?service=" + encodeURIComponent(s.requestResume)}
            >
              {s.requestResume}
            </SiteLink>
          )}
        </div>
      )}
    </section>
  );
}
