/**
 * scenes.mjs — بيبني ملف المشهد الكامل (template) من بيانات ملف المحتوى.
 *
 * كل مشهد بيطلع ملف HTML مستقل في compositions/gen/ وبيتحمّل من index.html
 * كـ sub-composition، فالتايم لاين بتاع كل مشهد مستقل.
 */

import { COLORS, SCENE_CSS, blockHtml, sparkleSvg, words, escapeHtml } from "./templates.mjs";

const GSAP_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js";

function wrap(id, duration, body, timelineJs) {
  const css = SCENE_CSS.replaceAll("%ID", id);
  return `<template id="${id}-template">
  <div data-composition-id="${id}" data-width="1080" data-height="1080" data-duration="${duration}">
    <script src="${GSAP_CDN}"></script>
    <style>${css}</style>
    ${body}
    <script>
      (function () {
        var R = '[data-composition-id="${id}"]';
        function q(sel) { return document.querySelectorAll(R + " " + sel); }
        var tl = gsap.timeline({ paused: true });
${timelineJs}
        window.__timelines = window.__timelines || {};
        window.__timelines["${id}"] = tl;
        tl.seek(0);
      })();
    </script>
  </div>
</template>
`;
}

/** المشهد الافتتاحي: أيقونة + عنوان + سطر سماوي + شارة */
export function introScene(id, cfg, duration) {
  const titleLines = cfg.title_lines && cfg.title_lines.length
    ? cfg.title_lines
    : [cfg.title || ""];
  const titleHtml = titleLines
    .map((line) => `<span class="line">${words(line)}</span>`)
    .join("");

  const body = `
    <div class="bg"></div>
    <div class="intro-icon">
      <svg width="114" height="138" viewBox="0 0 114 138" fill="none">
        <rect x="1.5" y="1.5" width="111" height="135" rx="16" stroke="${COLORS.cyanDeep}" stroke-width="3"/>
        <line x1="30" y1="44" x2="84" y2="44" stroke="${COLORS.cyan}" stroke-width="4"/>
        <line x1="30" y1="70" x2="84" y2="70" stroke="${COLORS.cyan}" stroke-width="4"/>
        <line x1="30" y1="96" x2="84" y2="96" stroke="${COLORS.cyan}" stroke-width="4"/>
      </svg>
      <span class="spark" style="left:106px;top:6px;width:40px;height:40px">${sparkleSvg(40, COLORS.gold)}</span>
    </div>
    <div class="intro-title">${titleHtml}</div>
    ${cfg.subtitle ? `<div class="intro-sub">${escapeHtml(cfg.subtitle)}</div>` : ""}
    ${cfg.badge ? `<div class="badge"><span>${escapeHtml(cfg.badge)}</span></div>` : ""}
  `;

  const timelineJs = `        tl.fromTo(q(".intro-icon"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0);
        tl.fromTo(q(".intro-title .w"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.08);
        tl.fromTo(q(".intro-sub"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.3);
        tl.fromTo(q(".badge"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.4);`;

  return wrap(id, duration, body, timelineJs);
}

/** مشهد خطوة: صندوق + شارة الخطوة + عنوانين + رسمة + كابشن */
export function stepScene(id, cfg, duration, index, totalSteps) {
  const lines = cfg.title_lines && cfg.title_lines.length
    ? cfg.title_lines
    : [cfg.title || ""];
  const titleHtml = lines
    .slice(0, 2)
    .map((line, i) => `<span class="line l${i + 1}">${words(line)}</span>`)
    .join("");
  const label = cfg.label || `الخطوة ${index + 1}`;

  const body = `
    <div class="bg"></div>
    <div class="box">
      <div class="pill">${escapeHtml(label)}</div>
      <div class="title">${titleHtml}</div>
    </div>
    ${blockHtml(cfg.block || {})}
    ${cfg.caption ? `<div class="caption">${escapeHtml(cfg.caption)}</div>` : ""}
  `;

  const timelineJs = `        tl.fromTo(q(".box"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0);
        tl.fromTo(q(".pill"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.08);
        tl.fromTo(q(".l1 .w"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.14);
        tl.fromTo(q(".l2 .w"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.26);
        tl.fromTo(q(".art"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.34);
        tl.fromTo(q(".caption"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.46);`;

  return wrap(id, duration, body, timelineJs);
}

/** الخاتمة: عنوان + نجوم + خط + التوقيع + الهاشتاج */
export function outroScene(id, cfg, duration) {
  const lines = cfg.title_lines && cfg.title_lines.length
    ? cfg.title_lines
    : [cfg.title || ""];
  const titleHtml = lines
    .map((line) => `<span class="line">${words(line)}</span>`)
    .join("");

  const body = `
    <div class="bg"></div>
    <div class="outro-title">${titleHtml}</div>
    <span class="spark sp-1" style="width:38px;height:38px">${sparkleSvg(38, COLORS.cyan)}</span>
    <span class="spark sp-2" style="width:26px;height:26px">${sparkleSvg(26, COLORS.gold)}</span>
    <span class="spark sp-3" style="width:20px;height:20px">${sparkleSvg(20, COLORS.gold)}</span>
    <span class="spark sp-4" style="width:28px;height:28px">${sparkleSvg(28, COLORS.cyan)}</span>
    <div class="divider"></div>
    ${cfg.signature ? `<div class="signature">${escapeHtml(cfg.signature)}</div>` : ""}
    ${cfg.hashtag ? `<div class="hashtag">${escapeHtml(cfg.hashtag)}</div>` : ""}
  `;

  const timelineJs = `        tl.fromTo(q(".outro-title .w"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.05);
        tl.fromTo(q(".spark"), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: "power2.out" }, 0.1);
        tl.fromTo(q(".divider"), { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: "power2.out" }, 0.35);
        tl.fromTo(q(".signature"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.45);
        tl.fromTo(q(".hashtag"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.55);`;

  return wrap(id, duration, body, timelineJs);
}
