import { route } from "@/lib/http";
import { login } from "@/lib/admin";
export const POST = route(login, { max: 4096 });
