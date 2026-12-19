import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

function tryResolveTs(base) {
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
  ]) {
    if (existsSync(candidate)) {
      return {
        url: pathToFileURL(candidate).href,
        shortCircuit: true,
      };
    }
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const resolved = tryResolveTs(path.join(REPO_ROOT, specifier.slice(2)));
    if (resolved) return resolved;
  }

  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    context.parentURL?.startsWith("file://") &&
    !context.parentURL.includes("/node_modules/")
  ) {
    const parentDir = path.dirname(fileURLToPath(context.parentURL));
    const resolved = tryResolveTs(path.resolve(parentDir, specifier));
    if (resolved) return resolved;
  }

  return nextResolve(specifier, context);
}
