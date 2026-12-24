import { clamp } from "./scrollMath";

const COUNT_MS = 1600;

function countUp(element: HTMLElement) {
  const target = Number(element.dataset.count);
  const prefix = element.dataset.pre ?? "";
  const startedAt = performance.now();
  const step = (now: number) => {
    const progress = clamp((now - startedAt) / COUNT_MS);
    element.textContent = prefix + Math.round(target * (1 - (1 - progress) ** 4)).toLocaleString("en-US");
    if (progress < 1 && element.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function once(elements: NodeListOf<HTMLElement>, options: IntersectionObserverInit, run: (el: HTMLElement) => void) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      run(entry.target as HTMLElement);
      observer.unobserve(entry.target);
    }
  }, options);
  elements.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

/** Plays each [data-in] entrance and [data-count] number the first time it is on screen. */
export function watchEntrances(root: HTMLElement) {
  const stopEntrances = once(
    root.querySelectorAll<HTMLElement>("[data-in]"),
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    (element) => element.setAttribute("data-on", ""),
  );
  const stopCounts = once(root.querySelectorAll<HTMLElement>("[data-count]"), { threshold: 0.6 }, countUp);
  return () => {
    stopEntrances();
    stopCounts();
  };
}

/** Marks sections on or near the screen with data-live: only those animate and get their own GPU layers. */
export function watchLiveSections(root: HTMLElement) {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-live", entry.isIntersecting)),
    { rootMargin: "25% 0px" },
  );
  root.querySelectorAll("section").forEach((section) => observer.observe(section));
  return () => observer.disconnect();
}
