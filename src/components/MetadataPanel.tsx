import { Sparkles } from "lucide-react";
import type { ArticleMetadata } from "../types/article";
import { DEFAULT_CATEGORIES } from "../types/article";

type MetadataPanelProps = {
  metadata: ArticleMetadata;
  onChange: (metadata: ArticleMetadata) => void;
  onGenerate: (field?: keyof ArticleMetadata) => void;
};

function tagsToText(tags?: string[]) {
  return tags?.join(", ") ?? "";
}

export function MetadataPanel({ metadata, onChange, onGenerate }: MetadataPanelProps) {
  const update = (patch: ArticleMetadata) => onChange({ ...metadata, ...patch });

  return (
    <section className="panel metadata-panel">
      <div className="panel-title">
        <div>
          <h2>元信息</h2>
          <p>已填写字段默认保留，只补空白项</p>
        </div>
        <button type="button" onClick={() => onGenerate()}>
          <Sparkles size={16} aria-hidden="true" />
          AI 补全空字段
        </button>
      </div>
      <div className="metadata-grid">
        <label>
          <span>Title</span>
          <input value={metadata.title ?? ""} onChange={(event) => update({ title: event.target.value })} />
        </label>
        <button type="button" onClick={() => onGenerate("title")}>
          <Sparkles size={15} aria-hidden="true" />
          AI
        </button>
        <label className="wide">
          <span>Description</span>
          <textarea
            rows={2}
            value={metadata.description ?? ""}
            onChange={(event) => update({ description: event.target.value })}
          />
        </label>
        <button type="button" onClick={() => onGenerate("description")}>
          <Sparkles size={15} aria-hidden="true" />
          AI
        </button>
        <label>
          <span>Category</span>
          <select value={metadata.category ?? ""} onChange={(event) => update({ category: event.target.value })}>
            <option value="">未选择</option>
            {DEFAULT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => onGenerate("category")}>
          <Sparkles size={15} aria-hidden="true" />
          AI
        </button>
        <label>
          <span>Tags</span>
          <input
            value={tagsToText(metadata.tags)}
            onChange={(event) =>
              update({
                tags: event.target.value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean)
              })
            }
          />
        </label>
        <button type="button" onClick={() => onGenerate("tags")}>
          <Sparkles size={15} aria-hidden="true" />
          AI
        </button>
        <label>
          <span>Slug</span>
          <input value={metadata.slug ?? ""} onChange={(event) => update({ slug: event.target.value })} />
        </label>
        <button type="button" onClick={() => onGenerate("slug")}>
          <Sparkles size={15} aria-hidden="true" />
          AI
        </button>
        <label className="wide">
          <span>Cover Prompt</span>
          <textarea
            rows={2}
            value={metadata.coverPrompt ?? ""}
            onChange={(event) => update({ coverPrompt: event.target.value })}
          />
        </label>
        <button type="button" onClick={() => onGenerate("coverPrompt")}>
          <Sparkles size={15} aria-hidden="true" />
          AI
        </button>
      </div>
    </section>
  );
}
