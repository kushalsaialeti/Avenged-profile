import { route } from "@/lib/http";
import { signUpload } from "@/lib/media";
export const POST = route(signUpload, { max: 4096, privateRoute: true });
