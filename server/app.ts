import cors from "@fastify/cors";
import Fastify from "fastify";
import { enhanceRoutes } from "./routes/enhance";
import { exportRoutes } from "./routes/export";
import { generateImageRoutes } from "./routes/generateImage";
import { imagePromptRoutes } from "./routes/imagePrompt";
import { metadataRoutes } from "./routes/metadata";
import { parseRoutes } from "./routes/parse";

export async function buildApp() {
  const app = Fastify({
    logger: true
  });

  await app.register(cors, {
    origin: true
  });

  await app.register(parseRoutes);
  await app.register(metadataRoutes);
  await app.register(enhanceRoutes);
  await app.register(imagePromptRoutes);
  await app.register(generateImageRoutes);
  await app.register(exportRoutes);

  return app;
}
