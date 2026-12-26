import { route } from "@/lib/http";
import { verify } from "@/lib/admin";
export const POST = route(verify, { max: 4096 });
