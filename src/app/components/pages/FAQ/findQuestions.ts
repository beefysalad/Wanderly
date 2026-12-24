import type { FaqCategory, FaqItem } from "./faqData";

/** Questions in a category whose question or answer contains the search text. */
export function findQuestions(items: FaqItem[], { category, search }: { category: FaqCategory; search: string }) {
  const text = search.trim().toLowerCase();
  return items.filter(
    (item) =>
      (category === "All" || item.category === category) &&
      (!text || `${item.question} ${item.answer}`.toLowerCase().includes(text)),
  );
}
