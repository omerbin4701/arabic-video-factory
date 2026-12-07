/**
 * templates.mjs — قوالب المشاهد (HTML + CSS + GSAP).
 *
 * كل مشهد بيتولد كـ <template> مستقل فيه:
 *   - ستايل خاص بيه ومحدد بـ data-composition-id (عشان مشاهد كتير في نفس الصفحة)
 *   - النصوص جاهزة في الـ DOM (مفيش حقن وقت التشغيل)
 *   - تقسيم الكلمات لـ spans وقت البناء (مش حرف حرف)
 *   - تايم لاين GSAP متسجل على window.__timelines باسم المشهد
 */

export const COLORS = {
  bgTop: "#0A162C",
  bgBottom: "#122848",
  panel: "#0D2343",
  panelBorder: "#38608A",
  card: "#0B1B33",
  cardBorder: "#2E5C8A",
  cyanFill: "#1E4E7E",
  ink: "#F4F8FA",
  cyan: "#5DD2E6",
  cyanDeep: "#2AA0C0",
  gold: "#E9C05F",
  muted: "#84C5D6",
  kicker: "#7FB6CE",
  grey: "#9BA9BC",
  red: "#E05A5A",
  hairline: "#24405F",
};

/** CSS المشهد، مقصوص على المشهد نفسه بـ %ID */
export const SCENE_CSS = `
  [data-composition-id="%ID"] {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1080px;
    overflow: hidden;
    font-family: "Cairo", sans-serif;
    direction: rtl;
    -webkit-font-smoothing: antialiased;
  }
  [data-composition-id="%ID"] * { margin: 0; padding: 0; box-sizing: border-box; }

  [data-composition-id="%ID"] .bg {
    position: absolute; inset: 0;
    background:
      radial-gradient(circle at 50% 52%, rgba(26,44,80,.95) 0%, rgba(18,40,72,0) 62%),
      linear-gradient(180deg, ${COLORS.bgTop} 0%, ${COLORS.bgBottom} 92%);
  }

  /* الصندوق */
  [data-composition-id="%ID"] .box {
    position: absolute; left: 86px; top: 146px; width: 908px; height: 695px;
    border-radius: 30px; background: ${COLORS.panel};
    border: 2px solid ${COLORS.panelBorder};
  }
  [data-composition-id="%ID"] .pill {
    position: absolute; right: 60px; top: 40px; height: 62px; padding: 0 34px;
    display: flex; align-items: center; justify-content: center;
    border-radius: 31px; border: 2px solid ${COLORS.panelBorder};
    color: ${COLORS.cyan}; font-size: 30px; font-weight: 600; white-space: nowrap;
  }

  /* العنوان: سطر أبيض + سطر ذهبي، محاذاة يمين */
  [data-composition-id="%ID"] .title {
    position: absolute; right: 64px; top: 141px; text-align: right;
    font-size: 58px; font-weight: 800; line-height: 73px; white-space: nowrap;
  }
  [data-composition-id="%ID"] .line { display: block; white-space: nowrap; }
  [data-composition-id="%ID"] .l1 { color: ${COLORS.ink}; }
  [data-composition-id="%ID"] .l2 { color: ${COLORS.gold}; }
  [data-composition-id="%ID"] .w { display: inline-block; white-space: pre; }

  [data-composition-id="%ID"] .caption {
    position: absolute; left: 0; top: 918px; width: 1080px; text-align: center;
    font-size: 38px; font-weight: 500; line-height: 1.3; color: ${COLORS.muted};
  }

  /* ---------- المشهد الافتتاحي ---------- */
  [data-composition-id="%ID"] .intro-icon { position: absolute; left: 458px; top: 250px; width: 170px; height: 150px; }
  [data-composition-id="%ID"] .intro-title {
    position: absolute; left: 0; top: 500px; width: 1080px; text-align: center;
    font-size: 93px; font-weight: 800; line-height: 1.1; color: ${COLORS.ink};
  }
  [data-composition-id="%ID"] .intro-sub {
    position: absolute; left: 0; top: 622px; width: 1080px; text-align: center;
    font-size: 40px; font-weight: 600; line-height: 1.2; color: ${COLORS.cyan};
  }
  [data-composition-id="%ID"] .badge {
    position: absolute; left: 0; top: 671px; width: 1080px; display: flex; justify-content: center;
  }
  [data-composition-id="%ID"] .badge span {
    display: inline-flex; align-items: center; justify-content: center;
    height: 78px; padding: 0 34px; border-radius: 39px;
    border: 2px solid ${COLORS.gold}; color: ${COLORS.gold};
    font-size: 35px; font-weight: 600;
  }

  /* ---------- الخاتمة ---------- */
  [data-composition-id="%ID"] .outro-title {
    position: absolute; left: 0; top: 372px; width: 1080px; text-align: center;
    font-size: 71px; font-weight: 800; line-height: 92px; color: ${COLORS.ink};
  }
  [data-composition-id="%ID"] .outro-title .line { white-space: nowrap; }
  [data-composition-id="%ID"] .divider {
    position: absolute; left: 430px; top: 611px; width: 220px; height: 3px;
    background: ${COLORS.panelBorder}; border-radius: 2px;
  }
  [data-composition-id="%ID"] .signature {
    position: absolute; left: 0; top: 681px; width: 1080px; text-align: center;
    font-size: 44px; font-weight: 800; color: ${COLORS.ink};
  }
  [data-composition-id="%ID"] .hashtag {
    position: absolute; left: 0; top: 768px; width: 1080px; text-align: center;
    font-size: 44px; font-weight: 800; color: ${COLORS.gold}; direction: rtl;
  }
  [data-composition-id="%ID"] .spark { position: absolute; display: block; line-height: 0; }
  [data-composition-id="%ID"] .sp-1 { left: 232px; top: 302px; }
  [data-composition-id="%ID"] .sp-2 { left: 812px; top: 432px; }
  [data-composition-id="%ID"] .sp-3 { left: 195px; top: 620px; }
  [data-composition-id="%ID"] .sp-4 { left: 846px; top: 686px; }

  /* ---------- الرسمة: ورقة + موبايل ---------- */
  [data-composition-id="%ID"] .art { position: absolute; left: 0; top: 0; width: 1080px; height: 1080px; }
  [data-composition-id="%ID"] .doc {
    position: absolute; left: 278px; top: 522px; width: 350px; height: 286px;
    border-radius: 18px; background: ${COLORS.card}; border: 2px solid ${COLORS.cardBorder};
  }
  [data-composition-id="%ID"] .doc-line { position: absolute; left: 34px; height: 9px; border-radius: 5px; background: ${COLORS.grey}; }
  [data-composition-id="%ID"] .phone {
    position: absolute; left: 622px; top: 574px; width: 150px; height: 240px;
    border-radius: 24px; border: 2px solid ${COLORS.gold};
  }
  [data-composition-id="%ID"] .phone-screen {
    position: absolute; left: 14px; top: 30px; right: 14px; bottom: 26px;
    border-radius: 10px; background: ${COLORS.cyanFill}; border: 2px solid ${COLORS.cyanDeep};
  }
  [data-composition-id="%ID"] .phone-speaker { position: absolute; left: 34%; top: 13px; width: 32%; height: 6px; border-radius: 3px; background: ${COLORS.gold}; }
  [data-composition-id="%ID"] .phone-home { position: absolute; left: 32%; bottom: 11px; width: 36%; height: 5px; border-radius: 3px; background: ${COLORS.gold}; }
  [data-composition-id="%ID"] .phone-line { position: absolute; left: 22px; right: 22px; height: 8px; border-radius: 4px; background: ${COLORS.grey}; }
  [data-composition-id="%ID"] .cam {
    position: absolute; left: 741px; top: 555px; width: 54px; height: 54px;
    border-radius: 50%; background: ${COLORS.bgTop}; border: 3px solid ${COLORS.gold};
  }
  [data-composition-id="%ID"] .cam-body { position: absolute; left: 12px; top: 17px; width: 28px; height: 20px; border-radius: 4px; border: 2px solid ${COLORS.gold}; }
  [data-composition-id="%ID"] .cam-lens { position: absolute; left: 19px; top: 22px; width: 13px; height: 12px; border-radius: 50%; border: 2px solid ${COLORS.gold}; }

  /* ---------- الرسمة: كارت الأداة ---------- */
  [data-composition-id="%ID"] .quiz {
    position: absolute; left: 150px; top: 520px; width: 780px; height: 296px;
    border-radius: 22px; background: ${COLORS.card}; border: 2px solid ${COLORS.cardBorder};
  }
  [data-composition-id="%ID"] .quiz-dots { position: absolute; right: 26px; top: 20px; display: flex; gap: 8px; }
  [data-composition-id="%ID"] .quiz-dots i { width: 10px; height: 10px; border-radius: 50%; background: ${COLORS.cardBorder}; }
  [data-composition-id="%ID"] .quiz-spark { position: absolute; left: 24px; top: 16px; }
  [data-composition-id="%ID"] .quiz-right { position: absolute; right: 28px; top: 62px; width: 292px; display: flex; flex-direction: column; gap: 24px; }
  [data-composition-id="%ID"] .pill-solid {
    height: 66px; border-radius: 12px; background: ${COLORS.cyanFill}; border: 2px solid ${COLORS.cyanDeep};
    display: flex; align-items: center; justify-content: center;
    color: ${COLORS.ink}; font-size: 30px; font-weight: 700;
  }
  [data-composition-id="%ID"] .pill-outline {
    height: 66px; border-radius: 12px; border: 2px solid ${COLORS.cyanDeep};
    display: flex; align-items: center; justify-content: center;
    color: ${COLORS.cyan}; font-size: 28px; font-weight: 600;
  }
  [data-composition-id="%ID"] .quiz-left {
    position: absolute; right: 342px; top: 56px; width: 300px; height: 226px;
    border-radius: 16px; border: 2px solid ${COLORS.cardBorder};
  }
  [data-composition-id="%ID"] .quiz-title {
    position: absolute; right: 0; top: 18px; width: 100%; text-align: center;
    color: ${COLORS.cyan}; font-size: 28px; font-weight: 600;
  }
  [data-composition-id="%ID"] .quiz-row { position: absolute; right: 26px; display: flex; align-items: center; gap: 18px; }
  [data-composition-id="%ID"] .quiz-num {
    width: 30px; height: 30px; border-radius: 50%; border: 2px solid ${COLORS.grey};
    display: flex; align-items: center; justify-content: center;
    color: ${COLORS.ink}; font-size: 19px; font-weight: 600;
  }
  [data-composition-id="%ID"] .quiz-bar { height: 7px; border-radius: 4px; background: ${COLORS.grey}; }

  /* ---------- الرسمة: خطوات المراجعة ---------- */
  [data-composition-id="%ID"] .review { position: absolute; left: 180px; top: 508px; width: 720px; display: flex; flex-direction: column; gap: 14px; }
  [data-composition-id="%ID"] .review-row {
    height: 52px; border-radius: 12px; background: ${COLORS.card}; border: 2px solid ${COLORS.hairline};
    display: flex; align-items: center; justify-content: flex-start; gap: 16px; padding: 0 16px;
  }
  [data-composition-id="%ID"] .review-text { font-size: 30px; font-weight: 600; }
  [data-composition-id="%ID"] .t-ink { color: ${COLORS.ink}; }
  [data-composition-id="%ID"] .t-muted { color: ${COLORS.muted}; }
  [data-composition-id="%ID"] .t-gold { color: ${COLORS.gold}; }
  [data-composition-id="%ID"] .t-cyan { color: ${COLORS.cyan}; }
  [data-composition-id="%ID"] .ico {
    width: 30px; height: 30px; border-radius: 8px; border: 2px solid currentColor;
    display: flex; align-items: center; justify-content: center; flex: 0 0 auto;
  }

  /* ---------- الرسمة: ساعة + مستند ---------- */
  [data-composition-id="%ID"] .clock { position: absolute; left: 174px; top: 588px; width: 160px; height: 160px; border-radius: 50%; border: 4px solid ${COLORS.cyan}; }
  [data-composition-id="%ID"] .hand { position: absolute; left: 50%; top: 50%; transform-origin: 0 50%; border-radius: 3px; }
  [data-composition-id="%ID"] .h-hour { width: 42px; height: 7px; background: ${COLORS.ink}; transform: rotate(-90deg); }
  [data-composition-id="%ID"] .h-min { width: 56px; height: 7px; background: ${COLORS.ink}; transform: rotate(30deg); }
  [data-composition-id="%ID"] .h-sec { width: 38px; height: 4px; background: ${COLORS.gold}; transform: rotate(150deg); }
  [data-composition-id="%ID"] .arrow { position: absolute; left: 368px; top: 638px; }
  [data-composition-id="%ID"] .sheet {
    position: absolute; left: 552px; top: 538px; width: 348px; height: 260px;
    border-radius: 16px; background: ${COLORS.card}; border: 2px solid ${COLORS.gold};
  }
  [data-composition-id="%ID"] .sheet-div { position: absolute; left: 50%; top: 16px; bottom: 16px; width: 2px; background: ${COLORS.gold}; }
  [data-composition-id="%ID"] .sheet-line { position: absolute; height: 9px; border-radius: 5px; background: ${COLORS.grey}; width: 96px; }
  [data-composition-id="%ID"] .sheet-spark { position: absolute; left: 320px; top: 4px; }
`;

