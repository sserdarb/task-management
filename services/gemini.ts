import { GoogleGenAI } from '@google/genai';
import { getToken } from './apiClient';

// Gemini anahtarı tarayıcıya gömülmez: istekler uygulamanın kendi Express
// sunucusundaki /gemini vekiline gider; sunucu oturumu doğrular ve anahtarı ekler.
export function geminiIstemcisi(): GoogleGenAI {
  const b: string = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
  const kok = b.endsWith('/') ? b : `${b}/`;
  const token = getToken();
  return new GoogleGenAI({
    apiKey: 'sunucu-vekili',
    httpOptions: {
      baseUrl: `${window.location.origin}${kok}gemini/`,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
  });
}
