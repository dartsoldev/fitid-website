import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cellNumbers, chartCsv, chartHtml, chartLine, chartPresets, checkChart, convertCell, fillFromBase, finishChart, isLength, pasteCells, textOn, type ChartTable,
} from "../src/lib/size/chart-maker";

const table: ChartTable = {
  columns: ["Chest", "Inseam"],
  rows: [{ size: "S", cells: ["", ""] }, { size: "M", cells: ["37 to 40", "32"] }, { size: "L", cells: ["", ""] }],
};

describe("size chart generator", () => {
  it("starts from examples that have no problems", () => {
    for (const preset of chartPresets) assert.deepEqual(checkChart(preset.table), [], preset.id);
  });

  it("makes a size suggestion line from every body example, and none from a garment one", () => {
    for (const p of chartPresets) assert.equal(Boolean(chartLine(p.table, "in", p.kind, p.type).line), p.kind === "body", p.id);
  });

  it("fills the other sizes from one", () => {
    const filled = fillFromBase(table, 1, [3, 0]);
    assert.deepEqual(filled.rows.map((row) => row.cells), [["34 to 37", "32"], ["37 to 40", "32"], ["40 to 43", "32"]]);
    assert.deepEqual(fillFromBase(table, 1, [null, null]), table);
    assert.equal(fillFromBase(table, 1, [50, null]).rows[0]!.cells[0], "");
  });

  it("converts numbers and leaves words and labels alone", () => {
    assert.equal(convertCell("34 to 37", "in", "cm"), "86.5 to 94");
    assert.equal(convertCell("86-94", "cm", "in"), "33.75-37");
    assert.equal(convertCell("-", "in", "cm"), "-");
    assert.equal(isLength("US size"), false);
    assert.equal(isLength("Hips"), true);
    assert.deepEqual(cellNumbers("34,5 to 36"), [34.5, 36]);
  });

  it("shows both units side by side", () => {
    const chart = finishChart({ columns: ["US", "Waist"], rows: [{ size: "S", cells: ["4", "28"] }] }, "in", "both", "", "");
    assert.deepEqual(chart.headers, ["Size", "US", "Waist (in)", "Waist (cm)"]);
    assert.deepEqual(chart.rows, [["S", "4", "28", "71"]]);
  });

  it("explains gaps, overlaps, wrong order and empty cells", () => {
    const with2 = (a: string, b: string): ChartTable => ({ columns: ["Waist"], rows: [{ size: "S", cells: [a] }, { size: "M", cells: [b] }] });
    assert.match(checkChart(with2("28 to 30", "32 to 34"))[0]!, /gap between S and M, so a shopper at 31/);
    assert.match(checkChart(with2("28 to 31", "30 to 33"))[0]!, /overlap/);
    assert.match(checkChart(with2("30", "28"))[0]!, /go down/);
    assert.match(checkChart(with2("30", ""))[0]!, /no number for M/);
    assert.match(checkChart(with2("30 to 28", "31 to 33"))[0]!, /first number is bigger/);
    assert.deepEqual(checkChart(with2("28 to 30", "30 to 32")), []);
  });

  it("takes cells from a spreadsheet and grows the table", () => {
    const pasted = pasteCells(table, 0, 0, "S\t34\t30\t8\r\nM\t36\t31\t9\r\nL\t38\t32\t10\r\nXL\t40\t33\t11\r\n");
    assert.equal(pasted.columns.length, 3);
    assert.deepEqual(pasted.rows[3], { size: "XL", cells: ["40", "33", "11"] });
    assert.equal(pasteCells(table, 0, 0, Array(60).fill("a\tb").join("\n")).rows.length, 20);
  });

  it("uses the heading row of a pasted chart", () => {
    const pasted = pasteCells(table, 0, 0, "Size\tBust\tWaist\tHips\nS\t34\t28\t36\nM\t36\t30\t38");
    assert.deepEqual(pasted.columns, ["Bust", "Waist", "Hips"]);
    assert.deepEqual(pasted.rows[0], { size: "S", cells: ["34", "28", "36"] });
  });

  it("leaves no example numbers behind when a whole chart is pasted", () => {
    const example = chartPresets.find((p) => p.id === "dresses")!.table;
    assert.deepEqual(pasteCells(example, 0, 0, "Size\tBust\nS\t34\nM\t36"), { columns: ["Bust"], rows: [{ size: "S", cells: ["34"] }, { size: "M", cells: ["36"] }] });
    // Only size names, or a block further inside, changes just those boxes.
    assert.equal(pasteCells(example, 0, 0, "A\nB").rows[0]!.cells[0], example.rows[0]!.cells[0]);
    assert.equal(pasteCells(example, 1, 1, "1\t2").rows.length, example.rows.length);
  });

  it("exports safe HTML and CSV", () => {
    const chart = finishChart({ columns: ["Waist"], rows: [{ size: "<b>S", cells: ["=1+1"] }] }, "in", "in", '<script>"', "");
    const html = chartHtml(chart, 'red;"onload=');
    assert.ok(!/<script|<b>|onload/.test(html));
    assert.match(html, /&lt;b&gt;S/);
    assert.match(chartCsv(chart), /"'=1\+1"/);
  });

  it("keeps header text readable", () => {
    assert.equal(textOn("#111827"), "#ffffff");
    assert.equal(textOn("#ffe08a"), "#111827");
  });
});
