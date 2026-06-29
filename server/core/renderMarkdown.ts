import matter from "gray-matter";
import type { ArticleMetadata, ImagePromptSuggestion, ImageSlot } from "../../src/types/article";
import { formatMarkdown } from "./formatMarkdown";

const frontmatterDefaults: Required<ArticleMetadata> = {
  title: "",
  description: "",
  category: "",
  tags: [],
  slug: "",
  cover: "",
  coverPrompt: "",
  date: ""
};

function findImagePrompt(slot: ImageSlot, imagePrompts?: ImagePromptSuggestion) {
  if (slot.type === "cover") {
    return imagePrompts?.cover;
  }

  return imagePrompts?.images.find((item) => item.slotId === slot.id);
}

function replaceSlotComments(body: string, slots: ImageSlot[], imagePrompts?: ImagePromptSuggestion) {
  let output = body;

  for (const slot of slots) {
    const suggestion = findImagePrompt(slot, imagePrompts);
    const prompt = slot.prompt || suggestion?.prompt;
    const alt = slot.alt || suggestion?.alt || "配图";

    if (slot.imagePath) {
      output = output.replace(slot.raw, `![${alt}](${slot.imagePath})`);
      continue;
    }

    if (prompt) {
      const purpose = slot.purpose ? ` purpose="${slot.purpose}"` : "";
      output = output.replace(slot.raw, `<!-- ai:${slot.type}${purpose} prompt="${prompt.replaceAll('"', "'")}" -->`);
    }
  }

  return output;
}

export async function renderMarkdown(params: {
  metadata: ArticleMetadata;
  body: string;
  slots?: ImageSlot[];
  imagePrompts?: ImagePromptSuggestion;
}) {
  const metadata = {
    ...frontmatterDefaults,
    ...params.metadata,
    tags: params.metadata.tags ?? []
  };
  const body = replaceSlotComments(params.body, params.slots ?? [], params.imagePrompts);
  return formatMarkdown(matter.stringify(body.trim() + "\n", metadata));
}
