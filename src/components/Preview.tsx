/**
 * Preview Component - Real-time Signature Display
 * 
 * @description Renders the generated HTML signature in a preview container.
 * Uses a static light background to ensure consistent display regardless of theme.
 * Prevents CSS inheritance issues that could affect signature appearance in email clients.
 */

interface Props {
  html: string;
}

export default function Preview({ html }: Props) {
  return (
    <div className="preview-content">
      <div
        style={{ 
          background: "#fafafa",
          border: "1px solid #e0e0e0", 
          padding: "2rem",
          borderRadius: "6px",
          minHeight: "400px",
          color: "#000000"
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
