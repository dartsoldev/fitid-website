import { Container } from "@/components/ui/Container";

/** Skeleton for blog routes (rendered on request from the CMS). */
export default function BlogLoading() {
  return (
    <Container className="py-10 sm:py-14 lg:py-16" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-40 rounded bg-surface" />
      <div className="mt-8 h-10 w-2/3 max-w-lg rounded bg-surface" />
      <div className="mt-4 h-5 w-1/2 max-w-md rounded bg-surface" />
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-video w-full rounded-xl bg-surface" />
            <div className="mt-5 h-5 w-3/4 rounded bg-surface" />
            <div className="mt-2 h-4 w-full rounded bg-surface" />
          </div>
        ))}
      </div>
    </Container>
  );
}
