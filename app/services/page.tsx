import { portfolioPage } from "@/app/PublicPage";
export const dynamic = "force-dynamic";
const { Page, generateMetadata } = portfolioPage("services");
export { Page as default, generateMetadata };
