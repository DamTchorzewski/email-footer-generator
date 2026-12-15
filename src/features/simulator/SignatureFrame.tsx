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
      if (!doc?.documentElement) return;
      setHeight(Math.max(minHeight, doc.documentElement.scrollHeight));
      observer?.disconnect();
      observer = new ResizeObserver(() => {
        setHeight(Math.max(minHeight, doc.documentElement.scrollHeight));
      });
      observer.observe(doc.documentElement);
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
