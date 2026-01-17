/**
 * Image Cropper Component - Photo Upload and Editing
 * 
 * @description Interactive image cropper with zoom and fit controls.
 * Allows users to upload and crop profile photos to 110x110px for email signatures.
 * Converts images to base64 format for email client compatibility.
 * Features drag-to-reposition, zoom controls, and fit-to-frame functionality.
 */

import { useRef, useState, useEffect } from "react";

interface Props {
  imageFile: File;
  onCropComplete: (croppedImage: string) => void;
  onCancel: () => void;
}

export default function ImageCropper({ imageFile, onCropComplete, onCancel }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 200, height: 200 });
  const [initialCrop, setInitialCrop] = useState({ x: 0, y: 0, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };

    img.onload = () => {
      setImage(img);
      // Ustaw początkowy crop na środku
      const size = Math.min(img.width, img.height);
      const initial = {
        x: (img.width - size) / 2,
        y: (img.height - size) / 2,
        width: size,
        height: size,
      };
      setCrop(initial);
      setInitialCrop(initial);
      setScale(300 / size); // Skaluj do 300px dla wygody
    };

    reader.readAsDataURL(imageFile);
  }, [imageFile]);

  useEffect(() => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    canvas.width = 300;
    canvas.height = 300;

    // Wyczyść canvas
    ctx.clearRect(0, 0, 300, 300);

    // Rysuj całe zdjęcie w tle (przyciemnione)
    ctx.globalAlpha = 0.3;
    ctx.drawImage(image, 0, 0, image.width, image.height, 0, 0, 300, (image.height / image.width) * 300);
    
    // Rysuj wycięty obszar
    ctx.globalAlpha = 1;
    ctx.drawImage(
      image,
      crop.x, crop.y, crop.width, crop.height,
      0, 0, 300, 300
    );

    // Rysuj ramkę
    ctx.strokeStyle = "#c12731";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 298, 298);
  }, [image, crop]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !image) return;

    const dx = (e.clientX - dragStart.x) / scale;
    const dy = (e.clientY - dragStart.y) / scale;

    setCrop((prev) => ({
      ...prev,
      x: Math.max(0, Math.min(image.width - prev.width, prev.x - dx)),
      y: Math.max(0, Math.min(image.height - prev.height, prev.y - dy)),
    }));

    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!image) return;

    setCrop((prev) => {
      // Proporcjonalna zmiana rozmiaru - 10% aktualnego rozmiaru
      const delta = direction === 'in' ? -prev.width * 0.1 : prev.width * 0.1;
      const newWidth = Math.max(100, Math.min(image.width, prev.width + delta));
      const newHeight = Math.max(100, Math.min(image.height, prev.height + delta));

      // Zachowaj środek kadru
      const centerX = prev.x + prev.width / 2;
      const centerY = prev.y + prev.height / 2;

      return {
        x: Math.max(0, Math.min(image.width - newWidth, centerX - newWidth / 2)),
        y: Math.max(0, Math.min(image.height - newHeight, centerY - newHeight / 2)),
        width: newWidth,
        height: newHeight,
      };
    });
  };

  const handleReset = () => {
    setCrop(initialCrop);
  };

  const handleFitWidth = () => {
    if (!image) return;
    setCrop({
      x: 0,
      y: (image.height - image.width) / 2,
      width: image.width,
      height: image.width,
    });
  };

  const handleFitHeight = () => {
    if (!image) return;
    setCrop({
      x: (image.width - image.height) / 2,
      y: 0,
      width: image.height,
      height: image.height,
    });
  };

  const handleCrop = () => {
    if (!image) return;

    const canvas = document.createElement("canvas");
    // Używamy 2x rozdzielczości (220x220) dla lepszej jakości
    canvas.width = 220;
    canvas.height = 220;
    const ctx = canvas.getContext("2d")!;
    
    // Włącz wygładzanie dla lepszej jakości
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      image,
      crop.x, crop.y, crop.width, crop.height,
      0, 0, 220, 220
    );

    // PNG nie ma kompresji stratnej, więc zachowa pełną jakość
    onCropComplete(canvas.toDataURL("image/png"));
  };

  // Pobierz theme z dokumentu
  const isDarkMode = document.documentElement.getAttribute("data-theme") === "dark";
  const modalBg = isDarkMode ? "#2d2d2d" : "white";
  const textColor = isDarkMode ? "#e0e0e0" : "rgb(69, 85, 96)";
  const borderColor = isDarkMode ? "#404040" : "#e0e0e0";

  return (
    <div style={{ 
      position: "fixed", 
      top: 0, 
      left: 0, 
      right: 0, 
      bottom: 0, 
      background: "rgba(0,0,0,0.85)", 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center",
      zIndex: 1000,
      backdropFilter: "blur(4px)"
    }}>
      <div style={{ 
        background: modalBg, 
        padding: "2rem", 
        borderRadius: "12px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        maxWidth: "90vw"
      }}>
        <h3 style={{ 
          margin: "0 0 1.5rem 0",
          color: "rgb(193, 39, 49)",
          fontFamily: "Arial, sans-serif",
          fontSize: "1.3rem",
          fontWeight: "600"
        }}>Przytnij zdjęcie</h3>
        
        <p style={{
          margin: "0 0 1rem 0",
          color: textColor,
          fontSize: "0.9rem",
          fontFamily: "Arial, sans-serif"
        }}>Przeciągnij zdjęcie aby dopasować kadr</p>
        
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ 
            border: "2px solid rgb(193, 39, 49)", 
            cursor: isDragging ? "grabbing" : "grab",
            display: "block",
            marginBottom: "1rem",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
          }}
        />
        
        <div style={{ 
          display: "flex", 
          gap: "0.75rem", 
          marginBottom: "1rem",
          justifyContent: "center",
          flexWrap: "wrap"
        }}>
          <button 
            onClick={() => handleZoom('in')}
            style={{
              padding: "0.6rem 1.2rem",
              border: "2px solid rgb(193, 39, 49)",
              background: modalBg,
              color: "rgb(193, 39, 49)",
              borderRadius: "6px",
              cursor: "pointer",
              fontFamily: "Arial, sans-serif",
              fontWeight: "600",
              fontSize: "0.9rem",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgb(193, 39, 49)";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = modalBg;
              e.currentTarget.style.color = "rgb(193, 39, 49)";
            }}
          >🔍+ Przybliż</button>
          
          <button 
            onClick={() => handleZoom('out')}
            style={{
              padding: "0.6rem 1.2rem",
              border: "2px solid rgb(193, 39, 49)",
              background: modalBg,
              color: "rgb(193, 39, 49)",
              borderRadius: "6px",
              cursor: "pointer",
              fontFamily: "Arial, sans-serif",
              fontWeight: "600",
              fontSize: "0.9rem",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgb(193, 39, 49)";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = modalBg;
              e.currentTarget.style.color = "rgb(193, 39, 49)";
            }}
          >🔍− Oddal</button>

          <button 
            onClick={handleReset}
            style={{
              padding: "0.6rem 1.2rem",
              border: "2px solid rgb(69, 85, 96)",
              background: modalBg,
              color: "rgb(69, 85, 96)",
              borderRadius: "6px",
              cursor: "pointer",
              fontFamily: "Arial, sans-serif",
              fontWeight: "600",
              fontSize: "0.9rem",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgb(69, 85, 96)";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = modalBg;
              e.currentTarget.style.color = "rgb(69, 85, 96)";
            }}
          >↻ Reset</button>
        </div>

        <div style={{ 
          display: "flex", 
          gap: "0.75rem", 
          marginBottom: "1.5rem",
          justifyContent: "center"
        }}>
          <button 
            onClick={handleFitWidth}
            style={{
              padding: "0.5rem 1rem",
              border: `1px solid ${borderColor}`,
              background: modalBg,
              color: textColor,
              borderRadius: "4px",
              cursor: "pointer",
              fontFamily: "Arial, sans-serif",
              fontSize: "0.85rem",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = isDarkMode ? "#404040" : "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = modalBg;
            }}
          >↔ Dopasuj szerokość</button>
          
          <button 
            onClick={handleFitHeight}
            style={{
              padding: "0.5rem 1rem",
              border: `1px solid ${borderColor}`,
              background: modalBg,
              color: textColor,
              borderRadius: "4px",
              cursor: "pointer",
              fontFamily: "Arial, sans-serif",
              fontSize: "0.85rem",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = isDarkMode ? "#404040" : "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = modalBg;
            }}
          >↕ Dopasuj wysokość</button>
        </div>
        
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button onClick={handleCrop} style={{ 
            background: "rgb(193, 39, 49)", 
            color: "white", 
            border: "none", 
            padding: "0.9rem 2rem",
            cursor: "pointer",
            borderRadius: "6px",
            fontFamily: "Arial, sans-serif",
            fontWeight: "600",
            fontSize: "1rem",
            flex: 1,
            transition: "all 0.2s",
            boxShadow: "0 2px 8px rgba(193, 39, 49, 0.3)"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgb(168, 28, 39)";
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(193, 39, 49, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgb(193, 39, 49)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(193, 39, 49, 0.3)";
          }}
          >
            ✓ Potwierdź
          </button>
          
          <button onClick={onCancel} style={{ 
            background: isDarkMode ? "#3a3a3a" : "#f5f5f5", 
            border: `2px solid ${borderColor}`, 
            padding: "0.9rem 2rem",
            cursor: "pointer",
            borderRadius: "6px",
            fontFamily: "Arial, sans-serif",
            fontWeight: "600",
            fontSize: "1rem",
            color: textColor,
            flex: 1,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = isDarkMode ? "#4a4a4a" : "#e0e0e0";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = isDarkMode ? "#3a3a3a" : "#f5f5f5";
          }}
          >
            ✕ Anuluj
          </button>
        </div>
      </div>
    </div>
  );
}
