
import { GoogleGenAI, Type } from "@google/genai";
import { SmartEventResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseEventWithGemini = async (input: string): Promise<SmartEventResponse | null> => {
  try {
    const now = new Date();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Current time is: ${now.toISOString()}. Parse the following event: "${input}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            startDate: { type: Type.STRING, description: "ISO 8601 Date string" },
            endDate: { type: Type.STRING, description: "ISO 8601 Date string" },
            description: { type: Type.STRING }
          },
          required: ["title", "startDate", "endDate"]
        }
      }
    });

    const text = response.text?.trim();
    if (text) {
      return JSON.parse(text);
    }
    return null;
  } catch (error) {
    console.error("Gemini Parse Error:", error);
    return null;
  }
};
