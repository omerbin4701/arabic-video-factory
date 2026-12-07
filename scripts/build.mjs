#!/usr/bin/env node
/**
 * build.mjs — من ملف محتوى واحد لملفات الـ composition.
 *
 *   node scripts/build.mjs content/post3.json
 *
 * بيقرأ المحتوى، يحسب مدة كل مشهد (من الصوت لو موجود، وإلا من duration)،
 * ويكتب:
 *   compositions/gen/scene-XX.html   (مشهد مستقل)
 *   index.html                       (الجذر: الخلفية + الشريط + الصوت + المشاهد)
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { COLORS } from "./templates.mjs";
import { introScene, stepScene, outroScene } from "./scenes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FONT_URL =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/cairo/Cairo%5Bslnt%2Cwght%5D.ttf";
const BLOCK_TYPES = new Set(["documents", "quiz", "review", "clock"]);
const GSAP_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js";

const fail = (msg) => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};

function audioDuration(file) {
  try {
    const out = execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file],
      { encoding: "utf8" },
    ).trim();
    return Number(out);
  } catch {
    return null;
  }
}

/** مدة المشهد: صوت + هامش، وإلا duration المكتوب */
function resolveDuration(cfg, kind, audioBase) {
  const pad = cfg.audio_pad ?? (kind === "outro" ? 1.2 : 0.25);
  if (cfg.audio) {
    const file = path.resolve(audioBase, cfg.audio);
    const d = fs.existsSync(file) ? audioDuration(file) : null;
    if (d)
      return {
        duration: Math.round((d + pad) * 100) / 100,
        audioFile: file,
        audioLen: Math.round(d * 100) / 100,
      };
    console.warn(`⚠ الصوت مش موجود (${cfg.audio}) — هستخدم duration = ${cfg.duration ?? "?"}`);
  }
  if (typeof cfg.duration === "number") return { duration: cfg.duration, audioFile: null, audioLen: null };
  fail(`مشهد "${kind}" مالوش صوت ولا duration`);
}

