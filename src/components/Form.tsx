/**
 * Form Component - Signature Data Input
 * 
 * @description Provides a 4-column grid layout form for entering signature details.
 * Includes language selection, personal information, contact details, and photo upload.
 * Features photo editing capability when a photo is already uploaded.
 */

import { useState, useRef } from "react";
import type { SignatureData } from "../App";
import ImageCropper from "./ImageCropper";

interface Props {
  data: SignatureData;
  onChange: (data: SignatureData) => void;
}

export default function Form({ data, onChange }: Props) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof SignatureData, value: string) =>
    onChange({ ...data, [key]: value });

  const closingsPL = [
    { value: "", label: "Brak" },
    { value: "Z uszanowaniem", label: "Z uszanowaniem" },
    { value: "Z poważaniem", label: "Z poważaniem" },
    { value: "Pozdrawiam", label: "Pozdrawiam" },
    { value: "Serdecznie pozdrawiam", label: "Serdecznie pozdrawiam" },
    { value: "Łączę pozdrowienia", label: "Łączę pozdrowienia" },
  ];

  const closingsEN = [
    { value: "", label: "None" },
    { value: "Best regards", label: "Best regards" },
    { value: "Kind regards", label: "Kind regards" },
    { value: "Sincerely", label: "Sincerely" },
    { value: "Regards", label: "Regards" },
    { value: "Warm regards", label: "Warm regards" },
  ];

  const closings = data.language === "pl" ? closingsPL : closingsEN;

  return (
    <div className="form-container">
      <h3 style={{ marginBottom: "1.5rem" }}>Ustawienia ogólne</h3>
      
      <div className="form-grid">
        <div className="form-section">
          <h4>Język</h4>
          
          <div className="form-group">
            <label>Język</label>
            <select value={data.language} onChange={(e) => {
              set("language", e.target.value);
              set("closing", "");
            }}>
              <option value="pl">Polski</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="form-group">
            <label>Podpis</label>
            <select value={data.closing} onChange={(e) => set("closing", e.target.value)}>
              {closings.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Kolor czcionki</label>
            <select value={data.textColor} onChange={(e) => set("textColor", e.target.value)}>
              <option value="black">Czarny (stanowisko czerwone)</option>
              <option value="blue">Niebieski</option>
            </select>
          </div>
        </div>

        <div className="form-section">
          <h4>Dane osobowe</h4>
          
          <div className="form-group">
            <label>Imię</label>
            <input placeholder="Jan" onChange={(e) => set("firstName", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Nazwisko</label>
            <input placeholder="Kowalski" onChange={(e) => set("lastName", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Stanowisko</label>
            <input placeholder="Specjalista ds. Sprzedaży" onChange={(e) => set("position", e.target.value)} />
          </div>
        </div>

        <div className="form-section">
          <h4>Kontakt</h4>
          
          <div className="form-group">
            <label>Email</label>
            <input placeholder="jan.kowalski@proffico.com" type="email" onChange={(e) => set("email", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Telefon</label>
            <input placeholder="+48 22 123 45 67" onChange={(e) => set("phone", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Mobile</label>
            <input placeholder="+48 500 123 456" onChange={(e) => set("mobile", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Fax</label>
            <input placeholder="+48 22 123 45 68" onChange={(e) => set("fax", e.target.value)} />
          </div>
        </div>

        <div className="form-section">
          <h4>Zdjęcie</h4>
          <div className="form-group">
            {data.photo && !imageFile && (
              <div style={{ 
                display: "flex", 
                flexDirection: "column", 
                alignItems: "flex-end",
                gap: "0.75rem",
                marginBottom: "1rem"
              }}>
                <img 
                  src={data.photo} 
                  alt="Podgląd zdjęcia" 
                  style={{ 
                    width: "100px", 
                    height: "100px", 
                    objectFit: "cover", 
                    borderRadius: "50%",
                    border: "2px solid var(--proffico-border)"
                  }} 
                />
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (!e.target.files?.[0]) return;
                setImageFile(e.target.files[0]);
              }}
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: "0.5rem 1rem",
                background: "transparent",
                border: "2px solid var(--proffico-red)",
                color: "var(--proffico-red)",
                borderRadius: "4px",
                cursor: "pointer",
                fontFamily: "Arial, sans-serif",
                fontWeight: "600",
                fontSize: "0.85rem",
                transition: "all 0.2s",
                width: "100%"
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
              📁 Wybierz plik
            </button>
            {data.photo && !imageFile && (
              <button
                type="button"
                onClick={() => {
                  fetch(data.photo)
                    .then(res => res.blob())
                    .then(blob => {
                      const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
                      setImageFile(file);
                    });
                }}
                style={{
                  padding: "0.5rem 1rem",
                  background: "transparent",
                  border: "2px solid var(--proffico-red)",
                  color: "var(--proffico-red)",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontFamily: "Arial, sans-serif",
                  fontWeight: "600",
                  fontSize: "0.85rem",
                  transition: "all 0.2s",
                  width: "100%",
                  marginTop: "0.5rem"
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
                ✏️ Edytuj zdjęcie
              </button>
            )}
          </div>
        </div>
      </div>

      {imageFile && (
        <ImageCropper
          imageFile={imageFile}
          onCropComplete={(croppedImage) => {
            set("photo", croppedImage);
            setImageFile(null);
            if (fileInputRef.current) {
              fileInputRef.current.value = "";
            }
          }}
          onCancel={() => {
            setImageFile(null);
            if (fileInputRef.current) {
              fileInputRef.current.value = "";
            }
          }}
        />
      )}
    </div>
  );
}
