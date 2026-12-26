import { studio } from "@/lib/server";
import { route, reply } from "@/lib/http";
export const GET = route(async () => reply(await studio()), {
  read: true,
  privateRoute: true,
});
