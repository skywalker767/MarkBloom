import type { LLMProvider } from "./provider";

export function ollamaProvider(): LLMProvider {
  return {
    async chat(messages, options) {
      const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
      const model = process.env.OLLAMA_MODEL || "qwen2.5:7b";
      const timeoutMs = Number(process.env.LLM_REQUEST_TIMEOUT_MS || 8000);
      const response = await fetch(`${baseUrl.replace(/\/$/, "")}/api/chat`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model,
          messages,
          stream: false,
          format: options?.responseFormat === "json" ? "json" : undefined,
          options: {
            temperature: options?.temperature ?? 0.3
          }
        }),
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (!response.ok) {
        throw new Error(`Ollama API failed: ${response.status} ${await response.text()}`);
      }

      const data = (await response.json()) as { message?: { content?: string } };
      return data.message?.content ?? "";
    }
  };
}
