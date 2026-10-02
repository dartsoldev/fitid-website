"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import type { PostListQuery } from "@/lib/admin/validation";
import { Input, Select } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

interface PostFiltersProps {
  query: PostListQuery;
  categories: { id: string; name: string }[];
  authors: { id: string; name: string }[];
}

/** Search + status/category/author filters; state lives in the URL. */
export function PostFilters({ query, categories, authors }: PostFiltersProps) {
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const key of ["q", "status", "categoryId", "authorId"] as const) {
      const value = String(form.get(key) ?? "").trim();
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    router.push(`/admin/blogs${qs ? `?${qs}` : ""}`);
  }

  const hasFilters = Boolean(query.q || query.status || query.categoryId || query.authorId);

  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_repeat(3,minmax(0,160px))_auto]" role="search">
      <Input name="q" type="search" placeholder="Search title or slug" defaultValue={query.q} aria-label="Search posts" />
      <Select name="status" defaultValue={query.status} aria-label="Status">
        <option value="">All statuses</option>
        <option value="draft">Draft</option>
        <option value="scheduled">Scheduled</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </Select>
      <Select name="categoryId" defaultValue={query.categoryId} aria-label="Category">
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
      <Select name="authorId" defaultValue={query.authorId} aria-label="Author">
        <option value="">All authors</option>
        {authors.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </Select>
      <div className="flex gap-2">
        <Button type="submit" variant="secondary" size="sm" className="h-10 flex-1">
          Filter
        </Button>
        {hasFilters ? (
          <Button href="/admin/blogs" variant="ghost" size="sm" className="h-10">
            Clear
          </Button>
        ) : null}
      </div>
    </form>
  );
}
