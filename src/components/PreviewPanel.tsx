import { Eye } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type PreviewPanelProps = {
  value: string;
};

export function PreviewPanel({ value }: PreviewPanelProps) {
  const previewMarkdown = value
    .replace(/^---[\s\S]*?---\s*/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  return (
    <section className="panel preview-panel">
      <div className="panel-title">
        <div>
          <h2>实时预览</h2>
          <p>阅读区</p>
        </div>
        <span className="panel-badge">
          <Eye size={14} aria-hidden="true" />
          Preview
        </span>
      </div>
      <div className="markdown-preview">
        {previewMarkdown ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{previewMarkdown}</ReactMarkdown>
        ) : (
          <p className="preview-empty">Markdown 预览会显示在这里。</p>
        )}
      </div>
    </section>
  );
}
