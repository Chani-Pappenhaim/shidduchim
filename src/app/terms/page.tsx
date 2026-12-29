import type { Metadata } from "next";
import Link from "next/link";
import { Clause, ContactEmailLink, LegalPage } from "@/components/layout/legal-page";

export const metadata: Metadata = { title: "תנאי שימוש" };

const UPDATED = "29 בדצמבר 2026";

// Public page: what a matchmaker agrees to when opening an account
export default function TermsPage() {
  return (
    <LegalPage title="תנאי שימוש" updated={UPDATED}>
      <Clause title="בקצרה">
        <p>
          שדכונס הוא כלי עבודה לשדכנים, לניהול מועמדים, הצעות ופגישות. פתיחת חשבון ושימוש באתר הם הסכמה לתנאים האלה ול
          <Link href="/privacy" className="font-medium text-ink underline underline-offset-4">
            מדיניות הפרטיות
          </Link>
          .
        </p>
      </Clause>

      <Clause title="החשבון">
        <ul className="list-disc ps-5">
          <li>החשבון מיועד לשדכנים בני 18 ומעלה, והוא אישי. אין להעביר את הסיסמה לאחרים.</li>
          <li>יש למסור פרטים נכונים, ולהודיע לנו אם נראה שמישהו אחר נכנס לחשבון.</li>
        </ul>
      </Clause>

      <Clause title="המידע על המועמדים">
        <p>השדכן בוחר איזה מידע להכניס ולמי לשלוח אותו, והוא אחראי לכך. לכן כל שדכן מתחייב:</p>
        <ul className="list-disc ps-5">
          <li>לקבל את הסכמת המועמד לשמירת הפרטים, התמונה והרזומה שלו ולשליחתם לצורך הצעות שידוך.</li>
          <li>להשתמש במידע רק לצורך שידוכים.</li>
          <li>להכניס רק מידע שנחוץ לשידוך ושנמסר בהיתר, ולתקן מידע שגוי.</li>
          <li>לתקן או למחוק את המידע כשמועמד מבקש זאת.</li>
        </ul>
      </Clause>

      <Clause title="מה אסור">
        <ul className="list-disc ps-5">
          <li>להכניס מידע שהושג שלא כדין, או תוכן פוגעני או מטעה.</li>
          <li>לשלוח דרך האתר פרסומות או הודעות שאינן קשורות לשידוכים.</li>
          <li>לנסות להגיע למידע של שדכן אחר, או לשבש את פעולת האתר.</li>
        </ul>
      </Clause>

      <Clause title="מה האתר לא עושה">
        <p>
          האתר לא משדך ולא בודק את המועמדים או את נכונות הפרטים שהוכנסו. הבירורים וההחלטות הם באחריות השדכן והצדדים.
        </p>
      </Clause>

      <Clause title="זמינות ואחריות">
        <p>
          אנחנו משתדלים שהאתר יעבוד תמיד ושהמידע יישמר, אבל ייתכנו תקלות והפסקות. מומלץ לשמור עותק של מידע חשוב גם במקום אחר.
          השירות ניתן כמו שהוא, ואחריותנו לנזק שנגרם מהשימוש בו מוגבלת ככל שהחוק מאפשר.
        </p>
      </Clause>

      <Clause title="סיום השימוש">
        <p>
          אפשר למחוק את החשבון בכל זמן בעמוד ״הפרופיל שלי״. אנחנו רשאים לחסום חשבון שמפר את התנאים או פוגע באחרים.
        </p>
      </Clause>

      <Clause title="שינויים ודין">
        <p>
          התנאים עשויים להתעדכן, ותאריך העדכון האחרון מופיע בראש העמוד. על שינוי מהותי נודיע באתר לפני שייכנס לתוקף. על התנאים חל
          הדין הישראלי.
        </p>
      </Clause>

      <Clause title="יצירת קשר">
        <p>
          לשאלות על התנאים: <ContactEmailLink />
        </p>
      </Clause>
    </LegalPage>
  );
}
