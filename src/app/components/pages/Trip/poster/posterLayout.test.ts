import { describe, expect, it } from "vitest";
import type { Font } from "../image/canvas";
import type { PosterContent, PosterDay } from "./content";
import { COVER_HEIGHT, POSTER_WIDTH, layoutPoster, type PosterPage } from "./posterLayout";

// Wide enough letters to make long texts wrap.
const measure = (text: string, font: Font) => text.length * font.size * 0.5;

const day = (number: number, plans = 1): PosterDay => ({
  day: String(number),
  weekday: "Thu",
  plans: Array.from({ length: plans }, (_, index) => ({
    time: "9:00 AM",
    title: `Plan ${number}.${index}`,
    detail: "General Luna port. Bring cash for the entrance fees and a dry bag",
  })),
});

const content = (days: PosterDay[], name = "Siargao"): PosterContent => ({
  name,
  when: "Feb 11 to 15, General Luna",
  groupName: "Barkada",
  days,
});

const words = (page: PosterPage) => page.texts.map(({ text }) => text);
const planTitles = (pages: PosterPage[]) => pages.flatMap(words).filter((text) => text.startsWith("Plan "));

function expectNoOverlap(page: PosterPage) {
  const boxes = page.texts.map(({ text, x, y, font, align }) => {
    const width = measure(text, font);
    const left = align === "right" ? x - width : x;
    return { text, left, right: left + width, top: y - font.size * 0.75, bottom: y };
  });
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(POSTER_WIDTH);
    expect(box.bottom).toBeLessThanOrEqual(page.height);
  }
  for (const [index, a] of boxes.entries()) {
    for (const b of boxes.slice(index + 1)) {
      const apart = a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
      expect(apart, `"${a.text}" overlaps "${b.text}"`).toBe(true);
    }
  }
}

describe("layoutPoster", () => {
  it("puts a short trip on one page without a page number", () => {
    const pages = layoutPoster(content([day(11), day(12, 3), day(13, 0)]), measure);
    expect(pages).toHaveLength(1);
    expect(pages[0].cover).toBe(true);
    expect(words(pages[0])).toContain("Free day");
    expect(words(pages[0]).some((text) => / of \d/.test(text))).toBe(false);
    expectNoOverlap(pages[0]);
  });

  it("keeps a long name inside the picture", () => {
    const name = "Our long birthday trip to the islands of Siargao and Dinagat";
    const [page] = layoutPoster(content([day(11)], name), (text, font) => text.length * font.size * 0.45);
    expect(name).toHaveLength(60);
    expect(`${page.texts[0].text} ${page.texts[1].text}`).toBe(name);
    expectNoOverlap(page);
    expect(page.texts[0].y - page.texts[0].font.size).toBeGreaterThan(0);
    expect(page.texts[0].y).toBeLessThan(COVER_HEIGHT);
  });

  it("breaks a long trip between days, within the height limit", () => {
    const days = Array.from({ length: 14 }, (_, index) => day(index + 1, 3));
    const pages = layoutPoster(content(days), measure);

    expect(pages.length).toBeGreaterThan(1);
    expect(pages.map((page) => page.cover)).toEqual(pages.map((_, index) => index === 0));
    expect(planTitles(pages)).toHaveLength(14 * 3);
    pages.forEach((page, index) => {
      expect(page.height).toBeLessThanOrEqual(5000);
      expect(words(page).some((text) => text.endsWith(`${index + 1} of ${pages.length}`))).toBe(true);
      // Every day on the page has all three of its plans there.
      expect(planTitles([page]).length % 3).toBe(0);
      expectNoOverlap(page);
    });
  });

  it("splits a day too long for one image between its plans, repeating the date", () => {
    const pages = layoutPoster(content([day(11, 60)]), measure);
    expect(pages.length).toBeGreaterThan(1);
    expect(planTitles(pages)).toEqual(Array.from({ length: 60 }, (_, index) => `Plan 11.${index}`));
    pages.forEach((page) => {
      expect(words(page)).toContain("11");
      expect(page.height).toBeLessThanOrEqual(5000);
    });
  });
});
