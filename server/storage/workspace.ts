import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const projectRoot = process.cwd();
export const privateWorkspace = path.join(projectRoot, "private_workspace");
export const outputDir = path.join(privateWorkspace, "output");
export const assetsDir = path.join(privateWorkspace, "assets");

export async function ensureWorkspace() {
  await mkdir(outputDir, { recursive: true });
  await mkdir(assetsDir, { recursive: true });
}

export async function writePrivateOutput(filename: string, content: string) {
  await ensureWorkspace();
  const target = path.join(outputDir, filename);
  const resolvedOutput = path.resolve(outputDir);
  const resolvedTarget = path.resolve(target);

  if (!resolvedTarget.startsWith(resolvedOutput + path.sep)) {
    throw new Error("Refusing to write outside private_workspace/output.");
  }

  await writeFile(resolvedTarget, content, "utf8");
  return path.relative(projectRoot, resolvedTarget).replaceAll("\\", "/");
}

export async function readProjectFile(relativePath: string) {
  return readFile(path.join(projectRoot, relativePath), "utf8");
}
