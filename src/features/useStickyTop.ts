import { useEffect, useState, type RefObject } from "react";

/**
 * The `top` of a sticky column: under the header when it fits the window; when it is taller, a negative top, so the
 * column scrolls with the page until its bottom shows and then stays (no scroll area inside the column).
 */
export function useStickyTop(ref: RefObject<HTMLElement | null>, header = 72, gap = 8): number {
  const [top, setTop] = useState(header);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setTop(Math.min(header, window.innerHeight - el.offsetHeight - gap));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [ref, header, gap]);
  return top;
}
