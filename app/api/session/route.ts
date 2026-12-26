import { route, ok } from "@/lib/http";
export const GET = route(async () => ok(), { read: true, privateRoute: true });
