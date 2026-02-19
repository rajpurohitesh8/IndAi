import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "dummy_key" });

export const geminiService = {
  async *streamChat(message: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[]) {
    if (!process.env.GEMINI_API_KEY) {
      yield "Error: GEMINI_API_KEY is not configured. Please add it to your environment variables.";
      return;
    }
    const stream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
    });

    for await (const chunk of stream) {
      yield chunk.text;
    }
  }
};
