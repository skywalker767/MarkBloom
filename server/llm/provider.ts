import { ollamaProvider } from "./ollama";
import { openaiCompatibleProvider } from "./openaiCompatible";

export type LLMMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export interface LLMProvider {
  chat(
    messages: LLMMessage[],
    options?: {
      temperature?: number;
      responseFormat?: "text" | "json";
    }
  ): Promise<string>;
}

export function getLLMProvider(): LLMProvider {
  return process.env.LLM_PROVIDER === "ollama" ? ollamaProvider() : openaiCompatibleProvider();
}
