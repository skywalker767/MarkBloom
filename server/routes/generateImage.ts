import type { FastifyInstance } from "fastify";

export async function generateImageRoutes(app: FastifyInstance) {
  app.post<{ Body: { prompt: string; slotId?: string } }>("/api/generate-image", async () => {
    if (process.env.IMAGE_GENERATION_ENABLED !== "true") {
      return {
        enabled: false,
        message: "Image generation is not configured yet.",
        imagePath: ""
      };
    }

    return {
      enabled: false,
      message: "Image generation adapter is reserved for a future version.",
      imagePath: ""
    };
  });
}
