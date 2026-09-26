import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { getPostBySlug, getPublishedPosts } from "@/lib/blog";

export const alt = "FitID blog article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

/** Per-article social image: category, title, brand. */
export default async function ArticleOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  const title = post?.title ?? "FitID Blog";
  const category = post?.category ?? "Blog";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#ffffff",
          color: "#111827",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 11, background: "#243DFF" }} />
            <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: -0.5 }}>{siteConfig.name}</div>
          </div>
          <div
            style={{
              fontSize: 22,
              color: "#243DFF",
              background: "#F3F5FF",
              border: "1px solid #E7EBFF",
              borderRadius: 999,
              padding: "8px 18px",
            }}
          >
            {category}
          </div>
        </div>
        <div style={{ fontSize: title.length > 70 ? 52 : 60, fontWeight: 600, letterSpacing: -2, lineHeight: 1.1, maxWidth: 1040 }}>
          {title}
        </div>
        <div style={{ fontSize: 24, color: "#6B7280" }}>{siteConfig.url.replace(/^https?:\/\//, "")}/blog</div>
      </div>
    ),
    size,
  );
}
