import matter from "gray-matter";
import type { ArticleMetadata, ParsedArticle } from "../../src/types/article";
import { detectSlots } from "./detectSlots";

const metadataKeys: Array<keyof ArticleMetadata> = [
  "title",
  "description",
  "category",
  "tags",
  "slug",
  "cover",
  "coverPrompt",
  "date"
];

export function normalizeMetadata(input: Record<string, unknown>): ArticleMetadata {
  const metadata: ArticleMetadata = {};

  for (const key of metadataKeys) {
    const value = input[key];
    if (key === "tags") {
      metadata.tags = Array.isArray(value)
        ? value.map(String).filter(Boolean)
        : typeof value === "string" && value.trim()
          ? value.split(",").map((item) => item.trim()).filter(Boolean)
          : [];
      continue;
    }

    metadata[key] = typeof value === "string" ? value : value == null ? "" : String(value);
  }

  return metadata;
}

export function parseMarkdown(markdown: string): ParsedArticle {
  const parsed = matter(markdown || "");
  const metadata = normalizeMetadata(parsed.data);

  return {
    metadata,
    body: parsed.content.trim(),
    slots: detectSlots(parsed.content)
  };
}
