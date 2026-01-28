import { GoogleGenerativeAI, Content } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    if (!API_KEY) {
      console.error("Gemini API Key is missing. Check .env file.");
    }
    this.genAI = new GoogleGenerativeAI(API_KEY || "");
    this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
  }

  async streamChat(prompt: string, context: string, history: Content[] = []) {
    if (!API_KEY) throw new Error("API Key missing");

    const chat = this.model.startChat({
      history: history,
    });

    const fullPrompt = context 
        ? `Context Information:\n${context}\n\nUser Request: ${prompt}`
        : prompt;

    const result = await chat.sendMessageStream(fullPrompt);
    return result.stream;
  }
  
  async generateContent(prompt: string) {
       const result = await this.model.generateContent(prompt);
       return result.response.text();
  }
}

export const geminiService = new GeminiService();
