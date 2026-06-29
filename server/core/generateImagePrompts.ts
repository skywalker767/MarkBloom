import type { ImagePromptSuggestion, ImageSlot } from "../../src/types/article";
import { getLLMProvider } from "../llm/provider";
import { readProjectFile } from "../storage/workspace";

function localImagePrompts(markdown: string, slots: ImageSlot[], style: string): ImagePromptSuggestion {
  const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || "Markdown blog article";
  return {
    cover: slots.some((slot) => slot.type === "cover")
      ? {
          prompt: `A clean modern blog cover illustration about "${title}", ${style}, calm workspace, markdown editor, metadata tags, polished editorial composition`,
          alt: `${title} 的博客封面图`
        }
      : undefined,
    images: slots
      .filter((slot) => slot.type === "image")
      .map((slot) => ({
        slotId: slot.id,
        purpose: slot.purpose,
        prompt: `A ${slot.purpose || "concept"} illustration for a Markdown blog article about "${title}", ${style}, clear visual hierarchy, no dense text`,
        alt: `${title} 的${slot.purpose || "内容"}配图`
      }))
  };
}

export async function generateImagePrompts(params: {
  markdown: string;
  slots: ImageSlot[];
  style: string;
}): Promise<ImagePromptSuggestion> {
  let suggestion = localImagePrompts(params.markdown, params.slots, params.style);

  try {
    const template = await readProjectFile("templates/generate-image-prompts.md");
    const prompt = template
      .replace("{{article}}", params.markdown)
      .replace("{{slots}}", JSON.stringify(params.slots, null, 2))
      .replace("{{style}}", params.style);
    const content = await getLLMProvider().chat([{ role: "user", content: prompt }], { responseFormat: "json" });
    suggestion = { ...suggestion, ...(JSON.parse(content) as ImagePromptSuggestion) };
  } catch (error) {
    console.warn(`[llm] image prompt fallback used: ${(error as Error).message}`);
  }

  return {
    cover: suggestion.cover,
    images: suggestion.images ?? []
  };
}
