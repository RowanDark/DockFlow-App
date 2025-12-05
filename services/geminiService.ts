import { GoogleGenAI, Type } from "@google/genai";
import { Dock, AIProposedBooking } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseBookingIntent = async (
  prompt: string,
  docks: Dock[],
  currentDate: Date
): Promise<AIProposedBooking | null> => {
  try {
    const todayStr = currentDate.toISOString().split('T')[0];
    const dockNames = docks.map(d => `${d.name} (ID: ${d.id})`).join(', ');

    const systemInstruction = `
      You are a logistics scheduling assistant.
      Today is ${todayStr}.
      Available Docks: ${dockNames}.
      
      Extract booking details from the user's natural language request.
      Return a JSON object with the proposed schedule.
      If the user does not specify a dock, pick the most suitable one (General by default).
      If the user does not specify a duration, assume 1 hour.
      If the user does not specify a company, use "Unknown".
      
      Ensure 'dateStr' is in YYYY-MM-DD format.
      'startHour' should be a number (0-23).
      'durationHours' should be a number.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dockId: { type: Type.STRING },
            company: { type: Type.STRING },
            dateStr: { type: Type.STRING },
            startHour: { type: Type.NUMBER },
            durationHours: { type: Type.NUMBER },
            notes: { type: Type.STRING }
          },
          required: ["dockId", "company", "dateStr", "startHour", "durationHours"]
        }
      }
    });

    if (!response.text) return null;
    
    const data = JSON.parse(response.text) as AIProposedBooking;
    return data;
  } catch (error) {
    console.error("Gemini parsing error:", error);
    return null;
  }
};
