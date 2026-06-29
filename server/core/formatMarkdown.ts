import prettier from "prettier";

export async function formatMarkdown(markdown: string): Promise<string> {
  return prettier.format(markdown, {
    parser: "markdown",
    proseWrap: "preserve"
  });
}
