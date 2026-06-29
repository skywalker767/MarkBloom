import { ImagePlus } from "lucide-react";
import type { ImagePromptSuggestion, ImageSlot } from "../types/article";

type ImageSlotPanelProps = {
  slots: ImageSlot[];
  imagePrompts: ImagePromptSuggestion;
};

function promptForSlot(slot: ImageSlot, imagePrompts: ImagePromptSuggestion) {
  if (slot.type === "cover") {
    return imagePrompts.cover;
  }

  return imagePrompts.images.find((item) => item.slotId === slot.id);
}

export function ImageSlotPanel({ slots, imagePrompts }: ImageSlotPanelProps) {
  return (
    <section className="panel image-panel">
      <div className="panel-title">
        <div>
          <h2>配图占位符</h2>
          <p>第一版只生成 prompt 和 alt 文本</p>
        </div>
        <span className="panel-badge">
          <ImagePlus size={14} aria-hidden="true" />
          Slots
        </span>
      </div>
      <div className="slot-list">
        {slots.length === 0 ? (
          <p className="empty-text">还没有识别到 AI 配图占位符。</p>
        ) : (
          slots.map((slot) => {
            const prompt = promptForSlot(slot, imagePrompts);
            return (
              <article key={slot.id} className="slot-card">
                <div className="slot-meta">
                  <strong>{slot.id}</strong>
                  <span>{slot.purpose || slot.type}</span>
                </div>
                <p>{prompt?.prompt || "尚未生成 prompt。"}</p>
                <small>{prompt?.alt || "尚未生成 alt 文本。"}</small>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
