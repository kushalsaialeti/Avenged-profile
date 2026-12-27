"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function ResumeReader({ file }: { file: string }) {
  const [pages, setPages] = useState(0);
  const [current, go] = useState(1);
  const [zoom, scale] = useState(1);
  const [width, size] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = viewport.current!;
    const resize = new ResizeObserver(() =>
      size(Math.max(1, Math.floor(el.clientWidth))),
    );
    resize.observe(el);
    return () => resize.disconnect();
  }, []);
  const failed = (
    <p role="status">The preview couldn’t load. Open the original PDF above.</p>
  );
  return (
    <div className="pdfReader">
      <div className="pdfTools">
        <button
          type="button"
          disabled={current <= 1}
          aria-label="Previous page"
          onClick={() => go(current - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <span aria-live="polite">
          {current} / {pages || "–"}
        </span>
        <button
          type="button"
          disabled={current >= pages}
          aria-label="Next page"
          onClick={() => go(current + 1)}
        >
          <ChevronRight size={18} />
        </button>
        <button
          type="button"
          disabled={zoom <= 1}
          aria-label="Zoom out"
          onClick={() => scale(zoom - 0.25)}
        >
          <ZoomOut size={18} />
        </button>
        <button type="button" aria-label="Fit width" onClick={() => scale(1)}>
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          disabled={zoom >= 2.5}
          aria-label="Zoom in"
          onClick={() => scale(zoom + 0.25)}
        >
          <ZoomIn size={18} />
        </button>
      </div>
      <div ref={viewport} className="pdfViewport">
        <Document
          file={file}
          onLoadSuccess={({ numPages }) => setPages(numPages)}
          loading={<p role="status">Loading PDF…</p>}
          error={failed}
          externalLinkTarget="_blank"
          externalLinkRel="noopener noreferrer"
          onItemClick={({ pageNumber }) => go(pageNumber)}
        >
          {width > 0 && (
            <Page
              pageNumber={current}
              width={Math.round(width * zoom)}
              devicePixelRatio={Math.min(2, window.devicePixelRatio)}
              error={failed}
            />
          )}
        </Document>
      </div>
    </div>
  );
}
