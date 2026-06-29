import dotenv from "dotenv";
import { buildApp } from "./app";
import { checkGitignore } from "./safety/checkGitignore";
import { ensureWorkspace } from "./storage/workspace";

dotenv.config({ path: ".env.local" });
dotenv.config();

await checkGitignore();
await ensureWorkspace();

const app = await buildApp();
const port = Number(process.env.PORT || 8787);
await app.listen({ port, host: "0.0.0.0" });
