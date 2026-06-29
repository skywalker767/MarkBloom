import type { FastifyInstance } from "fastify";
import type { ArticleMetadata } from "../../src/types/article";
import { DEFAULT_CATEGORIES } from "../../src/types/article";
import { generateMetadata } from "../core/generateMetadata";

export async function metadataRoutes(app: FastifyInstance) {
  app.post<{
    Body: {
      markdown: string;
      existingMetadata?: ArticleMetadata;
      categories?: string[];
      onlyFillEmpty?: boolean;
    };
  }>("/api/metadata", async (request) => {
    return generateMetadata({
      markdown: request.body.markdown,
      existingMetadata: request.body.existingMetadata ?? {},
      categories: request.body.categories?.length ? request.body.categories : [...DEFAULT_CATEGORIES],
      onlyFillEmpty: request.body.onlyFillEmpty ?? true
    });
  });
}
