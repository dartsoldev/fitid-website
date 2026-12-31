import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatDay, retailCalendarFile, retailDates } from "../src/lib/tools/retail-calendar-2027";

const day = (name: string) => formatDay(retailDates.find((d) => d.name.startsWith(name))!.day);

describe("retail calendar 2027", () => {
  it("puts the rule-based holidays on the right weekday", () => {
    assert.equal(day("Martin"), "Mon, Jan 18");
    assert.equal(day("Presidents"), "Mon, Feb 15");
    assert.equal(day("Easter"), "Sun, Mar 28");
    assert.equal(day("Mother"), "Sun, May 9");
    assert.equal(day("Memorial"), "Mon, May 31");
    assert.equal(day("Father"), "Sun, Jun 20");
    assert.equal(day("Labor"), "Mon, Sep 6");
    assert.equal(day("Thanksgiving"), "Thu, Nov 25");
    assert.equal(day("Black Friday"), "Fri, Nov 26");
    assert.equal(day("Cyber"), "Mon, Nov 29");
  });

  it("is in order, and every ready date comes first", () => {
    const days = retailDates.map((d) => d.day);
    assert.deepEqual(days, [...days].sort());
    for (const d of retailDates) if (d.ready) assert.ok(d.ready < d.day, d.name);
  });

  it("makes a valid calendar file", () => {
    const file = retailCalendarFile();
    assert.equal(file.match(/BEGIN:VEVENT/g)?.length, retailDates.length);
    assert.equal(new Set(file.match(/UID:.*/g)).size, retailDates.length);
    assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
    assert.match(file, /DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101/);
  });
});
