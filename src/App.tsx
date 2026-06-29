import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, FileText, HardDrive, Moon, Sparkles, Sun } from "lucide-react";
import { ActionBar } from "./components/ActionBar";
import { ImageSlotPanel } from "./components/ImageSlotPanel";
import { MarkdownEditor } from "./components/MarkdownEditor";
import { MetadataPanel } from "./components/MetadataPanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { StatusBar } from "./components/StatusBar";
import { api } from "./api/client";
import type { ArticleMetadata, ImagePromptSuggestion, ImageSlot } from "./types/article";
import { DEFAULT_CATEGORIES } from "./types/article";

const emptyImagePrompts: ImagePromptSuggestion = {
  images: []
};

function hasValue(value: unknown) {
  return value != null && value !== "" && (!Array.isArray(value) || value.length > 0);
}

function mergeEmptyFields(current: ArticleMetadata, incoming: ArticleMetadata) {
  const next = { ...current };
  for (const key of Object.keys(incoming) as Array<keyof ArticleMetadata>) {
    if (!hasValue(next[key]) && hasValue(incoming[key])) {
      next[key] = incoming[key] as never;
    }
  }
  return next;
}

export function App() {
  const [markdown, setMarkdown] = useState("");
  const [enhancedBody, setEnhancedBody] = useState("");
  const [finalMarkdown, setFinalMarkdown] = useState("");
  const [metadata, setMetadata] = useState<ArticleMetadata>({});
  const [slots, setSlots] = useState<ImageSlot[]>([]);
  const [imagePrompts, setImagePrompts] = useState<ImagePromptSuggestion>(emptyImagePrompts);
  const [status, setStatus] = useState("Ready");
  const [busy, setBusy] = useState(false);
  const [previewFirst, setPreviewFirst] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const previewValue = useMemo(() => finalMarkdown || enhancedBody || markdown, [enhancedBody, finalMarkdown, markdown]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  async function run(label: string, task: () => Promise<void>) {
    setBusy(true);
    setStatus(label);
    try {
      await task();
    } catch (error) {
      setStatus(`Error: ${(error as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function parseCurrent() {
    const parsed = await api.parse(markdown);
    setMetadata((current) => mergeEmptyFields(current, parsed.metadata));
    setSlots(parsed.slots);
    setStatus(`Parsed ${parsed.slots.length} slot(s)`);
    return parsed;
  }

  const handleLoadDemo = () =>
    run("Loading demo...", async () => {
      const demo = await api.loadDemo();
      setMarkdown(demo);
      const parsed = await api.parse(demo);
      setMetadata(parsed.metadata);
      setSlots(parsed.slots);
      setEnhancedBody("");
      setFinalMarkdown("");
      setImagePrompts(emptyImagePrompts);
      setStatus("Demo loaded");
    });

  const handleParse = () =>
    run("Parsing...", async () => {
      await parseCurrent();
    });

  const handleGenerateMetadata = (field?: keyof ArticleMetadata) =>
    run("Generating metadata...", async () => {
      if (field === "coverPrompt") {
        const activeSlots = slots.length ? slots : (await api.parse(markdown)).slots;
        const prompts = await api.imagePrompts(enhancedBody || markdown, activeSlots);
        setImagePrompts(prompts);
        if (!metadata.coverPrompt && prompts.cover?.prompt) {
          setMetadata((current) => ({ ...current, coverPrompt: prompts.cover?.prompt }));
        }
        setStatus("Cover prompt generated");
        return;
      }

      const suggestion = await api.metadata(markdown, metadata, [...DEFAULT_CATEGORIES]);
      setMetadata((current) => {
        if (!field) {
          return mergeEmptyFields(current, suggestion);
        }

        if (hasValue(current[field])) {
          return current;
        }

        if (field === "title" || field === "description" || field === "category" || field === "tags" || field === "slug") {
          return {
            ...current,
            [field]: suggestion[field]
          };
        }

        return current;
      });
      setStatus("Metadata generated");
    });

  const handleEnhance = () =>
    run("Enhancing body...", async () => {
      const result = await api.enhance(markdown);
      setEnhancedBody(result.enhancedBody);
      setFinalMarkdown("");
      setStatus("Body enhanced");
    });

  const handleImagePrompts = () =>
    run("Generating image prompts...", async () => {
      const activeSlots = slots.length ? slots : (await api.parse(markdown)).slots;
      const prompts = await api.imagePrompts(enhancedBody || markdown, activeSlots);
      setSlots(activeSlots);
      setImagePrompts(prompts);
      if (!metadata.coverPrompt && prompts.cover?.prompt) {
        setMetadata((current) => ({ ...current, coverPrompt: prompts.cover?.prompt }));
      }
      setStatus("Image prompts generated");
    });

  const handleEnhanceAll = () =>
    run("Running full enhancement...", async () => {
      const result = await api.enhanceAll(markdown, metadata, [...DEFAULT_CATEGORIES]);
      setMetadata(result.metadata);
      setEnhancedBody(result.enhancedBody);
      setImagePrompts(result.imagePrompts);
      setFinalMarkdown(result.finalMarkdown);
      const parsed = await api.parse(markdown);
      setSlots(parsed.slots);
      setStatus("Full enhancement ready");
    });

  const handleExport = () =>
    run("Exporting...", async () => {
      const activeSlots = slots.length ? slots : (await api.parse(markdown)).slots;
      const output = await api.exportArticle(metadata, enhancedBody || markdown, activeSlots, imagePrompts);
      setStatus(`Exported successfully: ${output.markdownPath}, ${output.metadataPath}`);
    });

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-mark">
            <Sparkles size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="eyebrow">Local-first Markdown Blog Enhancer</p>
            <h1>MarkBloom</h1>
          </div>
        </div>
        <div className="header-meta">
          <span>
            <HardDrive size={15} aria-hidden="true" />
            private_workspace
          </span>
          <span>
            <FileText size={15} aria-hidden="true" />
            Markdown package
          </span>
          <button
            type="button"
            className="icon-button"
            title="调换预览和编辑"
            aria-label="调换预览和编辑"
            onClick={() => setPreviewFirst((value) => !value)}
          >
            <ArrowLeftRight size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            title={theme === "dark" ? "切换浅色主题" : "切换深色主题"}
            aria-label={theme === "dark" ? "切换浅色主题" : "切换深色主题"}
            onClick={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          </button>
        </div>
      </header>

      <div className={`workspace-grid ${previewFirst ? "" : "is-swapped"}`}>
        <PreviewPanel value={previewValue} />
        <div className="editor-with-tools">
          <MarkdownEditor value={markdown} onChange={setMarkdown} onLoadDemo={handleLoadDemo} />
          <ActionBar
            busy={busy}
            onParse={handleParse}
            onMetadata={() => handleGenerateMetadata()}
            onEnhance={handleEnhance}
            onImagePrompts={handleImagePrompts}
            onEnhanceAll={handleEnhanceAll}
            onExport={handleExport}
          />
        </div>
      </div>

      <MetadataPanel metadata={metadata} onChange={setMetadata} onGenerate={handleGenerateMetadata} />
      <ImageSlotPanel slots={slots} imagePrompts={imagePrompts} />
      <StatusBar status={status} />
    </main>
  );
}
