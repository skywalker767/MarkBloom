import { readFile } from "node:fs/promises";

export async function checkGitignore() {
  try {
    const content = await readFile(".gitignore", "utf8");
    for (const required of ["private_workspace/", ".env.local"]) {
      if (!content.includes(required)) {
        console.warn(`[privacy] .gitignore is missing ${required}`);
      }
    }
  } catch {
    console.warn("[privacy] .gitignore was not found. Add private_workspace/ and .env.local before using real content.");
  }
}
