import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateChart } from "./chart.ts";
import { julianDayNumber } from "./astronomy.ts";
import { hourBranchFromSolar, stemOf, branchOf } from "./constants.ts";

describe("BaZi engine", () => {
  it("julian day for 1984-08-27 is 2445940", () => {
    assert.equal(julianDayNumber(1984, 8, 27), 2445940);
  });

  it("maps 08:00 solar to the Dragon hour", () => {
    assert.equal(hourBranchFromSolar(8, 0), 4);
  });

  it("casts the document example: 27 Aug 1984 08:00 solar", () => {
    const chart = calculateChart({
      date: "1984-08-27",
      time: "08:00",
      longitude: 116.4,
      timeZone: "Asia/Shanghai",
      timeMode: "solar",
      gender: "male",
      placeName: "Solar example",
    });
    const { year, month, day, hour } = chart.pillars;
    assert.equal(year.stem.key, "jia");
    assert.equal(year.branch.key, "zi");
    assert.equal(month.stem.key, "ren");
    assert.equal(month.branch.key, "shen");
    assert.equal(day.stem.key, "gui");
    assert.equal(day.branch.key, "si");
    assert.ok(hour);
    assert.equal(hour.stem.key, "bing");
    assert.equal(hour.branch.key, "chen");
    assert.equal(chart.dayMaster.key, "gui");
    assert.equal(chart.solarYear, 1984);
  });

  it("Jia Zi year for 1984 after Li Chun", () => {
    const s = ((1984 - 4) % 10 + 10) % 10;
    const b = ((1984 - 4) % 12 + 12) % 12;
    assert.equal(stemOf(s).key, "jia");
    assert.equal(branchOf(b).key, "zi");
  });
});
