import "./globals.css";
export const metadata = {
  title: "Kushal Aleti — Full-stack developer",
  description:
    "I build web apps, dashboards and AI features for startups and growing businesses.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The browser checks this before streamed page CSS is guaranteed to load. */}
        <style>{`@media (prefers-reduced-motion: no-preference) {
          @view-transition { navigation: auto; }
        }`}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
