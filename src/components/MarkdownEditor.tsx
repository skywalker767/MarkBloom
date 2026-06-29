import CodeMirror from "@uiw/react-codemirror";
import { markdown as markdownLanguage } from "@codemirror/lang-markdown";
import { BookOpen, ClipboardPaste } from "lucide-react";

type MarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  onLoadDemo: () => void;
};

export function MarkdownEditor({ value, onChange, onLoadDemo }: MarkdownEditorProps) {
  return (
    <section className="panel editor-panel">
      <div className="panel-title">
        <div>
          <h2>Markdown 编辑</h2>
          <p>写作区</p>
        </div>
        <button type="button" className="ghost-button" onClick={onLoadDemo} title="加载示例" aria-label="加载示例">
          <BookOpen size={16} aria-hidden="true" />
        </button>
      </div>
      {!value ? (
        <div className="editor-empty-hint">
          <ClipboardPaste size={18} aria-hidden="true" />
          <span>从这里开始写作，或粘贴 Markdown。</span>
        </div>
      ) : null}
      <CodeMirror
        value={value}
        height="420px"
        extensions={[markdownLanguage()]}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true
        }}
      />
    </section>
  );
}
