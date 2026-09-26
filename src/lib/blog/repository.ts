import type { BlogPost } from "@/types/blog";
import { posts } from "./posts";

/**
 * Data-access boundary for blog content.
 *
 * PART 1 ships a static in-memory repository. PART 2 replaces it with a
 * MongoDB-backed implementation of the same interface — pages and components
 * only ever talk to `blogRepository`, never to the data source directly.
 */
export interface BlogRepository {
  listPublished(): Promise<BlogPost[]>;
  findBySlug(slug: string): Promise<BlogPost | null>;
}

class StaticBlogRepository implements BlogRepository {
  private readonly sorted: BlogPost[];

  constructor(source: BlogPost[]) {
    this.sorted = [...source].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }

  async listPublished(): Promise<BlogPost[]> {
    return this.sorted.filter((p) => p.status === "published");
  }

  async findBySlug(slug: string): Promise<BlogPost | null> {
    return this.sorted.find((p) => p.slug === slug && p.status === "published") ?? null;
  }
}

export const blogRepository: BlogRepository = new StaticBlogRepository(posts);