/** نجمة رباعية زي المستخدمة في الستايل */
export function sparkleSvg(size = 30, color = COLORS.gold) {
  // نجمة رباعية بسيطة، جوا الـ viewBox بالظبط
  const inner = 16;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none">
    <path d="M50 0 L${50 + inner} ${50 - inner} L100 50 L${50 + inner} ${50 + inner} L50 100 L${50 - inner} ${50 + inner} L0 50 L${50 - inner} ${50 - inner} Z" fill="${color}"/>
  </svg>`;
}

export function arrowSvg(width = 160, color = COLORS.gold) {
  const h = 40;
  return `<svg width="${width}" height="${h}" viewBox="0 0 ${width} ${h}" fill="none">
    <rect x="0" y="${h / 2 - 5}" width="${width - 26}" height="10" rx="5" fill="${color}"/>
    <path d="M${width - 30} ${h / 2 - 13} L${width} ${h / 2} L${width - 30} ${h / 2 + 13} Z" fill="${color}"/>
  </svg>`;
}

/** كلمة كلمة: <span class="w">…</span> — التقسيم وقت البناء، أبدًا حرف حرف */
export function words(text) {
  return String(text)
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="w">${escapeHtml(w)}</span>`)
    .join(" ");
}

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const DOC_LINES = [
  [36, 197],
  [76, 155],
  [116, 179],
  [156, 137],
  [196, 179],
  [236, 119],
];

