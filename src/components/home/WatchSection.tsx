import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { DemoVideo } from "./DemoVideo";

/**
 * "Watch it work": a real recording of our own try-on page, with three short steps beside it.
 *
 * The video was recorded on 1 Jan 2027 from /try-on on a local copy of the site: a stock photo
 * (Pexels 37039698) and our cream knit product picture went in, and the model server made the
 * result in 7 seconds. The waiting part is shortened, and the caption says so.
 */
const steps = [
  { title: "Add your photo", text: "One clear photo, facing the camera." },
  { title: "Add the garment", text: "Any product picture, from any store." },
  { title: "Press the button", text: "Your try-on is ready in about 15 seconds." },
];

export function WatchSection() {
  return (
    <section id="how-it-works" aria-labelledby="watch-title" className="reveal bg-white py-16 sm:py-20 lg:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="mx-auto w-full max-w-xl">
          <div className="overflow-hidden rounded-3xl bg-white shadow-float ring-1 ring-ink/10">
            <div className="flex items-center gap-1.5 border-b border-line bg-surface px-4 py-2.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-ink/15" />
              <span className="size-2.5 rounded-full bg-ink/15" />
              <span className="size-2.5 rounded-full bg-ink/15" />
              <span className="ml-3 truncate rounded-full bg-white px-3 py-0.5 text-xs text-muted ring-1 ring-line">tryonclick.com/try-on</span>
            </div>
            <DemoVideo
              src="/video/tryon-demo.mp4"
              poster="/video/tryon-demo-poster.webp"
              label="Screen recording of the Tryonclick try-on page: a photo and a sweater are added, the button is pressed, and the try-on picture appears"
            />
          </div>
          <p className="mt-3 text-center text-xs text-muted">A real recording of our try-on page, with the wait shortened. This one took 7 seconds. Stock photo, not a customer.</p>
        </div>

        <div>
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-primary-500">Watch it work</p>
          <h2 id="watch-title" className="text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            Two pictures in. You, in the outfit, out.
          </h2>
          <ol className="mt-8 space-y-5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-500 text-sm font-semibold text-white">{index + 1}</span>
                <span>
                  <span className="block text-lg font-semibold text-ink">{step.title}</span>
                  <span className="block text-base text-muted">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={routes.tryOn} size="lg" icon={<ArrowRight className="size-4" />}>
              Try it free
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              Full walkthrough
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
