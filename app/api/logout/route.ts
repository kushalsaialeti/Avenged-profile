import { route } from "@/lib/http";
import { logout } from "@/lib/admin";
export const POST = route(logout, { max: 4096 });
