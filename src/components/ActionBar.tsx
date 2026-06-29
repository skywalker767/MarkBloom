import { Download, FileSearch, ImagePlus, ListChecks, Sparkles, Wand2 } from "lucide-react";

type ActionBarProps = {
  busy: boolean;
  onParse: () => void;
  onMetadata: () => void;
  onEnhance: () => void;
  onImagePrompts: () => void;
  onEnhanceAll: () => void;
  onExport: () => void;
};

export function ActionBar({
  busy,
  onParse,
  onMetadata,
  onEnhance,
  onImagePrompts,
  onEnhanceAll,
  onExport
}: ActionBarProps) {
  return (
    <div className="action-bar" aria-label="编辑操作">
      <button type="button" disabled={busy} onClick={onParse} title="解析" aria-label="解析">
        <FileSearch size={16} aria-hidden="true" />
      </button>
      <button type="button" disabled={busy} onClick={onMetadata} title="生成元信息" aria-label="生成元信息">
        <ListChecks size={16} aria-hidden="true" />
      </button>
      <button type="button" disabled={busy} onClick={onEnhance} title="美化正文" aria-label="美化正文">
        <Wand2 size={16} aria-hidden="true" />
      </button>
      <button type="button" disabled={busy} onClick={onImagePrompts} title="生成配图建议" aria-label="生成配图建议">
        <ImagePlus size={16} aria-hidden="true" />
      </button>
      <button type="button" disabled={busy} className="primary-button" onClick={onEnhanceAll} title="一键增强" aria-label="一键增强">
        <Sparkles size={16} aria-hidden="true" />
      </button>
      <button type="button" disabled={busy} onClick={onExport} title="导出" aria-label="导出">
        <Download size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
