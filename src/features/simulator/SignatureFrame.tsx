import { useEffect, useRef, useState } from "react";

/**
 * Shows HTML in a sandboxed iframe (no scripts, no navigation) that grows with its content. The parent reads the
 * height, so the frame needs `allow-same-origin`; without `allow-scripts` nothing inside can run.
 */
export function SignatureFrame({
  html,
  title,
  className,
  minHeight = 80,
}: {
  html: string;
  title: string;
  className?: string;
  minHeight?: number;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(minHeight);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;
    const measure = () => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      // the body's own height, not the document's: the document is never shorter than the frame, so it could
      // only grow
      const fit = () =>
        setHeight(Math.max(minHeight, Math.ceil(doc.body.getBoundingClientRect().height)));
      fit();
      observer?.disconnect();
      observer = new ResizeObserver(fit);
      observer.observe(doc.body);
    };
    frame.addEventListener("load", measure);
    return () => {
      frame.removeEventListener("load", measure);
      observer?.disconnect();
    };
  }, [minHeight]);

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={html}
      sandbox="allow-same-origin"
      className={className}
      style={{ height, width: "100%", border: 0, display: "block" }}
    />
  );
}
