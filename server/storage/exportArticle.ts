import type { ArticleMetadata, ImagePromptSuggestion, ImageSlot } from "../../src/types/article";
import { renderMarkdown } from "../core/renderMarkdown";
import { writePrivateOutput } from "./workspace";

export async function exportArticle(params: {
  metadata: ArticleMetadata;
  body: string;
  slots: ImageSlot[];
  imagePrompts: ImagePromptSuggestion;
}) {
  const finalMarkdown = await renderMarkdown(params);
  const metadataJson = JSON.stringify(
    {
      metadata: params.metadata,
      slots: params.slots,
      imagePrompts: params.imagePrompts
    },
    null,
    2
  );

  const markdownPath = await writePrivateOutput("enhanced.md", finalMarkdown);
  const metadataPath = await writePrivateOutput("metadata.json", metadataJson + "\n");

  return {
    markdownPath,
    metadataPath
  };
}
