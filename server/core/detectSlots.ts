import type { ImageSlot } from "../../src/types/article";

const slotPattern = /<!--\s*ai:(cover|image|summary)([^>]*)-->/g;
const purposePattern = /purpose=["']([^"']+)["']/;

export function detectSlots(markdown: string): ImageSlot[] {
  const counts = {
    cover: 0,
    image: 0,
    summary: 0
  };

  return Array.from(markdown.matchAll(slotPattern)).map((match) => {
    const type = match[1] as ImageSlot["type"];
    counts[type] += 1;
    const purpose = match[2].match(purposePattern)?.[1];

    return {
      id: `${type}-${counts[type]}`,
      type,
      purpose,
      raw: match[0]
    };
  });
}
