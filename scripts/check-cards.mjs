// בדיקת הכרטיסים בתיקייה students/
// רצה אוטומטית ב-GitHub Actions על כל Pull Request (וגם אפשר להריץ במחשב: node scripts/check-cards.mjs)
import { readdirSync, readFileSync, existsSync, appendFileSync } from "node:fs";

const DIR = "students";
const NAME_RE = /^[a-z][a-z0-9-]{1,29}\.json$/;
const MAX = { name: 20, profession: 40 };
const MIN = 2;

const errors = [];   // { file, msg }
const okFiles = [];

function bad(file, msg) { errors.push({ file, msg }); }

function findForbidden(text) {
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(text)) return "כתובת מייל";
  if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|co\.il|org|net|io|me|dev|app|ly)\b/i.test(text)) return "קישור";
  if ((text.match(/\d/g) || []).length >= 7) return "מספר טלפון";
  if (/[<>{}]/.test(text)) return "סימנים מיוחדים (< > { })";
  return null;
}

function checkField(file, card, key, label) {
  const v = card[key];
  if (v === undefined) return bad(file, "חסר השדה \"" + key + "\" (" + label + ").");
  if (typeof v !== "string") return bad(file, "השדה \"" + key + "\" צריך להיות טקסט בתוך מרכאות, למשל \"" + key + "\": \"...\".");
  const t = v.trim();
  if (t.length < MIN) return bad(file, "השדה \"" + key + "\" ריק או קצר מדי. כתבו " + label + ".");
  if (t.length > MAX[key]) return bad(file, "השדה \"" + key + "\" ארוך מדי: " + t.length + " תווים. המקסימום הוא " + MAX[key] + ".");
  const f = findForbidden(t);
  if (f) return bad(file, "בשדה \"" + key + "\" נראה שיש " + f + ". בכרטיס כותבים רק שם פרטי ועיסוק, בלי פרטים אישיים.");
}

if (!existsSync(DIR)) {
  bad(DIR, "התיקייה students לא נמצאה.");
} else {
  for (const f of readdirSync(DIR).sort()) {
    const file = DIR + "/" + f;
    if (f === ".gitkeep") continue;
    if (!NAME_RE.test(f)) {
      bad(file, "שם הקובץ לא תקין. משתמשים באותיות אנגליות קטנות, מספרים ומקף, ומסיימים ב-.json. למשל: dana.json או dana-levi.json");
      continue;
    }
    let card;
    try {
      card = JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
    } catch (e) {
      bad(file, "הקובץ הוא לא JSON תקין. בדקו שכל טקסט נמצא בתוך מרכאות \" \", שיש פסיק בין השורות, ושהקובץ מתחיל ב-{ ונגמר ב-}. (פרטים מ-Node: " + e.message + ")");
      continue;
    }
    if (card === null || typeof card !== "object" || Array.isArray(card)) {
      bad(file, "הכרטיס צריך להיות אובייקט אחד בין סוגריים מסולסלים { }.");
      continue;
    }
    const before = errors.length;
    const extra = Object.keys(card).filter(k => k !== "name" && k !== "profession");
    if (extra.length) bad(file, "יש שדות מיותרים: " + extra.join(", ") + ". מותרים רק name ו-profession.");
    checkField(file, card, "name", "שם פרטי");
    checkField(file, card, "profession", "עיסוק");
    if (errors.length === before) okFiles.push(file);
  }
}

// המשפט של הכיתה (לתרגיל הבונוס)
const SENT = "class-sentence.txt";
if (existsSync(SENT)) {
  const s = readFileSync(SENT, "utf8").trim();
  if (/^(<<<<<<<|=======|>>>>>>>)/m.test(s)) bad(SENT, "נשארו בקובץ סימני התנגשות (<<<<<<< או ======= או >>>>>>>). מוחקים אותם ומשאירים משפט אחד.");
  else if (s.includes("\n")) bad(SENT, "המשפט של הכיתה צריך להיות שורה אחת.");
  else if (s.length < 2 || s.length > 80) bad(SENT, "המשפט של הכיתה צריך להיות באורך 2 עד 80 תווים. עכשיו: " + s.length + ".");
  else if (findForbidden(s)) bad(SENT, "במשפט של הכיתה נראה שיש " + findForbidden(s) + ".");
}

console.log("");
for (const f of okFiles) console.log("✅ " + f + " תקין");
for (const e of errors) {
  console.log("❌ " + e.file + ": " + e.msg);
  if (process.env.GITHUB_ACTIONS) console.log("::error file=" + e.file + ",title=הבדיקה נכשלה::" + e.msg);
}
const summary = errors.length
  ? "## ❌ נמצאו " + errors.length + " בעיות\n\n" + errors.map(e => "- **" + e.file + "**: " + e.msg).join("\n") + "\n\nמתקנים את הקובץ, שומרים, עושים Commit ו-Sync. הבדיקה תרוץ שוב לבד."
  : "## ✅ כל הכרטיסים תקינים (" + okFiles.length + ")";
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
console.log("");
if (errors.length) {
  console.log("❌ הבדיקה נכשלה. תקנו את מה שכתוב למעלה, ושמרו שוב (Commit ואז Sync).");
  process.exit(1);
}
console.log("✅ הבדיקה עברה. " + okFiles.length + " כרטיסים תקינים.");
