import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { formatDay, retailQuarters } from "@/lib/tools/retail-calendar-2027";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const FILE = "/retail-calendar-2027.ics";

export const metadata: Metadata = createMetadata({
  title: "2027 Retail Calendar for Clothing Stores",
  description:
    "Every key US retail date in 2027 for clothing stores: holidays, sales and seasons, what sells, and when to be ready. Free file for your own calendar.",
  path: routes.retailCalendar2027,
  keywords: ["retail holiday calendar 2027", "retail calendar 2027", "ecommerce calendar 2027", "retail marketing calendar 2027", "2027 fashion calendar"],
});

const link = "text-primary-500 underline underline-offset-2";

const seasons = [
  ["Prom", "April to early June", "Shoppers look months before. Have dresses online by February"],
  ["Graduation", "May and June", "White and light dresses, shirts and suits"],
  ["Weddings", "May to October", "Guest dresses, bridesmaid dresses and suits"],
  ["Swim and travel", "March to July", "Swimwear, linen and light dresses"],
  ["Back to school", "July to early September", "Jeans, T-shirts, hoodies and basics"],
  ["Holiday parties", "Mid-November to December 31", "Party dresses, velvet, knitwear and pajamas"],
];

/** NRF style 4-5-4 months. The year starts on Sunday, January 31, 2027. */
const months454 = [
  ["February", "4", "Jan 31 to Feb 27"],
  ["March", "5", "Feb 28 to Apr 3"],
  ["April", "4", "Apr 4 to May 1"],
  ["May", "4", "May 2 to May 29"],
  ["June", "5", "May 30 to Jul 3"],
  ["July", "4", "Jul 4 to Jul 31"],
  ["August", "4", "Aug 1 to Aug 28"],
  ["September", "5", "Aug 29 to Oct 2"],
  ["October", "4", "Oct 3 to Oct 30"],
  ["November", "4", "Oct 31 to Nov 27"],
  ["December", "5", "Nov 28 to Jan 1, 2028"],
  ["January", "4", "Jan 2 to Jan 29, 2028"],
];

const steps = [
  { title: "Pick six dates", description: "A small store cannot do all of them well. Choose the ones that fit what you sell." },
  { title: "Work back four weeks", description: "Photos, sizes in stock and the product page should be ready before you tell anyone about it." },
  { title: "Fix the page first", description: "Clear photos, a real size chart and a simple return policy. Then spend money on ads." },
  { title: "Write down what happened", description: "Note sales, sizes that ran out and returns. It makes 2028 much easier to plan." },
];

const faq: FaqItem[] = [
  { question: "When is Black Friday in 2027?", answer: "Black Friday is on November 26, 2027. Small Business Saturday is on November 27, and Cyber Monday is on November 29." },
  { question: "When does the 2027 retail year start?", answer: "On the 4-5-4 calendar that many US stores use, the 2027 retail year starts on Sunday, January 31, 2027 and ends on Saturday, January 29, 2028. It has 52 weeks." },
  { question: "What is a 4-5-4 calendar?", answer: "It splits each quarter into months of four, five and four full weeks. Each month then has the same number of weekends every year, so stores can compare their sales fairly." },
  { question: "When is Easter in 2027?", answer: "Easter Sunday is on March 28, 2027. In 2026 it was on April 5, so spring clothes need to be online about a week sooner." },
  { question: "When is Amazon Prime Day 2027?", answer: "We have not put it in the calendar, because we did not find a confirmed 2027 date. Check Amazon's own news before you plan around it." },
  { question: "How early should a clothing store get ready?", answer: "We suggest about four weeks for most dates, and longer for prom and the winter holidays. This is our advice, not an official rule. If you order stock from abroad, start much earlier." },
];

