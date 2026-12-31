/**
 * US dates for clothing stores in 2027. Checked on January 1, 2027 against
 * timeanddate.com, Salsify and university faith calendars, and worked out again by rule.
 * "ready" is our own suggestion, not an official date.
 */
export interface RetailDate {
  /** ISO day, e.g. "2027-02-14". */
  day: string;
  name: string;
  /** What shoppers buy, or why the date matters to a clothing store. */
  why: string;
  /** ISO day to have photos, stock and pages ready. */
  ready?: string;
  /** Shown in place of the day when sources or the moon decide the date. */
  label?: string;
}

export interface RetailQuarter {
  id: string;
  title: string;
  intro: string;
  dates: RetailDate[];
}

export const retailQuarters: RetailQuarter[] = [
  {
    id: "q1",
    title: "January to March",
    intro: "Clear winter stock, then move to spring early. Easter is in March this year.",
    dates: [
      { day: "2027-01-01", name: "New Year's Day", why: "Winter sale, activewear and basics" },
      { day: "2027-01-18", name: "Martin Luther King Jr. Day", why: "Long weekend. Good for the last coats and knitwear", ready: "2027-01-11" },
      { day: "2027-02-06", name: "Lunar New Year", why: "New outfits, often red", ready: "2027-01-16" },
      { day: "2027-02-14", name: "Valentine's Day and Super Bowl Sunday", why: "Date-night dresses, gifts, sleepwear and team colors", ready: "2027-01-20" },
      { day: "2027-02-15", name: "Presidents' Day", why: "Long weekend sale. The day right after Valentine's Day", ready: "2027-02-05" },
      { day: "2027-03-10", name: "Eid al-Fitr", why: "Family outfits and modest dresses", ready: "2027-02-10", label: "About Mar 10" },
      { day: "2027-03-17", name: "St. Patrick's Day", why: "Green tops and accessories", ready: "2027-02-24" },
      { day: "2027-03-28", name: "Easter Sunday", why: "Spring dresses, light suits and family outfits", ready: "2027-02-25" },
    ],
  },
  {
    id: "q2",
    title: "April to June",
    intro: "The big season for dresses: prom, graduation and weddings.",
    dates: [
      { day: "2027-04-21", name: "Passover starts at sunset", why: "Dressy family outfits", ready: "2027-03-24" },
      { day: "2027-05-09", name: "Mother's Day", why: "Gifts, dresses and gift cards", ready: "2027-04-12" },
      { day: "2027-05-17", name: "Eid al-Adha", why: "Family outfits and modest dresses", ready: "2027-04-19", label: "About May 17" },
      { day: "2027-05-31", name: "Memorial Day", why: "The start of summer: shorts, swimwear and linen", ready: "2027-05-10" },
      { day: "2027-06-19", name: "Juneteenth", why: "A federal holiday. Check your delivery times", ready: "2027-06-04" },
      { day: "2027-06-20", name: "Father's Day", why: "Shirts, polos and gift cards", ready: "2027-05-24" },
    ],
  },
  {
    id: "q3",
    title: "July to September",
    intro: "Sell the last summer stock, then back to school and the first fall pieces.",
    dates: [
      { day: "2027-07-04", name: "Independence Day", why: "Summer sale. It is a Sunday, so Monday, July 5 is the day off", ready: "2027-06-14" },
      { day: "2027-09-06", name: "Labor Day", why: "End of summer sale, and the first jackets and jeans", ready: "2027-08-16" },
    ],
  },
  {
    id: "q4",
    title: "October to December",
    intro: "The busiest months. Finish your product pages before November, not during it.",
    dates: [
      { day: "2027-10-28", name: "Diwali", why: "Festive and dressy outfits", ready: "2027-09-28", label: "Oct 28 or 29" },
      { day: "2027-10-31", name: "Halloween", why: "Costumes, black basics and themed tops", ready: "2027-09-27" },
      { day: "2027-11-11", name: "Veterans Day and Singles' Day", why: "Early deals before Black Friday", ready: "2027-10-21" },
      { day: "2027-11-25", name: "Thanksgiving", why: "Knitwear and family dinner outfits", ready: "2027-10-28" },
      { day: "2027-11-26", name: "Black Friday", why: "Coats, denim and gifts", ready: "2027-10-29" },
      { day: "2027-11-27", name: "Small Business Saturday", why: "Your day if you are a small brand. Tell your own story", ready: "2027-10-29" },
      { day: "2027-11-29", name: "Cyber Monday", why: "Online deals", ready: "2027-10-29" },
      { day: "2027-12-24", name: "Hanukkah starts at sunset", why: "Gifts and family outfits", ready: "2027-11-24" },
      { day: "2027-12-25", name: "Christmas Day", why: "Gifts, party dresses and pajamas", ready: "2027-11-19" },
      { day: "2027-12-31", name: "New Year's Eve", why: "Party dresses and dressy tops", ready: "2027-12-03" },
    ],
  },
];

export const retailDates = retailQuarters.flatMap((quarter) => quarter.dates);

/** "Sun, Feb 14" */
export function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

const compact = (day: string) => day.replace(/-/g, "");

function nextDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/** Text in a calendar file needs these characters escaped (RFC 5545). */
const escapeText = (text: string) => text.replace(/[\\;,]/g, (c) => `\\${c}`);

/** A calendar line may hold 75 bytes; longer ones continue on a line that starts with a space. */
const fold = (line: string) => (line.match(/.{1,73}/g) ?? [""]).join("\r\n ");

/** The whole list as an .ics file for Google Calendar, Apple Calendar and Outlook. */
export function retailCalendarFile(): string {
  const events = retailDates.flatMap((item) => [
    "BEGIN:VEVENT",
    `UID:${compact(item.day)}-retail-2027@tryonclick.com`,
    "DTSTAMP:20270101T000000Z",
    `DTSTART;VALUE=DATE:${compact(item.day)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(item.day))}`,
    `SUMMARY:${escapeText(item.name)}`,
    `DESCRIPTION:${escapeText(`${item.why}.${item.label ? ` Date: ${item.label}.` : ""}${item.ready ? ` Be ready by ${formatDay(item.ready)}.` : ""}`)}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ]);
  return `${["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tryonclick//Retail Calendar 2027//EN", "X-WR-CALNAME:Retail Calendar 2027", ...events, "END:VCALENDAR"].map(fold).join("\r\n")}\r\n`;
}
