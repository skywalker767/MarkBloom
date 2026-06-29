import { readFileSync } from "node:fs";
import { buildApp } from "../server/app";
import { ensureWorkspace } from "../server/storage/workspace";

process.env.OPENAI_COMPATIBLE_API_KEY = "your_api_key_here";
process.env.LLM_REQUEST_TIMEOUT_MS = "1000";

await ensureWorkspace();

const app = await buildApp();
const demo = readFileSync("examples/demo.md", "utf8");
const categories = ["技术教程", "学习笔记", "项目记录", "产品设计", "AI工具", "生活随笔", "其他"];

const parseResponse = await app.inject({
  method: "POST",
  url: "/api/parse",
  payload: { markdown: demo }
});
const parsed = parseResponse.json();

const enhanceResponse = await app.inject({
  method: "POST",
  url: "/api/enhance-all",
  payload: {
    markdown: demo,
    manualMetadata: {},
    categories,
    onlyFillEmpty: true
  }
});

if (enhanceResponse.statusCode !== 200) {
  throw new Error(enhanceResponse.body);
}

const enhanced = enhanceResponse.json();
const exportResponse = await app.inject({
  method: "POST",
  url: "/api/export",
  payload: {
    metadata: enhanced.metadata,
    body: enhanced.enhancedBody,
    slots: parsed.slots,
    imagePrompts: enhanced.imagePrompts
  }
});

if (exportResponse.statusCode !== 200) {
  throw new Error(exportResponse.body);
}

const exported = exportResponse.json();
console.log(
  JSON.stringify(
    {
      slots: parsed.slots.length,
      title: enhanced.metadata.title,
      markdownPath: exported.markdownPath,
      metadataPath: exported.metadataPath
    },
    null,
    2
  )
);

await app.close();
