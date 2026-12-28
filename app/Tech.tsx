"use client";
import { createContext, useContext, type CSSProperties } from "react";
import { Code2, Network, PhoneCall } from "lucide-react";
import { commas, safeLink, type Row } from "@/lib/portfolio";
import { SiteImage } from "./SiteImage";
export const IconSettings = createContext<{ logos: Row[]; visible: boolean }>({
  logos: [],
  visible: true,
});
const icons: Record<string, string> = {
  "next.js": "nextdotjs",
  nextjs: "nextdotjs",
  react: "react",
  "react native": "react",
  typescript: "typescript",
  "node.js": "nodedotjs",
  nodejs: "nodedotjs",
  postgresql: "postgresql",
  python: "python",
  "tailwind css": "tailwindcss",
  supabase: "supabase",
  cloudinary: "cloudinary",
  expo: "expo",
  express: "express",
  "express.js": "express",
  fastapi: "fastapi",
  redis: "redis",
  resend: "resend",
  sqlite: "sqlite",
  github: "github",
  git: "git",
  javascript: "javascript",
  docker: "docker",
  mongodb: "mongodb",
  vercel: "vercel",
  linux: "linux",
  html: "html5",
  css: "css",
};

// Use the resolved icon name so aliases like Node.js and NodeJS share a colour.
const logoColors = new Map([
  ["nodedotjs", "#84d564"],
  ["postgresql", "#72bcec"],
  ["cloudinary", "#81a3ff"],
  ["python", "#ffd35a"],
  ["fastapi", "#40d4be"],
  ["react", "#62dafb"],
  ["redis", "#ff6861"],
  ["sqlite", "#76cafa"],
  ["typescript", "#62a5fd"],
  ["supabase", "#43d49a"],
  ["faiss", "#c3a3ff"],
  ["exotel", "#c3a3ff"],
]);

export function TechIcon({ name }: { name: string }) {
  const { logos, visible } = useContext(IconSettings);
  if (!visible) return null;
  const key = name.toLowerCase().trim(),
    icon = Object.hasOwn(icons, key) ? icons[key] : undefined;
  const custom = logos.find((r) => r.title.trim().toLowerCase() === key);
  const Mark = key === "faiss" ? Network : key === "exotel" ? PhoneCall : Code2;
  return (
    <i
      className="techMark"
      aria-hidden="true"
      style={{ "--logo": logoColors.get(icon ?? key) } as CSSProperties}
    >
      {custom && safeLink(custom.image) ? (
        <SiteImage src={custom.image} width={24} height={24} alt="" />
      ) : icon ? (
        <i style={{ maskImage: "url(/" + icon + ".svg)" }} />
      ) : (
        <Mark size={18} />
      )}
    </i>
  );
}
export function Technologies({ stack }: { stack: string }) {
  return (
    <span className="techNames">
      {commas(stack).map((name, i) => (
        <span className="techItem" key={i}>
          <TechIcon name={name} />
          {name}
        </span>
      ))}
    </span>
  );
}
