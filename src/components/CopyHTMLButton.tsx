/**
 * Copy HTML Button Component - Clipboard and Instructions
 * 
 * @description Provides one-click HTML copying to clipboard functionality.
 * Includes installation instructions modal with step-by-step guides for:
 * - Outlook (Windows desktop application)
 * - Gmail (web interface)
 * 
 * Uses the Clipboard API for reliable HTML content copying.
 */

import { useState } from "react";

interface Props {
  html: string;
}

export default function CopyHTMLButton({ html }: Props) {
  const [copied, setCopied] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const copy = async () => {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
      }),
    ]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button onClick={copy} style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.5rem"
      }}>
        {copied ? (
          <>
            <span>✓</span>
            <span>Skopiowano!</span>
          </>
        ) : (
          <>
            <span>📋</span>
            <span>Skopiuj podpis</span>
          </>
        )}
      </button>

      <button 
        onClick={() => setShowInstructions(true)}
        style={{
          width: "100%",
          padding: "1rem",
          background: "transparent",
          color: "var(--proffico-red)",
          border: "2px solid var(--proffico-red)",
          borderRadius: "4px",
          fontSize: "1rem",
          fontWeight: "600",
          cursor: "pointer",
          transition: "all 0.2s",
          marginTop: "0.75rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--proffico-red)";
          e.currentTarget.style.color = "white";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = "var(--proffico-red)";
        }}
      >
        <span>❓</span>
        <span>Jak wgrać podpis</span>
      </button>

      {showInstructions && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10000,
          padding: "1rem"
        }}
        onClick={() => setShowInstructions(false)}
        >
          <div style={{
            background: document.documentElement.getAttribute("data-theme") === "dark" ? "#2d2d2d" : "white",
            borderRadius: "8px",
            padding: "2rem",
            maxWidth: "700px",
            maxHeight: "90vh",
            overflow: "auto",
            position: "relative",
            color: document.documentElement.getAttribute("data-theme") === "dark" ? "#e0e0e0" : "rgb(69, 85, 96)"
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowInstructions(false)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "transparent",
                border: "none",
                fontSize: "1.5rem",
                cursor: "pointer",
                color: document.documentElement.getAttribute("data-theme") === "dark" ? "#e0e0e0" : "rgb(69, 85, 96)",
                padding: "0.25rem 0.5rem"
              }}
            >
              ✕
            </button>

            <h2 style={{ 
              marginTop: 0, 
              marginBottom: "1.5rem",
              color: "var(--proffico-red)",
              fontSize: "1.5rem"
            }}>
              ✉️ Jak wgrać podpis e-mail (Windows)
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
              <div>
                <h3 style={{ 
                  color: "var(--proffico-red)",
                  fontSize: "1.2rem",
                  marginTop: 0,
                  marginBottom: "1rem"
                }}>
                  📧 Outlook (Windows)
                </h3>
                <ol style={{ 
                  lineHeight: "1.8",
                  paddingLeft: "1.5rem",
                  margin: 0
                }}>
                  <li>Kliknij przycisk <strong>„Skopiuj podpis"</strong> powyżej</li>
                  <li>Otwórz Outlook</li>
                  <li>Kliknij ikonę <strong>⚙️ Ustawienia</strong> (prawy górny róg)</li>
                  <li>Przejdź do <strong>Konta → Podpisy</strong></li>
                  <li>Kliknij <strong>+ Dodaj podpis</strong></li>
                  <li>W polu edycji wklej skopiowaną stopkę (<strong>Ctrl+V</strong>)</li>
                  <li>Ustaw podpis jako domyślny dla:
                    <ul style={{ marginTop: "0.5rem" }}>
                      <li>nowych wiadomości</li>
                      <li>odpowiedzi/przekazań</li>
                    </ul>
                  </li>
                  <li>Zapisz zmiany</li>
                </ol>
              </div>

              <div>
                <h3 style={{ 
                  color: "var(--proffico-red)",
                  fontSize: "1.2rem",
                  marginTop: 0,
                  marginBottom: "1rem"
                }}>
                  📧 Gmail (Windows)
                </h3>
                <ol style={{ 
                  lineHeight: "1.8",
                  paddingLeft: "1.5rem",
                  margin: 0
                }}>
                  <li>Kliknij przycisk <strong>„Skopiuj podpis"</strong> powyżej</li>
                  <li>Otwórz Gmail w przeglądarce</li>
                  <li>Kliknij ikonę <strong>⚙️ Ustawienia</strong> (prawy górny róg)</li>
                  <li>Wybierz <strong>Zobacz wszystkie ustawienia</strong></li>
                  <li>Przewiń do sekcji <strong>Podpis</strong></li>
                  <li>Utwórz nowy podpis (jeśli nie istnieje)</li>
                  <li>Wklej skopiowaną stopkę (<strong>Ctrl+V</strong>)</li>
                  <li>Przewiń na dół strony i kliknij <strong>Zapisz zmiany</strong></li>
                </ol>
              </div>
            </div>

            <div style={{
              marginTop: "2rem",
              padding: "1rem",
              background: document.documentElement.getAttribute("data-theme") === "dark" ? "#1a1a1a" : "#f5f5f5",
              borderRadius: "6px",
              fontSize: "0.9rem",
              lineHeight: "1.6"
            }}>
              <strong>💡 Wskazówka:</strong> Jeśli obrazki się nie wyświetlają, upewnij się że klient email ma włączoną opcję wyświetlania obrazów z zewnętrznych źródeł (zdjęcia są osadzone jako base64).
            </div>
          </div>
        </div>
      )}
    </>
  );
}
