import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = { title: "מדיניות פרטיות" };

const UPDATED = "29 בדצמבר 2026";

function Clause({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t-2 border-ink pt-6">
      <h2 className="mb-3 font-display text-4xl">{title}</h2>
      <div className="flex flex-col gap-3 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

// Public page: what the site keeps, why, where, and how to have it removed
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <Wordmark />
      <header className="mb-10 mt-12 border-b-2 border-ink pb-5">
        <h1 className="font-display text-6xl md:text-7xl">מדיניות פרטיות</h1>
        <p className="mt-2 text-muted">עודכן לאחרונה: {UPDATED}</p>
      </header>
      <div className="flex flex-col gap-10">
        <Clause title="בקצרה">
          <p>
            שדכונס הוא לוח עבודה לשדכנים. כל שדכן רואה רק את המאגר שלו. אנחנו לא מוכרים מידע. כאן מוסבר איזה מידע נשמר, למה הוא משמש ואיך אפשר להסיר אותו.
          </p>
        </Clause>

        <Clause title="איזה מידע נשמר">
          <ul className="list-disc ps-5">
            <li>פרטי החשבון של השדכן: שם, מייל, סיסמה (שמורה רק כקוד מוצפן חד-כיווני), ואם מילאת גם טלפון, עיר, כמה מילים עלייך וחתימה למיילים.</li>
            <li>מה שהשדכן מכניס על המועמדים: פרטים אישיים, תמונה וקובץ רזומה, ההערות הפרטיות שלו, הצעות, פגישות, אירוסין ותזכורות.</li>
            <li>הודעות ששולחים לנו דרך ״שדכי לנו רעיון״, יחד עם הדף שממנו נשלחו.</li>
            <li>כשמחברים חשבון Gmail: כתובת המייל המחוברת והרשאה לשליחת מיילים בלבד, שנשמרת מוצפנת. אין לנו גישה לקריאת תיבת הדואר.</li>
            <li>מועמד שהוזמן לעדכן את פרטיו: המייל שלו וקוד כניסה זמני.</li>
          </ul>
        </Clause>

        <Clause title="למה המידע משמש">
          <p>
            רק כדי להפעיל את המערכת עבור השדכן: להציג את המאגר, לשלוח הצעות במייל לפי בקשתו, לשלוח קודי כניסה וקישורים לבחירת סיסמה, ולשפר את האתר לפי הרעיונות ששולחים לנו.
          </p>
          <p>ההערות הפרטיות של השדכן לא נשלחות לאף אחד, ומועמד שנכנס לעדכן את פרטיו לא רואה אותן ולא רואה מועמדים אחרים.</p>
        </Clause>

        <Clause title="איפה המידע נשמר">
          <p>
            המערכת רצה על Cloudflare, ושם נמצא מסד הנתונים. תמונות וקבצי רזומה נשמרים באחסון קבצים פרטי (Backblaze B2 או Cloudflare), ונפתחים רק לשדכן שהעלה אותם.
            מיילים של המערכת נשלחים דרך שירות הדיוור Brevo, ומיילים של הצעות יוצאים מחשבון ה-Gmail של השדכן עצמו.
          </p>
        </Clause>

        <Clause title="עוגיות">
          <p>האתר משתמש בעוגיות שנדרשות כדי להישאר מחוברים ולהשלים חיבור ל-Gmail.</p>
        </Clause>

        <Clause title="שמירה ומחיקה">
          <p>
            המידע נשמר כל עוד החשבון פעיל. בעמוד ״הפרופיל שלי״ אפשר למחוק את החשבון, ואז נמחקים לצמיתות כל המועמדים, ההצעות, ההערות, התזכורות, הקבצים וההודעות ששלחת לנו.
            מועמד שרוצה לעיין במידע עליו, לתקן אותו או להסיר אותו - כדאי לפנות קודם לשדכן שלו, ואפשר גם לפנות אלינו.
          </p>
        </Clause>

        <Clause title="אבטחה">
          <p>
            החיבור לאתר מוצפן, הסיסמאות וההרשאות שמורות בצורה מוצפנת, וכל פעולה במערכת מוגבלת למידע של השדכן המחובר בלבד. פרטי הקשר של המועמדים, פרטי ההורים, התיאורים, ההערות הפרטיות, התמונות וקבצי הרזומה נשמרים מוצפנים, כך שגם ספקי האחסון לא יכולים לקרוא אותם.
          </p>
        </Clause>

        <Clause title="עדכונים למדיניות">
          <p>המדיניות מתעדכנת כשהאתר משתנה, ותאריך העדכון האחרון מופיע בראש העמוד. על שינוי מהותי בשימוש במידע נודיע באתר לפני שייכנס לתוקף.</p>
        </Clause>

        <Clause title="יצירת קשר">
          <p>
            לשאלות על פרטיות או לבקשות בנושא המידע:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="font-medium text-ink underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          </p>
        </Clause>
      </div>
    </main>
  );
}
