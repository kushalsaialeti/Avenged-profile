import { portfolioPage } from "@/app/PublicPage";
export const dynamic = "force-dynamic";
const { Page, generateMetadata } = portfolioPage("uses");
export { Page as default, generateMetadata };
