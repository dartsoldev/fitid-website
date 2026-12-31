import { retailCalendarFile } from "@/lib/tools/retail-calendar-2027";

/** The 2027 dates as a file people can add to their own calendar. */
export const dynamic = "force-static";

export function GET() {
  return new Response(retailCalendarFile(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="retail-calendar-2027.ics"',
      "X-Robots-Tag": "noindex",
    },
  });
}
