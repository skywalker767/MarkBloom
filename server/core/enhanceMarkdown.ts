import { getLLMProvider } from "../llm/provider";
import { readProjectFile } from "../storage/workspace";

function localEnhance(body: string) {
  return body
    .split(/\n{3,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .join("\n\n");
}

export async function enhanceMarkdown(body: string) {
  try {
    const template = await readProjectFile("templates/enhance-content.md");
    const prompt = template.replace("{{body}}", body);
    const result = await getLLMProvider().chat([{ role: "user", content: prompt }], { temperature: 0.2 });
    return result.trim() || localEnhance(body);
  } catch (error) {
    console.warn(`[llm] enhance fallback used: ${(error as Error).message}`);
    return localEnhance(body);
  }
}
