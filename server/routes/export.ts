import type { FastifyInstance } from "fastify";
import type { ArticleMetadata, ImagePromptSuggestion, ImageSlot } from "../../src/types/article";
import { exportArticle } from "../storage/exportArticle";

export async function exportRoutes(app: FastifyInstance) {
  app.post<{
    Body: {
      metadata: ArticleMetadata;
      body: string;
      slots: ImageSlot[];
      imagePrompts: ImagePromptSuggestion;
    };
  }>("/api/export", async (request) => {
    return exportArticle(request.body);
  });
}
