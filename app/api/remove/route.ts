import { route } from "@/lib/http";
import { removeUpload } from "@/lib/media";
export const POST = route(removeUpload, { max: 4096, privateRoute: true });
