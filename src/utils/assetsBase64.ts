/**
 * Assets Base64 Converter - Image Embedding Utility
 * 
 * @description Converts all static image assets to base64 format for email compatibility.
 * Lazy-loads and caches converted assets to optimize performance.
 * Includes company logos, social media icons, and certification badges.
 * 
 * Base64 embedding ensures images display correctly in email clients that block external resources.
 */

// Import images and convert to base64 data URLs for email compatibility
import logoDark from '../assets/logoDark.png';
import web from '../assets/web.png';
import fb from '../assets/fb.png';
import location from '../assets/location.png';
import certPZH from '../assets/certPZH.png';
import certAQUA from '../assets/certAQUA.png';
import certISO from '../assets/certISO.png';

// Function to convert image URL to base64
async function urlToBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

// Convert all images to base64 at module load time
let assetsBase64: {
  logoDark: string;
  web: string;
  fb: string;
  location: string;
  certPZH: string;
  certAQUA: string;
  certISO: string;
} | null = null;

export async function getAssetsBase64() {
  if (!assetsBase64) {
    assetsBase64 = {
      logoDark: await urlToBase64(logoDark),
      web: await urlToBase64(web),
      fb: await urlToBase64(fb),
      location: await urlToBase64(location),
      certPZH: await urlToBase64(certPZH),
      certAQUA: await urlToBase64(certAQUA),
      certISO: await urlToBase64(certISO),
    };
  }
  return assetsBase64;
}
