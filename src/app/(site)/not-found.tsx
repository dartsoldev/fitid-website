import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <Container size="narrow" className="py-24 text-center sm:py-32">
      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">This page doesn&apos;t exist</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">
        The link may be out of date, or the page may have moved. Try one of these instead.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button href={routes.home}>Back to home</Button>
        <Button href={routes.howItWorks} variant="secondary">
          How Tryonclick works
        </Button>
      </div>
    </Container>
  );
}
