import { routes } from "@/constants/routes";
import { shareCards } from "@/constants/share-cards";
import { renderShareCard, SHARE_SIZE } from "@/lib/share/card";

export const alt = "Tryonclick: AI virtual try-on for online clothing stores";
export const size = SHARE_SIZE;
export const contentType = "image/jpeg";

/** The home card again, for pages that set no picture and for links shared before /og existed. */
export default async function OpenGraphImage() {
  return new Response(new Uint8Array(await renderShareCard(shareCards[routes.home]!)), { headers: { "Content-Type": contentType } });
}
