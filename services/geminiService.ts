import { GoogleGenAI, Type } from "@google/genai";
import { ReflectionContent } from "../types";

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a daily reflection, short prayer, and action item based on a bible verse.
 */
export const generateDailyReflection = async (verseText: string, verseReference: string): Promise<ReflectionContent> => {
  try {
    const prompt = `
      Read this Bible verse: "${verseText}" (${verseReference}).
      Generate a brief, uplifting spiritual reflection, a short personal prayer, and a small practical action item for today.
      Keep it encouraging and focused on personal growth.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            thought: { type: Type.STRING, description: "A 2-3 sentence theological reflection." },
            prayer: { type: Type.STRING, description: "A short, 1-2 sentence prayer related to the verse." },
            actionItem: { type: Type.STRING, description: "A simple, actionable task for the believer to do today." }
          },
          required: ["thought", "prayer", "actionItem"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ReflectionContent;
    }
    throw new Error("Empty response from AI");

  } catch (error) {
    console.error("Error generating reflection:", error);
    return {
      thought: "Reflect on how this verse applies to your current season of life. God's word is a lamp unto our feet.",
      prayer: "Lord, help me to understand your word and apply it to my heart today. Amen.",
      actionItem: "Take 5 minutes of silence to meditate on this verse."
    };
  }
};

/**
 * Chat with a "Pastoral" AI assistant.
 */
export const sendPastoralChatMessage = async (history: {role: 'user' | 'model', text: string}[], newMessage: string) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: "You are a warm, wise, and compassionate pastoral assistant. You provide biblical encouragement, explain theology simply, and offer prayerful support. Keep answers concise (under 100 words) unless asked for more depth. Use a gentle, supportive tone."
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I apologize, but I'm having trouble connecting right now. Let's pray for patience and try again in a moment.";
  }
};