export default function RetailCalendar2027Page() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="For clothing stores"
        title="2027 retail calendar for clothing stores"
        description="The US dates that matter when you sell clothes: what shoppers buy, and when to have your products ready. Add them all to your own calendar for free."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "2027 Retail Calendar", path: routes.retailCalendar2027 },
        ]}
        actions={
          <>
            <a
              href={FILE}
              download
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600"
            >
              Get the calendar file
              <CalendarPlus aria-hidden className="size-4" />
            </a>
            <Button href="#q1" size="lg" variant="secondary">
              See the dates
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="different-title" containerSize="narrow">
        <SectionHeading id="different-title" title="What is different in 2027" />
        <ul className="mt-6 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">Three big dates in two days.</strong> The Super Bowl is on Valentine&apos;s Day, Sunday, February 14. Presidents&apos; Day is the next day. Plan them as one weekend.
          </li>
          <li>
            <strong className="text-ink">Easter is early.</strong> It is on March 28, about a week sooner than in 2026. Put your spring dresses online by the end of February.
          </li>
          <li>
            <strong className="text-ink">July 4 is a Sunday.</strong> Many people have Monday, July 5 off, so your summer sale can run for three days.
          </li>
          <li>
            <strong className="text-ink">Hanukkah starts on Christmas Eve.</strong> Gift orders for both holidays will come at the same time.
          </li>
        </ul>
        <p className="mt-6 text-[15px] leading-relaxed text-muted">
          The calendar file works with Google Calendar, Apple Calendar and Outlook. In Google Calendar on a computer, open Settings, then Import &amp; export, and choose the file.
        </p>
      </Section>

      {retailQuarters.map((quarter, index) => (
        <Section key={quarter.id} id={quarter.id} tone={index % 2 === 0 ? "surface" : "white"} spacing="compact" ariaLabelledBy={`${quarter.id}-title`}>
          <SectionHeading id={`${quarter.id}-title`} eyebrow={`Quarter ${index + 1}`} title={`${quarter.title} 2027`} description={quarter.intro} />
          <CompareTable
            className="mt-8"
            caption={`Retail dates, ${quarter.title} 2027`}
            head={["Date", "Event", "What it means for clothes", "Be ready by"]}
            rows={quarter.dates.map((item) => [
              <span key="day" className="whitespace-nowrap">{item.label ?? formatDay(item.day)}</span>,
              <span key="name" className="font-medium text-ink">{item.name}</span>,
              item.why,
              <span key="ready" className="whitespace-nowrap">{item.ready ? formatDay(item.ready) : "Now"}</span>,
            ])}
          />
        </Section>
      ))}

      <Section tone="surface" spacing="compact" ariaLabelledBy="seasons-title">
        <SectionHeading id="seasons-title" eyebrow="Not just one day" title="Clothing seasons in 2027" description="These run for weeks. Exact dates change by state, school and weather." />
        <CompareTable className="mt-8" caption="Clothing seasons in 2027" head={["Season", "When", "What to prepare"]} rows={seasons} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Do you sell dresses? See how{" "}
          <a href={routes.formalTryOn} className={link}>
            try-on for prom and formal dresses
          </a>{" "}
          works on a store page.
        </p>
        <HonestyNote className="mt-8" title="How we made this list">
          We checked the dates on January 1, 2027 with public holiday calendars. The Eid dates can move by a day because they follow the moon, and sources give two different days for Diwali. The &ldquo;be ready by&rdquo; dates are our own suggestion.
        </HonestyNote>
      </Section>

      <Section spacing="compact" ariaLabelledBy="weeks-title" containerSize="narrow">
        <SectionHeading
          id="weeks-title"
          eyebrow="For your sales reports"
          title="The 2027 4-5-4 retail calendar"
          description="Many US stores count weeks, not dates, so each month can be compared with last year. The 2027 retail year has 52 weeks."
        />
        <CompareTable className="mt-8" caption="4-5-4 retail months 2027" head={["Retail month", "Weeks", "Dates"]} rows={months454} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          We worked these weeks out from the usual rule. For your official reports, compare them with the{" "}
          <a href="https://nrf.com/resources/4-5-4-calendar" className={link}>
            National Retail Federation calendar
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="plan-title">
        <SectionHeading id="plan-title" eyebrow="Make it simple" title="How a small store can use this calendar" />
        <StepList steps={steps} className="mt-10" />
        <p className="mt-8 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
          More orders can also mean more returns. Before a big sale, check what returns cost you with the free{" "}
          <a href={routes.returnRateCalculator} className={link}>
            return rate calculator
          </a>
          , and make a clear chart with the{" "}
          <a href={routes.sizeChartGenerator} className={link}>
            size chart generator
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="calendar-faq-title" containerSize="narrow">
        <SectionHeading id="calendar-faq-title" title="Questions about retail dates in 2027" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.returns} />

      <CtaBand
        title="Get your product pages ready for 2027"
        description="Let shoppers see your clothes on their own photo. One line of code, and free in early access."
        primary={{ label: "Add try-on to my store", href: routes.install }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
