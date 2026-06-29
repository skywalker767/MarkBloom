import type { FastifyInstance } from "fastify";
import type { ArticleMetadata } from "../../src/types/article";
import { DEFAULT_CATEGORIES } from "../../src/types/article";
import { enhanceMarkdown } from "../core/enhanceMarkdown";
import { generateImagePrompts } from "../core/generateImagePrompts";
import { generateMetadata } from "../core/generateMetadata";
import { parseMarkdown } from "../core/parseMarkdown";
import { renderMarkdown } from "../core/renderMarkdown";

export async function enhanceRoutes(app: FastifyInstance) {
  app.post<{ Body: { markdown: string; mode?: "structure" } }>("/api/enhance", async (request) => {
    const parsed = parseMarkdown(request.body.markdown);
    return {
      enhancedBody: await enhanceMarkdown(parsed.body)
    };
  });

  app.post<{
    Body: {
      markdown: string;
      manualMetadata?: ArticleMetadata;
      categories?: string[];
      onlyFillEmpty?: boolean;
    };
  }>("/api/enhance-all", async (request) => {
    const parsed = parseMarkdown(request.body.markdown);
    const manualMetadata = request.body.manualMetadata ?? {};
    const existingMetadata = { ...parsed.metadata, ...manualMetadata };
    const categories = request.body.categories?.length ? request.body.categories : [...DEFAULT_CATEGORIES];
    const metadataSuggestion = await generateMetadata({
      markdown: parsed.body,
      existingMetadata,
      categories,
      onlyFillEmpty: request.body.onlyFillEmpty ?? true
    });
    const metadata = {
      ...existingMetadata,
      ...metadataSuggestion,
      date: existingMetadata.date || new Date().toISOString().slice(0, 10)
    };
    const enhancedBody = await enhanceMarkdown(parsed.body);
    const imagePrompts = await generateImagePrompts({
      markdown: enhancedBody,
      slots: parsed.slots,
      style: "minimal modern blog illustration"
    });

    if (!metadata.coverPrompt && imagePrompts.cover?.prompt) {
      metadata.coverPrompt = imagePrompts.cover.prompt;
    }

    return {
      metadata,
      enhancedBody,
      imagePrompts,
      finalMarkdown: await renderMarkdown({
        metadata,
        body: enhancedBody,
        slots: parsed.slots,
        imagePrompts
      })
    };
  });
}
