import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatBirthDate, parseBirthDate } from "./birth-entry.ts";

describe("parseBirthDate", () => {
  it("reads digits and common separators as 28 February 1981", () => {
    for (const raw of ["28021981", "28.02.1981", "28/02/1981", "28-02-1981"]) {
      const read = parseBirthDate(raw);
      assert.equal(read.kind, "ok", raw);
      if (read.kind === "ok") assert.equal(read.iso, "1981-02-28");
      assert.equal(formatBirthDate(raw), "28.02.1981");
    }
  });

  it("accepts a short day and month", () => {
    const read = parseBirthDate("1.2.1981");
    assert.equal(read.kind, "ok");
    if (read.kind === "ok") assert.equal(read.iso, "1981-02-01");
  });

  it("rejects 29 February 1981 and accepts the leap day in 1980", () => {
    assert.equal(parseBirthDate("29.02.1981").kind, "invalid");
    const leap = parseBirthDate("29.02.1980");
    assert.equal(leap.kind, "ok");
    if (leap.kind === "ok") assert.equal(leap.iso, "1980-02-29");
  });

  it("rejects 31 April", () => {
    const read = parseBirthDate("31.04.1990");
    assert.equal(read.kind, "invalid");
    if (read.kind === "invalid") assert.match(read.message, /not a real date/i);
  });

  it("keeps an unfinished year partial and a blank field empty", () => {
    assert.equal(parseBirthDate("28.02.19").kind, "partial");
    assert.equal(parseBirthDate("").kind, "empty");
    assert.equal(parseBirthDate("   ").kind, "empty");
  });
});
