import { describe, expect, it } from "vitest";
import {
  daysBetween,
  isIsoDate,
  localIsoDate,
} from "../../../src/domain/review/calendar.js";

describe("calendar", () => {
  it.each(["2026-12-22", "2024-02-29"])("accepts %s", (value) => {
    expect(isIsoDate(value)).toBe(true);
  });

  it.each([
    "2026-13-01",
    "2026-02-30",
    "2025-02-29",
    "22/12/2026",
    "2026-1-2",
    "",
  ])("rejects %s", (value) => {
    expect(isIsoDate(value)).toBe(false);
  });

  it.each([
    ["2026-12-22", "2026-12-22", 0],
    ["2026-12-22", "2026-12-23", 1],
    ["2026-12-31", "2027-01-13", 13],
    ["2026-03-28", "2026-03-30", 2],
    ["2026-12-23", "2026-12-22", -1],
  ])("counts calendar days from %s to %s", (from, to, expected) => {
    expect(daysBetween(from, to)).toBe(expected);
  });

  it("formats a local date as YYYY-MM-DD", () => {
    expect(localIsoDate(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});