/** خط Cairo مش محفوظ في الريبو — بيتنزل أول مرة بس */
async function ensureFont() {
  const dir = path.join(ROOT, "assets", "fonts");
  const dest = path.join(dir, "Cairo.ttf");
  if (fs.existsSync(dest)) return dest;
  fs.mkdirSync(dir, { recursive: true });
  console.log("↓ بنزّل خط Cairo (مرة واحدة)…");
  const res = await fetch(FONT_URL);
  if (!res.ok) fail(`مش قادر أنزّل خط Cairo (${res.status})`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}

function validate(content) {
  if (!content || typeof content !== "object") fail("ملف المحتوى مش JSON object");
  if (!content.id) fail("محتاج id في ملف المحتوى");
  if (!Array.isArray(content.steps) || content.steps.length === 0)
    fail("محتاج خطوة واحدة على الأقل في steps");
  if (content.steps.length > 6) fail("أقصى عدد خطوات 6 (النقط فوق بتتحسب 4 في الستايل الأصلي)");

  const scenes = [
    ["intro", content.intro],
    ...content.steps.map((s, i) => [`steps[${i}]`, s]),
    ["outro", content.outro],
  ];
  for (const [name, cfg] of scenes) {
    if (!cfg) fail(`ناقص ${name}`);
    const lines = cfg.title_lines || (cfg.title ? [cfg.title] : []);
    if (lines.length === 0) fail(`${name}: ناقص title أو title_lines`);
    if (lines.length > 2) fail(`${name}: أقصى سطرين في العنوان`);
    if (cfg.block && !BLOCK_TYPES.has(cfg.block.type))
      fail(`${name}: block.type = ${cfg.block.type} غير معروف`);
  }
  return scenes;
}

async function build(contentPath) {
  const abs = path.resolve(contentPath);
  if (!fs.existsSync(abs)) fail(`ملف المحتوى مش موجود: ${abs}`);
  const content = JSON.parse(fs.readFileSync(abs, "utf8"));
  validate(content);

  await ensureFont();
  const baseDir = path.dirname(abs);
  // الصوت: من audio_dir لو مكتوب (مسار من جذر المشروع)، وإلا جانب ملف المحتوى
  const audioBase = content.audio_dir ? path.resolve(ROOT, content.audio_dir) : baseDir;
  const genDir = path.join(ROOT, "compositions", "gen");
  fs.mkdirSync(genDir, { recursive: true });
  for (const f of fs.readdirSync(genDir)) {
    if (f.endsWith(".html")) fs.unlinkSync(path.join(genDir, f));
  }

  const plan = [];
  const push = (kind, cfg, extra = {}) => {
    const { duration, audioFile, audioLen } = resolveDuration(cfg, kind, audioBase);
    const index = plan.length + 1;
    const id = `scene-${String(index).padStart(2, "0")}`;
    plan.push({ kind, id, cfg, duration, audioFile, audioLen, ...extra });
  };

  push("intro", content.intro);
  content.steps.forEach((s, i) => push("step", s, { stepIndex: i }));
  const brand = content.brand || {};
  push("outro", {
    ...content.outro,
    signature: content.outro.signature ?? brand.signature,
    hashtag: content.outro.hashtag ?? brand.hashtag,
  });

  let cursor = 0;
  for (const sc of plan) {
    sc.start = Math.round(cursor * 100) / 100;
    cursor += sc.duration;
    const html =
      sc.kind === "intro"
        ? introScene(sc.id, sc.cfg, sc.duration)
        : sc.kind === "step"
          ? stepScene(sc.id, sc.cfg, sc.duration, sc.stepIndex, content.steps.length)
          : outroScene(sc.id, sc.cfg, sc.duration);
    fs.writeFileSync(path.join(genDir, `${sc.id}.html`), html, "utf8");
  }

  const total = Math.round(cursor * 100) / 100;
  const steps = content.steps.length;

  // نقط التقدم: عدد النقط = عدد الخطوات، وكل مشهد بيولّع نقطته
  const dotSets = plan
    .map((sc, i) => {
      const gold = sc.kind === "intro" ? 0 : sc.kind === "outro" ? steps : i;
      const sets = [];
      for (let d = 1; d <= steps; d += 1) {
        sets.push(
          `  tl.set("#dot-${d}", { backgroundColor: "${d <= gold ? COLORS.gold : "#365E8C"}" }, ${sc.start});`,
        );
      }
      return sets.join("\n");
    })
    .join("\n");

  const mounts = plan
    .map(
      (sc) => `    <div id="${sc.id}" class="scene" data-composition-id="${sc.id}"
      data-composition-src="compositions/gen/${sc.id}.html"
      data-start="${sc.start}" data-duration="${sc.duration}"
      data-track-index="1" data-width="1080" data-height="1080"></div>`,
    )
    .join("\n");

  const audio = plan
    .filter((sc) => sc.audioFile)
    .map((sc, i) => {
      const rel = path
        .relative(ROOT, sc.audioFile)
        .split(path.sep)
        .join("/");
      return `    <audio id="vo-${String(i + 1).padStart(2, "0")}" src="${rel}"
      data-start="${sc.start}" data-duration="${sc.audioLen ?? sc.duration}" data-volume="1"></audio>`;
    })
    .join("\n");

  const kicker = (content.brand && content.brand.kicker) || "";
  const title = (content.brand && content.brand.title) || content.id;
  const dots = Array.from({ length: steps }, (_, i) => `      <div id="dot-${i + 1}" class="dot"></div>`).join("\n");

  const indexHtml = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <script src="${GSAP_CDN}"></script>
    <style>
      @font-face {
        font-family: "Cairo";
        src: url("assets/fonts/Cairo.ttf") format("truetype");
        font-weight: 200 1000;
        font-display: block;
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body {
        width: 1080px; height: 1080px; overflow: hidden;
        background: ${COLORS.bgTop}; font-family: "Cairo", sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      #root { position: relative; width: 1080px; height: 1080px; overflow: hidden; direction: rtl; }
      .bg {
        position: absolute; inset: 0;
        background:
          radial-gradient(circle at 50% 52%, rgba(26,44,80,.95) 0%, rgba(18,40,72,0) 62%),
          linear-gradient(180deg, ${COLORS.bgTop} 0%, ${COLORS.bgBottom} 92%);
      }
      .dots { position: absolute; z-index: 30; left: 90px; top: 67px; display: flex; gap: 9px; direction: ltr; }
      .dot { width: 22px; height: 22px; border-radius: 50%; background: #365E8C; }
      .kicker {
        position: absolute; z-index: 30; right: 89px; top: 86px; font-size: 28px; font-weight: 500;
        line-height: 1.4; color: ${COLORS.kicker}; white-space: nowrap;
      }
      .bar-track {
        position: absolute; z-index: 30; left: 86px; top: 1014px; width: 893px; height: 9px;
        border-radius: 5px; background: #1B3558; overflow: hidden;
      }
      .bar-fill {
        position: absolute; inset: 0; border-radius: 5px; background: ${COLORS.cyan};
        transform-origin: left center; transform: scaleX(0.01);
      }
      .scene { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}"
      data-width="1080" data-height="1080" data-fps="25">
      <div class="bg" data-layout-ignore></div>
      <div class="dots">
${dots}
      </div>
      <div class="kicker">${kicker}</div>
      <div class="bar-track"><div id="bar-fill" class="bar-fill"></div></div>

${mounts}

${audio}
    </div>
    <script>
      var tl = gsap.timeline({ paused: true });
      tl.fromTo(".kicker", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      tl.fromTo(".dots", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
${dotSets}
      tl.fromTo("#bar-fill", { scaleX: 0.01 }, { scaleX: 1, duration: ${total}, ease: "none" }, 0);
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;

  fs.writeFileSync(path.join(ROOT, "index.html"), indexHtml, "utf8");

  console.log(`✓ ${plan.length} مشهد · ${total} ثانية · ${steps} خطوات`);
  for (const sc of plan) {
    const a = sc.audioFile ? path.basename(sc.audioFile) : "بدون صوت";
    console.log(`  ${sc.id}  ${sc.start.toFixed(2)}s → ${(sc.start + sc.duration).toFixed(2)}s  ${a}`);
  }
  console.log(`✓ index.html + compositions/gen/*.html`);
  return { content, plan, total };
}

export { build };

// لو اتنفذ من غير make.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await build(process.argv[2] || "content/post3.json");
}
