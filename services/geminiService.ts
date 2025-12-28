import type { MakeupState } from '../components/MakeupPanel';
import type { Adjustments } from '../components/AdjustmentPanel';

// Diese Funktion optimiert das Bild lokal im Browser, bevor es an unser Backend gesendet wird.
const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Datei konnte nicht gelesen werden."));
    reader.readAsDataURL(file);
  });
};

const optimizeImage = async (file: File | string, maxWidth = 1024, maxHeight = 1024): Promise<{ data: string; mimeType: string }> => {
  const src = typeof file === 'string' ? file : await fileToDataURL(file);

  return new Promise((resolve, reject) => {
    const img = new Image();
    
    if (src.startsWith('http')) {
        img.crossOrigin = "Anonymous";
    }
    
    img.onload = async () => {
      try {
        if ('decode' in img) await img.decode();

        let width = img.width;
        let height = img.height;
        
        if (width > height) {
            if (width > maxWidth) {
              height = Math.round(height * (maxWidth / width));
              width = maxWidth;
            }
        } else {
            if (height > maxHeight) {
              width = Math.round(width * (maxHeight / height));
              height = maxHeight;
            }
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Canvas Fehler: Speicher voll?");
        
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        
        const mimeType = 'image/jpeg';
        const quality = 0.85;
        const dataUrl = canvas.toDataURL(mimeType, quality);
        
        const parts = dataUrl.split(',');
        resolve({ data: parts[1], mimeType });
      } catch (e) { 
        reject(new Error("Bild-Verarbeitungsfehler (Canvas)")); 
      }
    };
    
    img.onerror = () => {
        reject(new Error("Bild ladefehler: Format wird nicht unterstützt oder Datei beschädigt."));
    };
    
    img.src = src;
  });
};


// Die editImage-Funktion ruft jetzt unsere sichere Netlify-Funktion auf.
export const editImage = async (
  imageInput: File | string, 
  prompt: string, 
  keepClothing: boolean = true,
  makeup: MakeupState,
  adjustments: Adjustments
): Promise<string> => {

  // 1. Bild lokal vorbereiten
  const { data: imageData, mimeType } = await optimizeImage(imageInput);

  // 2. Anfrage an unser Backend (.netlify/functions/edit-image) senden
  const response = await fetch('/.netlify/functions/edit-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      imageData,
      mimeType,
      prompt,
      keepClothing,
      makeup,
      adjustments,
    }),
  });

  // 3. Antwort vom Backend verarbeiten
  const result = await response.json();

  if (!response.ok) {
    // Wenn das Backend einen Fehler meldet, werfen wir ihn, damit die UI ihn anzeigen kann.
    throw new Error(result.error || 'Ein unbekannter Serverfehler ist aufgetreten.');
  }

  // Bei Erfolg geben wir die URL des generierten Bildes zurück.
  return result.imageUrl;
};