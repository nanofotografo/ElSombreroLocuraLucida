
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "./constants";

export class GeminiChatService {
  private ai: GoogleGenAI;
  private chat: Chat;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
    this.chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.9,
      },
    });
  }

  async sendMessage(message: string): Promise<string> {
    const response: GenerateContentResponse = await this.chat.sendMessage({ message });
    return response.text || "Vaya, mi taza de té parece estar vacía de palabras...";
  }

  async *sendMessageStream(message: string) {
    const responseStream = await this.chat.sendMessageStream({ message });
    for await (const chunk of responseStream) {
      const c = chunk as GenerateContentResponse;
      yield c.text || "";
    }
  }
}
