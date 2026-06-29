export type ImageSlotType = "cover" | "image" | "summary";

export type ImageSlot = {
  id: string;
  type: ImageSlotType;
  purpose?: string;
  raw: string;
  prompt?: string;
  alt?: string;
  imagePath?: string;
};

export type ArticleMetadata = {
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  slug?: string;
  cover?: string;
  coverPrompt?: string;
  date?: string;
};

export type ParsedArticle = {
  metadata: ArticleMetadata;
  body: string;
  slots: ImageSlot[];
};

export type MetadataSuggestion = {
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  slug?: string;
};

export type ImagePromptSuggestion = {
  cover?: {
    prompt: string;
    alt: string;
  };
  images: {
    slotId: string;
    purpose?: string;
    prompt: string;
    alt: string;
  }[];
};

export type EnhanceResult = {
  metadata: ArticleMetadata;
  enhancedBody: string;
  imagePrompts: ImagePromptSuggestion;
  finalMarkdown: string;
};

export const DEFAULT_CATEGORIES = [
  "技术教程",
  "学习笔记",
  "项目记录",
  "产品设计",
  "AI工具",
  "生活随笔",
  "其他"
] as const;
