import type {
  ArticleMetadata,
  EnhanceResult,
  ImagePromptSuggestion,
  ImageSlot,
  MetadataSuggestion,
  ParsedArticle
} from "../types/article";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json() as Promise<T>;
}

export const api = {
  loadDemo: async () => {
    const response = await fetch("/api/example/demo");
    if (!response.ok) {
      throw new Error("Failed to load demo article.");
    }
    return response.text();
  },
  parse: (markdown: string) => postJson<ParsedArticle>("/api/parse", { markdown }),
  metadata: (markdown: string, existingMetadata: ArticleMetadata, categories: string[]) =>
    postJson<MetadataSuggestion>("/api/metadata", {
      markdown,
      existingMetadata,
      categories,
      onlyFillEmpty: true
    }),
  enhance: (markdown: string) => postJson<{ enhancedBody: string }>("/api/enhance", { markdown, mode: "structure" }),
  imagePrompts: (markdown: string, slots: ImageSlot[]) =>
    postJson<ImagePromptSuggestion>("/api/image-prompt", {
      markdown,
      slots,
      style: "minimal modern blog illustration"
    }),
  enhanceAll: (markdown: string, manualMetadata: ArticleMetadata, categories: string[]) =>
    postJson<EnhanceResult>("/api/enhance-all", {
      markdown,
      manualMetadata,
      categories,
      onlyFillEmpty: true
    }),
  exportArticle: (
    metadata: ArticleMetadata,
    body: string,
    slots: ImageSlot[],
    imagePrompts: ImagePromptSuggestion
  ) =>
    postJson<{ markdownPath: string; metadataPath: string }>("/api/export", {
      metadata,
      body,
      slots,
      imagePrompts
    })
};
