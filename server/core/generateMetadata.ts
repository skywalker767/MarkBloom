import type { ArticleMetadata, MetadataSuggestion } from "../../src/types/article";
import { getLLMProvider } from "../llm/provider";
import { readProjectFile } from "../storage/workspace";

function isEmpty(value: unknown) {
  return value == null || value === "" || (Array.isArray(value) && value.length === 0);
}

function firstHeading(markdown: string) {
  return markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
}

function slugify(input: string) {
  const slug = input
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64);

  if (slug) {
    return slug;
  }

  const dictionary: Array<[RegExp, string]> = [
    [/轻量级/, "lightweight"],
    [/博客/, "blog"],
    [/工具/, "tool"],
    [/增强/, "enhancer"],
    [/设计/, "design"],
    [/项目/, "project"],
    [/学习/, "learning"],
    [/笔记/, "notes"],
    [/产品/, "product"],
    [/技术/, "tech"],
    [/AI|模型|大模型/i, "ai"],
    [/Markdown/i, "markdown"]
  ];
  const words = dictionary.filter(([pattern]) => pattern.test(input)).map(([, word]) => word);
  return Array.from(new Set(words)).join("-") || "untitled-post";
}

function localMetadata(markdown: string, existingMetadata: ArticleMetadata, categories: string[]): MetadataSuggestion {
  const compact = markdown
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const title = firstHeading(markdown) || existingMetadata.title || "未命名文章";
  const category = categories.find((item) => markdown.includes(item)) || (markdown.match(/AI|模型|prompt|Markdown/i) ? "AI工具" : "其他");
  const tags = Array.from(
    new Set(
      ["Markdown", markdown.match(/AI|模型|prompt/i) ? "AI" : "", markdown.match(/博客|文章|发布/) ? "博客" : "", category]
        .filter(Boolean)
        .slice(0, 6)
    )
  );

  return {
    title,
    description: compact.slice(0, 110) || title,
    category: categories.includes(category) ? category : categories.at(-1) || "其他",
    tags: tags.length >= 3 ? tags : [...tags, "写作"].slice(0, 6),
    slug: slugify(title)
  };
}

export async function generateMetadata(params: {
  markdown: string;
  existingMetadata: ArticleMetadata;
  categories: string[];
  onlyFillEmpty: boolean;
}): Promise<MetadataSuggestion> {
  let suggestion = localMetadata(params.markdown, params.existingMetadata, params.categories);

  try {
    const template = await readProjectFile("templates/generate-metadata.md");
    const prompt = template
      .replace("{{article}}", params.markdown)
      .replace("{{metadata}}", JSON.stringify(params.existingMetadata, null, 2))
      .replace("{{categories}}", JSON.stringify(params.categories));
    const content = await getLLMProvider().chat([{ role: "user", content: prompt }], { responseFormat: "json" });
    suggestion = { ...suggestion, ...(JSON.parse(content) as MetadataSuggestion) };
  } catch (error) {
    console.warn(`[llm] metadata fallback used: ${(error as Error).message}`);
  }

  const output: MetadataSuggestion = {};
  if (!params.onlyFillEmpty || isEmpty(params.existingMetadata.title)) {
    output.title = suggestion.title;
  }
  if (!params.onlyFillEmpty || isEmpty(params.existingMetadata.description)) {
    output.description = suggestion.description;
  }
  if (!params.onlyFillEmpty || isEmpty(params.existingMetadata.category)) {
    output.category =
      suggestion.category && params.categories.includes(suggestion.category) ? suggestion.category : params.categories.at(-1) || "其他";
  }
  if (!params.onlyFillEmpty || isEmpty(params.existingMetadata.tags)) {
    output.tags = suggestion.tags;
  }
  if (!params.onlyFillEmpty || isEmpty(params.existingMetadata.slug)) {
    output.slug = suggestion.slug;
  }

  if (output.tags) {
    output.tags = output.tags.slice(0, 6);
  }

  return output;
}
