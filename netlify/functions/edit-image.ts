import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

// Diese Prompts sind jetzt Teil unseres sicheren Backends
const IDENTITY_LOCK = `
STRICT IDENTITY PRESERVATION:
Preserve the exact facial structure (eyes, nose, mouth, jawline) of the input person. 
Do not beautify, cartoonify or alter the person's identity. Output must look like the same person.
Blend lighting and shadows naturally to match the scene.
`;

const KEEP_CLOTHING_PROMPT = `Keep original clothing/outfit details.`;
const CHANGE_CLOTHING_PROMPT = `Adapt outfit to the scene.`;

const generateMakeupPrompt = (makeup: any): string => {
  if (!makeup) return '';
  const applied = Object.entries(makeup)
    .filter(([, value]) => value && value !== '')
    .map(([key, value]) => `${key}: ${value}`);
  if (applied.length === 0) return '';
  return `MAKEUP: ${applied.join(', ')}.`;
};

const generateAdjustmentsPrompt = (adjustments: any): string => {
  if (!adjustments) return '';
  const applied = Object.entries(adjustments)
    .filter(([, value]) => value !== 0)
    .map(([key, value]) => `${key}: ${typeof value === 'number' && value > 0 ? '+' : ''}${value}`);
  if (applied.length === 0) return '';
  return `ADJUSTMENTS: ${applied.join(', ')}.`;
};

// Fehler-Mapping findet jetzt sicher auf dem Server statt
const mapGeminiError = (e: any): string => {
  const msg = (e.message || JSON.stringify(e)).toLowerCase();
  const rawMessage = e.message || '';

  if (msg.includes('safety') || msg.includes('blocked')) {
      return `🛡️ Richtlinien-Verstoß: Das Bild wurde blockiert. Bitte neutraleren Prompt versuchen.`;
  }
  if (msg.includes('quota')) {
      return `🛑 Limit erreicht (Quota): Das API-Kontingent ist für heute erschöpft.`;
  }
  if (msg.includes('400') || msg.includes('invalid_argument')) {
      return `❌ Ungültige Anfrage (400): Bilddaten oder Prompt fehlerhaft. Server-Info: ${rawMessage}`;
  }
  if (msg.includes('key') || msg.includes('permission')) {
    return `🔑 API-Key Fehler: Der serverseitige API-Key ist ungültig oder hat keine Berechtigung.`
  }
  if (msg.includes('500') || msg.includes('internal')) {
      return `🔥 Google Serverfehler: Bitte später versuchen.`;
  }
  return `⚠️ Fehler: ${rawMessage.substring(0, 100) || 'Unbekannt'}`;
};

// Die Hauptfunktion, die von Netlify ausgeführt wird
export const handler = async (event: any) => {
  // Nur POST-Anfragen erlauben
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { 
        imageData, mimeType, prompt, keepClothing, makeup, adjustments 
    } = JSON.parse(event.body);

    // Initialisiere die AI mit dem geheimen Key aus den Netlify-Umgebungsvariablen
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const inputImagePart = { inlineData: { mimeType, data: imageData } };
    
    const editingPrompt = `
      ROLE: Professional VFX Retoucher.
      ${IDENTITY_LOCK}
      TASK: ${keepClothing ? KEEP_CLOTHING_PROMPT : CHANGE_CLOTHING_PROMPT}
      STYLE: ${prompt}
      ${generateMakeupPrompt(makeup)}
      ${generateAdjustmentsPrompt(adjustments)}
      EXECUTION: Photorealistic blending. Re-verify identity.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [{ text: editingPrompt.trim() }, inputImagePart] },
        config: {
          safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          ],
        }
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("Keine Antwort von der KI erhalten.");

    if (candidate.finishReason && candidate.finishReason !== 'STOP') {
        throw new Error(`Generierung gestoppt: ${candidate.finishReason}`);
    }

    const outputImagePart = candidate.content?.parts.find(p => p.inlineData);
    if (!outputImagePart?.inlineData) throw new Error("Die KI hat kein Bild zurückgegeben.");
    
    // FIX: Corrected typo from outputImageD to outputImagePart.inlineData.data and completed the file.
    const imageUrl = `data:${outputImagePart.inlineData.mimeType};base64,${outputImagePart.inlineData.data}`;
    
    return {
      statusCode: 200,
      body: JSON.stringify({ imageUrl }),
    };
  } catch (error) {
    const errorMessage = mapGeminiError(error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: errorMessage }),
    };
  }
};
