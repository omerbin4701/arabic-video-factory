#!/usr/bin/env node
/**
 * make.mjs — أمر واحد: يبني من ملف المحتوى وبعدين يرندر.
 *
 *   node scripts/make.mjs content/post3.json
 *   node scripts/make.mjs content/post3.json --out out/test.mp4 --quality draft
 *   node scripts/make.mjs content/post3.json --no-render
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "./build.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = "hyperframes@0.10.20"; // مثبت عمدًا: 0.x وبيتغير بين الإصدارات

let contentArg = "content/post3.json";
let out = null;
let quality = "looks";
let render = true;

const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  const a = argv[i];
  if (a === "--out") out = argv[++i];
  else if (a === "--quality") quality = argv[++i];
  else if (a === "--no-render") render = false;
  else if (!a.startsWith("--")) contentArg = a;
}

const { content } = await build(contentArg);
if (!render) {
  console.log("✓ البناء خلص (--no-render)");
  process.exit(0);
}

const target = out || path.join("out", `${content.id}.mp4`);
fs.mkdirSync(path.dirname(path.resolve(ROOT, target)), { recursive: true });
console.log(`▶ رندر → ${target}`);
execFileSync(
  "npx",
  ["--yes", CLI, "render", "--output", target, "--quality", quality],
  { stdio: "inherit", cwd: ROOT },
);
console.log(`✓ ${target}`);
