# مصنع الفيديو العربي

**One content file in, one 1080×1080 Arabic explainer video out.** HTML + CSS + GSAP compositions rendered to MP4 with [HyperFrames](https://github.com/heygen-com/hyperframes).

مصنع فيديوهات لينكدإن بالستايل الثابت: خلفية كحلي، سماوي وذهبي، خط Cairo، عنوانين (أبيض + ذهبي)، أربع خطوات، وتعليق صوتي مصري، وخاتمة بتوقيع وهاشتاج.

الفكرة كلها: **ملف JSON واحد لكل بوست**، وأمر واحد يطلع الفيديو.

---

## المتطلبات

| الحاجة | النسخة |
| --- | --- |
| Node.js | 22.19 أو أحدث |
| FFmpeg | أي نسخة حديثة، على الـ PATH |
| Chrome أو Chromium | بيتستخدم للرندر (مفيش GPU مطلوب) |

مفيش `npm install` ولا API key ولا حساب. الرندر محلي بالكامل.

```bash
node -v          # لازم 22.19+
ffmpeg -version
```

---

## أول فيديو في ٣ خطوات

```bash
# 1) ابني الـ composition من ملف المحتوى
npm run build

# 2) شوف الفريمات قبل الرندر (اختياري بس بيوفر وقت)
npx hyperframes@0.10.20 snapshot --at 2,8,15

# 3) ارندر
npm run make
```

الناتج: `out/post3_ai_questions.mp4` — 1080×1080، 25 إطار/ثانية، H.264 + AAC.

أوامر مفيدة:

| الأمر | بيعمل إيه |
| --- | --- |
| `npm run build` | يقرأ `content/post3.json` ويكتب `index.html` + `compositions/gen/*.html` |
| `npm run make` | build + render (فيديو كامل) |
| `npm run check` | فحص التخطيط والنص والحركة والتباين قبل الرندر |
| `npm run preview` | معاينة حية في المتصفح |
| `node scripts/make.mjs content/post3.json --quality draft` | رندر سريع للمراجعة |
| `node scripts/make.mjs content/post3.json --no-render` | بناء بس من غير رندر |

> نسخة الـ CLI مثبتة عند `0.10.20` في `scripts/make.mjs` و`package.json`، لأن الأداة لسه 0.x وبتتغير بين الإصدارات. لو حدّثتها، حدّثها في المكانين.

---

## إضافة فيديو جديد

1. انسخ `content/post3.json` لملف جديد، مثلًا `content/post4.json`.
2. غيّر النصوص: العنوان، الخطوات، الكابشن، نص التعليق الصوتي.
3. سجّل الصوت (أو ولّده) وحطّه في `assets/audio/post4/` بنفس الأسماء اللي في الملف.
4. شغّل:

```bash
node scripts/make.mjs content/post4.json
```

خلاص. مش بتلمس HTML ولا CSS.

---

## شرح ملف المحتوى

```jsonc
{
  "id": "post3_ai_questions",          // اسم الملف الناتج
  "brand": {
    "title": "…",                      // عنوان الصفحة (مش بيظهر في الفيديو)
    "kicker": "…",                     // السطر الصغير فوق يمين، ثابت في كل المشاهد
    "signature": "مصطفى الصعيدي",       // التوقيع في الخاتمة
    "hashtag": "#الصعيدي_AI"            // الهاشتاج في الخاتمة
  },
  "audio_dir": "assets/audio/post3",    // مجلد ملفات الصوت بتاعة البوست ده
  "intro": { … },
  "steps": [ { … }, { … } ],
  "outro": { … }
}
```

### المشهد الافتتاحي `intro`

| الحقل | إجباري | إيه بيعمله |
| --- | --- | --- |
| `title_lines` | ✅ | سطر أو سطرين، العنوان الكبير |
| `subtitle` | — | السطر السماوي تحت العنوان |
| `badge` | — | الشارة الذهبية، مثلًا `"٤ خطوات"` |
| `audio` | — | اسم ملف الصوت جوه `audio_dir` |
| `audio_pad` | — | ثواني سكوت بعد الصوت (افتراضي 0.25) |
| `duration` | — | مدة المشهد لو مفيش صوت |
| `narration` | — | نص التعليق الصوتي (للتسجيل، مش بيظهر في الفيديو) |

### الخطوات `steps[]`

كل خطوة = مشهد كامل: صندوق، شارة الخطوة، عنوانين، رسمة، كابشن.

| الحقل | إجباري | إيه بيعمله |
| --- | --- | --- |
| `label` | — | شارة الخطوة، مثلًا `"الخطوة ١"` |
| `title_lines` | ✅ | سطرين بالكتير: الأول أبيض والتاني ذهبي |
| `caption` | — | السطر تحت الصندوق |
| `block` | — | الرسمة اللي جوه الصندوق (تحت) |
| `audio` / `audio_pad` / `duration` | — | زي الافتتاحية |
| `narration` | — | نص التعليق الصوتي |

### الخاتمة `outro`

`title_lines` (سطرين)، و`signature` و`hashtag` (لو مش مكتوبين بياخدهم من `brand`)، ونفس حقول الصوت.

### المدد الزمنية

- لو فيه ملف صوت: **المدة = طول الصوت + `audio_pad`**.
- لو مفيش صوت: **المدة = `duration`**.
- إجمالي الفيديو = مجموع مدد المشاهد، وشريط التقدم تحت بيتحرك بالنسبة دي.

---

## الرسومات (block types)

كل خطوة بتختار رسمة واحدة من أربعة:

| النوع | الشكل | خصائص اختيارية |
| --- | --- | --- |
| `documents` | ورقة نص + موبايل بيتصوّر | — |
| `quiz` | كارت أداة: نص الدرس ← أسئلة + نموذج إجابة | `lesson_label`, `answer_label`, `questions_label`, `numerals` |
| `review` | أربع صفوف مراجعة بأيقونات | `rows: [{text, icon, color}]` — الأيقونات: `check`, `cross`, `pencil`, `plus`، والألوان: `ink`, `muted`, `gold`, `cyan` |
| `clock` | ساعة + سهم + مستند | — |

```jsonc
"block": { "type": "review", "rows": [
  { "text": "سؤال تمام",  "icon": "check",  "color": "ink"   },
  { "text": "سؤال غلط",   "icon": "cross",  "color": "muted" }
]}
```

عايز رسمة جديدة؟ ضيفها في `blockHtml()` جوه `scripts/templates.mjs` وبعدها اسمح بيها في `BLOCK_TYPES` جوه `scripts/build.mjs`.

---

## تغيير الألوان والخط والصوت

**الألوان** — كلها في `COLORS` أول `scripts/templates.mjs`:

```js
export const COLORS = {
  bgTop: "#0A162C",      // خلفية أعلى الفريم
  panel: "#0D2343",      // الصندوق
  cyan:  "#5DD2E6",      // السماوي
  gold:  "#E9C05F",      // الذهبي
  …
};
```

**الخط** — Cairo (رخصة OFL) مش محفوظ في الريبو؛ أول بناء بينزّله في `assets/fonts/Cairo.ttf`. عايز خط تاني؟ حطّ الملف في نفس المكان، وغيّر `@font-face` في `scripts/build.mjs` و`"Cairo"` في `scripts/templates.mjs`.

**أحجام الخط** — في `SCENE_CSS` جوه `scripts/templates.mjs` (`.title` للعنوان، `.caption` للكابشن، وهكذا).

**التعليق الصوتي** — ملف صوت لكل مشهد في `assets/audio/<post>/`، بيتبني على طول الصوت. التوليد نفسه برّه الريبو (أي TTS أو تسجيل بصوتك)؛ `narration` في ملف المحتوى هو النص اللي بتغذّي بيه الـ TTS. الريبو مش فيه أي مفاتيح أو حسابات.

---

## ليه العربية بتتظبط هنا

- `<html lang="ar" dir="rtl">` و`direction: rtl` على كل مشهد.
- **تقسيم الكلمات** بس (span لكل كلمة) — التحريك حرف حرف بيكسر وصل الحروف العربية.
- الحركة كلها `opacity` و`y` و`scale` على كلمات كاملة، مش على حروف.
- خط Cairo متغيّر الوزن (200–1000) بيتحمّل بـ `@font-face` مع `font-display: block` عشان الرندر ما يلتقطش خط بديل.
- المحاذاة في مشاهد الخطوات لليمين (RTL طبيعي)، والافتتاحية والخاتمة في النص.

بعد أي تعديل: `npm run check` (بيفحص التخطيط والتباين والحروف المقطوعة)، وبعدها `snapshot` وشوف الفريمات بعينك قبل الرندر.

---

## هيكل المشروع

```
content/post3.json        ← الملف الوحيد اللي بتعدله لكل بوست
scripts/build.mjs         ← JSON → index.html + compositions/gen/*.html
scripts/scenes.mjs        ← قوالب المشاهد (افتتاحية / خطوة / خاتمة)
scripts/templates.mjs     ← الألوان، CSS، الرسومات، النجمة، الأيقونات
scripts/make.mjs          ← أمر واحد: build + render
compositions/gen/         ← مشاهد مولّدة (متعملهاش تعديل يدوي)
index.html                ← الجذر: الخلفية، النقط، الشريط، الصوت (مولّد)
assets/fonts/             ← Cairo (بيتنزل تلقائي) + OFL.txt
assets/audio/             ← صوت كل بوست (مش محفوظ في الريبو)
out/                      ← الفيديوهات الناتجة
```

`index.html` و`compositions/gen/` ملفات مولّدة — التعديل بيتم في `content/` أو `scripts/`.

---

## الترخيص

الكود هنا تحت MIT — شوف [LICENSE](LICENSE).
الرندر بيتم بـ [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0، HeyGen) وبيتستخدم من خلال الـ CLI، والخط Cairo تحت رخصة SIL Open Font License 1.1. التفاصيل في [NOTICE](NOTICE).
