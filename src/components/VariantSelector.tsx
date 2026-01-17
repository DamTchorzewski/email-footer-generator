/**
 * Variant Selector Component - Signature Layout Selector
 * 
 * @description Three-button selector for choosing signature layout variants:
 * - With Photo: Full signature with 110x110px photo
 * - No Photo: Complete signature without photo
 * - Text Only: Minimal text-based signature
 * 
 * Features reactive theme detection using MutationObserver for dynamic styling.
 */

import { useState, useEffect } from "react";

interface Props {
  value: "withPhoto" | "noPhoto" | "textOnly";
  onChange: (v: Props["value"]) => void;
}

export default function VariantSelector({ value, onChange }: Props) {
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.getAttribute("data-theme") === "dark"
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.getAttribute("data-theme") === "dark");
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  const inactiveBg = isDarkMode ? "#2d2d2d" : "white";
  const inactiveBorder = isDarkMode ? "#4a4a4a" : "#e0e0e0";
  const inactiveTextColor = isDarkMode ? "#b0b0b0" : "#7a7a7a";
  const activeTextColor = isDarkMode ? "#e0e0e0" : "rgb(69, 85, 96)";
  const hoverBg = isDarkMode ? "rgba(193, 39, 49, 0.15)" : "rgba(193, 39, 49, 0.02)";
  const activeBg = isDarkMode ? "rgba(193, 39, 49, 0.2)" : "rgba(193, 39, 49, 0.08)";
  
  const variants = [
    { value: "withPhoto", label: "Pełna (ze zdjęciem)", icon: "📷" },
    { value: "noPhoto", label: "Bez zdjęcia", icon: "📄" },
    { value: "textOnly", label: "Tylko tekst", icon: "📝" },
  ];

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "0.75rem"
    }}>
      {variants.map((v) => (
        <button
          key={v.value}
          onClick={() => onChange(v.value as any)}
          style={{
            padding: "1rem",
            border: value === v.value ? "2px solid rgb(193, 39, 49)" : `2px solid ${inactiveBorder}`,
            borderRadius: value === v.value ? "12px" : "6px",
            background: value === v.value ? activeBg : inactiveBg,
            cursor: "pointer",
            textAlign: "left",
            fontSize: "0.95rem",
            fontFamily: "Arial, sans-serif",
            fontWeight: value === v.value ? "600" : "normal",
            color: value === v.value ? activeTextColor : inactiveTextColor,
            transition: "all 0.2s",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem"
          }}
          onMouseEnter={(e) => {
            if (value !== v.value) {
              e.currentTarget.style.borderColor = "rgb(193, 39, 49)";
              e.currentTarget.style.background = hoverBg;
              e.currentTarget.style.color = activeTextColor;
            }
          }}
          onMouseLeave={(e) => {
            if (value !== v.value) {
              e.currentTarget.style.borderColor = inactiveBorder;
              e.currentTarget.style.background = inactiveBg;
              e.currentTarget.style.color = inactiveTextColor;
            }
          }}
        >
          <span style={{ fontSize: "1.5rem" }}>{v.icon}</span>
          <span>{v.label}</span>
        </button>
      ))}
    </div>
  );
}
