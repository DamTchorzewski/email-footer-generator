/**
 * Email Footer Generator - Main Application Component
 * 
 * @description Main orchestrator component that manages the signature generation application.
 * Handles theme toggling, signature data state management, and coordinates all child components.
 */

import { useState, useEffect } from "react";
import Form from "./components/Form";
import Preview from "./components/Preview";
import VariantSelector from "./components/VariantSelector";
import CopyHTMLButton from "./components/CopyHTMLButton";
import { generateHTML } from "./utils/generateHTML";
import "./App.css";
import logoLight from "./assets/logoLight.png";

export interface SignatureData {
  firstName: string;
  lastName: string;
  position: string;
  email: string;
  phone: string;
  mobile: string;
  fax: string;
  photo: string;
  variant: "withPhoto" | "noPhoto" | "textOnly";
  language: "pl" | "en";
  closing: string;
  textColor: "black" | "blue";
}

const initialData: SignatureData = {
  firstName: "",
  lastName: "",
  position: "",
  email: "",
  phone: "",
  mobile: "",
  fax: "",
  photo: "",
  variant: "withPhoto",
  language: "pl",
  closing: "",
  textColor: "black",
};

export default function App() {
  const [data, setData] = useState<SignatureData>(initialData);
  const [html, setHtml] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    generateHTML(data).then(setHtml);
  }, [data]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === "light" ? "🌙" : "☀️"}
        </button>
        <img src={logoLight} alt="Proffico" className="app-logo" />
        <h1>Generator Podpisów Email</h1>
      </header>

      <div className="app-content">
        <aside className="sidebar">
          <div className="copy-section">
            <CopyHTMLButton html={html} />
          </div>
          
          <div className="variant-section">
            <h2>Wariant</h2>
            <VariantSelector
              value={data.variant}
              onChange={(variant) => setData({ ...data, variant })}
            />
          </div>
        </aside>

        <main className="main-section">
          <div className="preview-section">
            <h2>Podgląd</h2>
            <Preview html={html} />
          </div>
        </main>
        
        <div className="form-full-width">
          <Form data={data} onChange={setData} />
        </div>
      </div>
    </div>
  );
}
