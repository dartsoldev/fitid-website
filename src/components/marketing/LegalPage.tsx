import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { formatDate } from "@/lib/utils";

interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

interface LegalPageProps {
  title: string;
  intro: string;
  updatedAt: string;
  path: string;
  sections: LegalSection[];
}

/** Consistent layout for Privacy and Terms with an in-page contents list. */
export function LegalPage({ title, intro, updatedAt, path, sections }: LegalPageProps) {
  return (
    <Container className="py-10 sm:py-14 lg:py-16">
      <Breadcrumbs items={[{ name: title, path }]} />
      <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Contents</p>
            <nav aria-label="Sections" className="mt-3">
              <ol className="space-y-2 text-sm">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="block py-0.5 text-muted hover:text-ink">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </aside>
        <article className="lg:col-span-9">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">
            Last updated <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
          </p>
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">{intro}</p>
          <div className="prose mt-4 max-w-none">
            {sections.map((section) => (
              <section key={section.id} aria-labelledby={`${section.id}-heading`}>
                <h2 id={section.id}>
                  <span id={`${section.id}-heading`}>{section.title}</span>
                </h2>
                {section.content}
              </section>
            ))}
          </div>
        </article>
      </div>
    </Container>
  );
}
