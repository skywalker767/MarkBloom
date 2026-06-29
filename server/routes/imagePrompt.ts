import type { FastifyInstance } from "fastify";
import type { ImageSlot } from "../../src/types/article";
import { generateImagePrompts } from "../core/generateImagePrompts";
import { parseMarkdown } from "../core/parseMarkdown";

export async function imagePromptRoutes(app: FastifyInstance) {
  app.post<{
    Body: {
      markdown: string;
      slots?: ImageSlot[];
      style?: string;
    };
  }>("/api/image-prompt", async (request) => {
    const slots = request.body.slots ?? parseMarkdown(request.body.markdown).slots;
    return generateImagePrompts({
      markdown: request.body.markdown,
      slots,
      style: request.body.style || "minimal modern blog illustration"
    });
  });
}
