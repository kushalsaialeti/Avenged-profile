import { route } from "@/lib/http";
import { completeUpload } from "@/lib/media";
export const POST = route(completeUpload, { max: 4096, privateRoute: true });
