import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { STEMS } from "./constants.ts";
import { ELEMENT_FENG, fengOfStem, kuaNumber, mediator, mingGuaOf } from "./fengshui.ts";

const PEAK = {
  jia: { peak: "mao", facing: "E", office: "yin", officeFacing: "NE" },
  yi: { peak: "yin", facing: "NE", office: "mao", officeFacing: "E" },
  bing: { peak: "wu", facing: "S", office: "si", officeFacing: "SE" },
  ding: { peak: "si", facing: "SE", office: "wu", officeFacing: "S" },
  wu: { peak: "wu", facing: "S", office: "si", officeFacing: "SE" },
  ji: { peak: "si", facing: "SE", office: "wu", officeFacing: "S" },
  geng: { peak: "you", facing: "W", office: "shen", officeFacing: "SW" },
  xin: { peak: "shen", facing: "SW", office: "you", officeFacing: "W" },
  ren: { peak: "zi", facing: "N", office: "hai", officeFacing: "NW" },
  gui: { peak: "hai", facing: "NW", office: "zi", officeFacing: "N" },
} as const;

describe("feng shui from Day Master Peak", () => {
  for (const stem of STEMS) {
    it(`${stem.name} (${stem.han}) peaks at the assigned palace`, () => {
      const fs = fengOfStem(stem.key);
      const expect = PEAK[stem.key as keyof typeof PEAK];
      assert.equal(fs.peak.key, expect.peak);
      assert.equal(fs.facing, expect.facing);
      assert.equal(fs.office.key, expect.office);
      assert.equal(fs.officeFacing, expect.officeFacing);
    });
  }

  it("Yin Fire (Ding) looks southeast; colours red, green, brown", () => {
    const fs = fengOfStem("ding");
    assert.equal(fs.stem.key, "ding");
    assert.equal(fs.facing, "SE");
    assert.equal(fs.facingLabel, "Southeast");
    assert.equal(fs.peak.key, "si");
    assert.equal(fs.peak.animal, "Snake");
    assert.deepEqual(
      fs.colors.map((c) => c.name),
      ["Red", "Green", "Brown"],
    );
    assert.ok(fs.avoid.some((c) => c.element === "water"));
  });
});

describe("Later Heaven rooms (Yong Shen)", () => {
  it("Fire occupies South only — southeast is Wood", () => {
    assert.deepEqual(ELEMENT_FENG.fire.facings, ["S"]);
    assert.deepEqual(ELEMENT_FENG.wood.facings, ["E", "SE"]);
    assert.deepEqual(ELEMENT_FENG.earth.facings, ["SW", "NE", "center"]);
    assert.deepEqual(ELEMENT_FENG.metal.facings, ["W", "NW"]);
    assert.deepEqual(ELEMENT_FENG.water.facings, ["N"]);
  });

  it("a Fire bedroom attacking Metal Yong Shen is bridged by Earth", () => {
    assert.equal(mediator("fire", "metal"), "earth");
    assert.equal(mediator("water", "fire"), "wood");
    assert.equal(mediator("wood", "fire"), null);
  });
});

describe("Ming Gua", () => {
  it("1963 male is Kua 1, sit southeast", () => {
    assert.equal(kuaNumber(1963, "male"), 1);
    const g = mingGuaOf(1963, "male");
    assert.equal(g.group, "east");
    assert.equal(g.lucky[0]!.key, "shengQi");
    assert.equal(g.lucky[0]!.cardinal, "SE");
  });

  it("1984 male is Kua 7, sit northwest", () => {
    assert.equal(kuaNumber(1984, "male"), 7);
    const g = mingGuaOf(1984, "male");
    assert.equal(g.group, "west");
    assert.equal(g.lucky[0]!.cardinal, "NW");
  });

  it("1984 female is Kua 8", () => {
    assert.equal(kuaNumber(1984, "female"), 8);
  });

  it("Kua 5 maps male to 2 and female to 8", () => {
    // 1999: 1+9+9+9=28→10→1, female 4+1=5 → 8
    assert.equal(kuaNumber(1999, "female"), 8);
    // 2003: 5, male 11-5=6 — not 5. 1913: 1+9+1+3=14→5, male 11-5=6.
    // 1904: 1+9+0+4=14→5, male 11-5=6.
    // Digit root 6 → male 11-6=5 → 2.
    assert.equal(kuaNumber(1995, "male"), 2); // 1+9+9+5=24→6, 11-6=5 → 2
  });
});
