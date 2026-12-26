import { auth } from "@/lib/admin";
import { studio } from "@/lib/server";
import Login from "./Login";
import Studio from "./Studio";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Portfolio studio · Kushal Aleti",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  const role = await auth();
  if (role !== "owner") return <Login />;
  return <Studio initial={await studio()} />;
}
