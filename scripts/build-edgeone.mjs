import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const outDir = resolve(root, "edgeone-dist");

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

await cp(resolve(root, "web"), outDir, { recursive: true });
await cp(resolve(root, "edge-functions"), resolve(outDir, "edge-functions"), { recursive: true });

await writeFile(
  resolve(outDir, "package.json"),
  JSON.stringify(
    {
      name: "plane-battle-edgeone-runtime",
      private: true,
      type: "module",
    },
    null,
    2
  )
);
