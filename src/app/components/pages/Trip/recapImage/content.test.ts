import { expect, it } from "vitest";
import type { RecapStats } from "../overview/recapStats";
import { recapLines } from "./content";

const stats: RecapStats = {
  days: 5,
  people: 4,
  total: 20900,
  average: 5225,
  payers: [{ name: "Ana", amount: 20900 }],
  paymentsLeft: 2,
};

it("gives the trip in numbers, without anyone's name", () => {
  const lines = recapLines(stats, true);
  expect(lines).toEqual([
    { value: "5", label: "days" },
    { value: "4", label: "people made it" },
    { value: "₱20,900", label: "spent together" },
    { value: "₱5,225", label: "average each" },
  ]);
  expect(JSON.stringify(lines)).not.toContain("Ana");
});

it("doesn't mention money when it is left out", () => {
  expect(JSON.stringify(recapLines(stats, false))).not.toMatch(/₱|spent|average/);
});

it("leaves out money when there is none, and the average when nobody went", () => {
  expect(recapLines({ ...stats, total: 0, average: null }, true)).toHaveLength(2);
  expect(recapLines({ ...stats, people: 1, days: 1, average: null }, true).map(({ label }) => label)).toEqual([
    "day",
    "person made it",
    "spent together",
  ]);
});
