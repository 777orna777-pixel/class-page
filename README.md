# דף הכיתה · מפתחי AI · מחזור 18

ריפו לתרגול שיתוף פעולה ב-GitHub: Fork, Branch, Pull Request, בדיקה אוטומטית (CI) ופרסום אוטומטי (CD).

האתר: https://okorai.github.io/class-page/

## מה עושים

1. לוחצים **Fork** למעלה מימין, ואז **Create fork**. נוצר עותק של הריפו בחשבון שלכם.
2. בעותק שלכם לוחצים **Code** ומעתיקים את הכתובת.
3. ב-VS Code או ב-Cursor: **Source Control** > **Clone Repository**, מדביקים את הכתובת ובוחרים תיקייה.
4. לוחצים על שם הענף בשורת הסטטוס למטה > **Create new branch...** וכותבים שם, למשל `add-dana`.
5. בתיקייה `students` יוצרים קובץ חדש בשם שלכם באנגלית, למשל `students/dana.json`:

```json
{
  "name": "דנה",
  "profession": "מפתחת Full Stack"
}
```

6. ב-**Source Control** כותבים הודעה, לוחצים **Commit**, ואז **Publish Branch**.
7. ב-GitHub, בעותק שלכם, לוחצים **Compare & pull request** ואז **Create pull request**.
8. מחכים לבדיקה. ✅ אומר שהכרטיס תקין. ❌ אומר שצריך לתקן: לוחצים **Details** וקוראים מה כתוב.
9. אחרי המיזוג, הכרטיס מופיע באתר תוך דקה או שתיים.

## הכללים לכרטיס

- שם הקובץ: אותיות אנגליות קטנות, מספרים ומקף, ומסתיים ב-`.json`. למשל `dana.json`.
- רק שני שדות: `name` (שם פרטי, עד 20 תווים) ו-`profession` (עיסוק, עד 40 תווים).
- בלי מייל, טלפון או קישורים.

## בדיקה במחשב (לא חובה)

```
node scripts/check-cards.mjs
```
