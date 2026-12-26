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
      <body>{children}</body>
    </html>
  );
}