/** الرسومات الأربعة — block.type في ملف المحتوى */
export function blockHtml(block = {}) {
  const type = block.type || "documents";

  if (type === "documents") {
    const lines = DOC_LINES.map(
      ([top, width]) => `<div class="doc-line" style="top:${top}px;width:${width}px"></div>`,
    ).join("");
    return `<div class="art">
      <div class="doc">${lines}</div>
      <div class="phone">
        <div class="phone-speaker"></div>
        <div class="phone-screen">
          <div class="phone-line" style="top:26px"></div>
          <div class="phone-line" style="top:62px"></div>
          <div class="phone-line" style="top:98px"></div>
        </div>
        <div class="phone-home"></div>
      </div>
      <div class="cam"><div class="cam-body"></div><div class="cam-lens"></div></div>
    </div>`;
  }

  if (type === "quiz") {
    const nums = block.numerals || ["١", "٢", "٣"];
    const rows = nums
      .slice(0, 3)
      .map(
        (n, i) =>
          `<div class="quiz-row" style="top:${52 + i * 48}px">
             <span class="quiz-num" data-layout-ignore>${escapeHtml(n)}</span>
             <span class="quiz-bar" style="width:${130 - i * 26}px"></span>
           </div>`,
      )
      .join("");
    return `<div class="art">
      <div class="quiz">
        <div class="quiz-dots"><i></i><i></i><i></i></div>
        <div class="quiz-spark">${sparkleSvg(30, COLORS.gold)}</div>
        <div class="quiz-right">
          <div class="pill-solid">${escapeHtml(block.lesson_label || "نص الدرس")}</div>
          <div class="pill-outline">${escapeHtml(block.answer_label || "مع نموذج إجابة")}</div>
        </div>
        <div class="quiz-left">
          <div class="quiz-title">${escapeHtml(block.questions_label || "عشرة أسئلة")}</div>
          ${rows}
        </div>
      </div>
    </div>`;
  }

  if (type === "review") {
    const rows = block.rows || [
      { text: "سؤال تمام", icon: "check", color: "ink" },
      { text: "سؤال غلط", icon: "cross", color: "muted" },
      { text: "صياغة أوضح", icon: "pencil", color: "gold" },
      { text: "سؤال جديد من عندي", icon: "plus", color: "cyan" },
    ];
    const icons = {
      check: { color: COLORS.cyan, glyph: "✓" },
      cross: { color: COLORS.red, glyph: "✕" },
      pencil: { color: COLORS.gold, glyph: "✎" },
      plus: { color: COLORS.cyan, glyph: "+" },
    };
    const html = rows
      .map((r) => {
        const ic = icons[r.icon] || icons.check;
        return `<div class="review-row">
          <span class="ico" style="color:${ic.color};font-size:19px;line-height:1">${ic.glyph}</span>
          <span class="review-text t-${r.color || "ink"}">${escapeHtml(r.text)}</span>
        </div>`;
      })
      .join("");
    return `<div class="art"><div class="review">${html}</div></div>`;
  }

  if (type === "clock") {
    const left = [0, 1, 2, 3]
      .map((i) => `<div class="sheet-line" style="right:30px;top:${40 + i * 52}px"></div>`)
      .join("");
    const right = [0, 1, 2, 3]
      .map((i) => `<div class="sheet-line" style="left:28px;top:${40 + i * 52}px"></div>`)
      .join("");
    return `<div class="art">
      <div class="clock">
        <div class="hand h-hour"></div>
        <div class="hand h-min"></div>
        <div class="hand h-sec"></div>
      </div>
      <div class="arrow">${arrowSvg(160, COLORS.gold)}</div>
      <div class="sheet">
        <div class="sheet-div"></div>
        ${left}${right}
        <div class="sheet-spark">${sparkleSvg(32, COLORS.gold)}</div>
      </div>
    </div>`;
  }

  throw new Error(`block.type غير معروف: ${type} (المتاح: documents, quiz, review, clock)`);
}
