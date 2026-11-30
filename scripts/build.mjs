// Build: copia src/ para dist/ e gera dist/build-info.json (rastreabilidade do artefato).
import { cp, rm, writeFile, mkdir } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("src", "dist", { recursive: true });

const info = {
  commit: process.env.GITHUB_SHA ?? "local",
  builtAt: new Date().toISOString(),
  run: process.env.GITHUB_RUN_NUMBER ?? "local",
};
await writeFile("dist/build-info.json", JSON.stringify(info, null, 2));
console.log("Build concluído em dist/", info);
