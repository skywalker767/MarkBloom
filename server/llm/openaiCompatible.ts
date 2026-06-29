import type { LLMProvider } from "./provider";

export function openaiCompatibleProvider(): LLMProvider {
  return {
    async chat(messages, options) {
      const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL || "https://api.openai.com/v1";
      const apiKey = process.env.OPENAI_COMPATIBLE_API_KEY;
      const model = process.env.OPENAI_COMPATIBLE_MODEL || "gpt-4.1-mini";
      const timeoutMs = Number(process.env.LLM_REQUEST_TIMEOUT_MS || 8000);

      if (!apiKey || apiKey === "your_api_key_here") {
        throw new Error("OPENAI_COMPATIBLE_API_KEY is not configured.");
      }

      const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options?.temperature ?? 0.3,
          response_format: options?.responseFormat === "json" ? { type: "json_object" } : undefined
        }),
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (!response.ok) {
        throw new Error(`OpenAI-compatible API failed: ${response.status} ${await response.text()}`);
      }

      const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      return data.choices?.[0]?.message?.content ?? "";
    }
  };
}
