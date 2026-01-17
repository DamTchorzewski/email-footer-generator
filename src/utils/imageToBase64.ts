/**
 * Image to Base64 Converter - Photo Processing Utility
 * 
 * @description Converts uploaded image files to 110x110px base64-encoded PNG format.
 * Uses HTML5 Canvas API for image scaling and centering.
 * Ensures consistent photo dimensions for email signature compatibility.
 * 
 * @param file - The uploaded image file to convert
 * @returns Promise resolving to base64-encoded image data URL
 */

export const imageToBase64 = (file: File): Promise<string> =>
  new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = () => (img.src = reader.result as string);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 110;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!
      
      // Oblicz proporcje
      const scale = Math.max(size / img.width, size / img.height);
      const scaledWidth = img.width * scale;
      const scaledHeight = img.height * scale;
      
      // Wycentruj obraz
      const x = (size - scaledWidth) / 2;
      const y = (size - scaledHeight) / 2;
      
      ctx.drawImage(img, x, y, scaledWidth, scaledHeight);
      resolve(canvas.toDataURL("image/png"));
    };

    reader.readAsDataURL(file);
  });
