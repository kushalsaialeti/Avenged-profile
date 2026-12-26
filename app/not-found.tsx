import { SiteLink } from "@/app/SiteLink";
export default function Missing() {
  return (
    <main style={{ padding: "10vw", minHeight: "100vh" }}>
      <h1>Page not found.</h1>
      <SiteLink href="/">Return to Kushal’s portfolio</SiteLink>
    </main>
  );
}
