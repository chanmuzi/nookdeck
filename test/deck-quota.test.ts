import { describe, expect, test } from "bun:test";
import { ERR_ROW_H, METER_H, compactLabel, quotaFigure, resetRows, showExtras } from "../web/deck/src/ai-logic";
import { setLang } from "../web/deck/src/i18n";

const label = (label: string, windowMinutes?: number) => compactLabel({ id: "w", label, usedPercent: 0, windowMinutes });

// On a 2x2 quota card the rows read "Gemi…", "Gemi…": nobody could tell the 5-hour window from the 7-day one.
describe("2x2 quota card", () => {
  test("a window's length is shortened so rows stay apart", () => {
    expect(label("Gemini · 5 hours", 300)).toBe("Gemini 5h");
    expect(label("Claude/GPT · 7 days", 10080)).toBe("Claude/GPT 7d");
    expect(label("30 days", 43200)).toBe("30d");
    expect(label("7 days · Opus", 10080)).toBe("7d Opus");
    expect(label("45 min", 45)).toBe("45m");
    expect(label("Gemini · 5 giờ", 300)).toBe("Gemini 5h"); // the agent translates the label in its own language
  });

  // Codex and Grok report the length they measured; the agent rounds it for the name, and so must the short form
  test("a length that is not round reads as the full name does", () => {
    expect(label("5 hours", 299)).toBe("5h");
    expect(label("7 days", 10079)).toBe("7d");
    expect(label("24 hours", 1440)).toBe("24h");
    expect(label("31 days", 44640)).toBe("31d");
  });

  // "Claude/GPT 7 ngày" does not fit a 172px card: both Claude/GPT rows read "Claude/GPT …"
  test("the short form is the same in every deck language", () => {
    try {
      setLang("vi");
      expect(label("Claude/GPT · 7 ngày", 10080)).toBe("Claude/GPT 7d");
      setLang("zh");
      expect(label("Claude/GPT · 5 小时", 300)).toBe("Claude/GPT 5h");
    } finally {
      setLang("en");
    }
  });

  test("a name that is not a window length is left alone", () => {
    expect(label("Weekly credits")).toBe("Weekly credits");
    expect(label("Weekly", 10080)).toBe("Weekly");
    expect(label("3rd-party 5 hours", 300)).toBe("3rd-party 5 hours");
  });

  test("the ring gives its room to the list once there are several windows", () => {
    expect(quotaFigure("auto", 1)).toBe(true);
    expect(quotaFigure("auto", 3)).toBe(false);
    expect(quotaFigure("rings", 3)).toBe(true); // a chart the user picked stays
    expect(quotaFigure("gauge", 3)).toBe(true);
  });

  // adding Fable made three rows, and every "resets in" on the Claude card went away
  // one entry per window: true when it has a reset time; the result lists the rows that show their "resets in"
  const shown = (height: number, ...timed: boolean[]) =>
    resetRows(timed.map((has, i) => ({ id: String(i), label: "w", usedPercent: 0, ...(has ? { resetsAt: 1_800_000_000_000 } : {}) })), height).map((w) => w.id);

  test("rows keep their reset line while there is room, the first rows first", () => {
    expect(shown(104, true, true)).toEqual(["0", "1"]); // 172px card
    expect(shown(104, true, true, true)).toEqual(["0"]); // a third window must not take the 5-hour reset away
    expect(shown(118, true, true, true)).toEqual(["0", "1"]); // 186px card: the 5-hour and 7-day resets stay
    expect(shown(118, true, true, true, true)).toEqual([]);
    expect(shown(104, true, true, true, true)).toEqual([]);
  });

  // an idle 5-hour window has no reset time
  test("a window without a reset time takes no room from the others", () => {
    expect(shown(104, false, true, true)).toEqual(["1"]);
    expect(shown(118, false, true, true)).toEqual(["1", "2"]);
  });
});

// A 2x1 Claude card on an iPad in landscape is 133px tall: "Credits: 12.4 USD" was drawn over "34% used, 66% left".
describe("quota card extras line", () => {
  test("is left out when the meter would not fit above it", () => {
    expect(showExtras(1, true, true, 133 - 32 - 34)).toBe(false);
  });
  test("shows when the meter still fits", () => {
    expect(showExtras(1, true, true, 156 - 32 - 34)).toBe(true);
    expect(showExtras(1, true, true, METER_H + 18)).toBe(true);
  });
  test("other charts size themselves to the room left, so they keep it", () => {
    expect(showExtras(1, true, false, 133 - 32 - 34)).toBe(true);
  });
  test("an error row above the meter takes room too", () => {
    // 156px card: the meter and extras fit, but not once an error row is shown as well
    expect(showExtras(1, true, true, 156 - 32 - 34)).toBe(true);
    expect(showExtras(1, true, true, 156 - 32 - 34 - ERR_ROW_H)).toBe(false);
  });
  test("never on a short card or without extras", () => {
    expect(showExtras(1, false, true, 500)).toBe(false);
    expect(showExtras(0, true, true, 500)).toBe(false);
  });
});
