import type { FastifyInstance } from "fastify";
import { parseMarkdown } from "../core/parseMarkdown";
import { readProjectFile } from "../storage/workspace";

export async function parseRoutes(app: FastifyInstance) {
  app.post<{ Body: { markdown: string } }>("/api/parse", async (request) => {
    return parseMarkdown(request.body.markdown);
  });

  app.get("/api/example/demo", async (_request, reply) => {
    reply.type("text/markdown");
    return readProjectFile("examples/demo.md");
  });
}
