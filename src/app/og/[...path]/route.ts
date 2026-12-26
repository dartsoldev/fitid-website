import { routes } from "@/constants/routes";
import { shareCards, type ShareCard } from "@/constants/share-cards";
import { getPostBySlug } from "@/lib/blog";
import { renderShareCard } from "@/lib/share/card";

/**
 * Share pictures: /og/home.jpg, /og/pricing.jpg, /og/blog/<slug>.jpg.
 * Page cards are made once during the build. A blog card is made on its first visit and
 * refreshed when the article changes, so nothing here needs the database at build time.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export function generateStaticParams() {
  return Object.keys(shareCards).map((page) => ({ path: `${page === routes.home ? "home" : page.slice(1)}.jpg`.split("/") }));
}

async function findCard(page: string): Promise<ShareCard | null> {
  if (page === "/home") return shareCards[routes.home]!;
  if (Object.hasOwn(shareCards, page)) return shareCards[page]!;
  const slug = page.match(/^\/blog\/([a-z0-9-]+)$/)?.[1];
  const post = slug ? await getPostBySlug(slug) : null;
  if (!post) return null;
  const drawing = post.image?.src.match(/^\/images\/blog\/[a-z0-9-]+\.svg$/)?.[0];
  return { headline: post.social.ogTitle || post.title, label: post.category?.name ?? "Blog", art: drawing ? [drawing] : shareCards[routes.home]!.art };
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = `/${(await params).path.join("/")}`;
  const card = file.endsWith(".jpg") ? await findCard(file.slice(0, -4)) : null;
  if (!card) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await renderShareCard(card)), { headers: { "Content-Type": "image/jpeg" } });
}
