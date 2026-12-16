import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const prototypeRoot = path.join(projectRoot, "prototype");
const sourceRoot = path.join(prototypeRoot, "src/js");
const outputPath = path.join(prototypeRoot, "dist/app.bundle.js");

const modules = [
  "core.js",
  "shell.js",
  "views/overview.js",
  "views/registration.js",
  "views/payments.js",
  "views/schedule.js",
  "views/extensions.js",
  "views/results.js",
  "views/administration.js",
  "app.js",
];

const bundle = [
  "/* Generated from prototype/src/js. Edit source modules, then run node scripts/prototype/build.mjs. */",
  ...await Promise.all(modules.map(async (modulePath) => {
    const source = await readFile(path.join(sourceRoot, modulePath), "utf8");
    return `\n/* ===== ${modulePath} ===== */\n${source.trimEnd()}`;
  })),
].join("\n");

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${bundle}\n`, "utf8");
process.stdout.write(`Built ${path.relative(projectRoot, outputPath)} from ${modules.length} source modules.\n`);
