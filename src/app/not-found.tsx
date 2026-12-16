import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/button";
import { ErrorScreen } from "@/components/ui/error-screen";

export const metadata: Metadata = { title: "הדף לא נמצא" };

export default function NotFound() {
  return (
    <ErrorScreen
      mark="404"
      title="הדף הזה עוד מחפש את הזיווג שלו"
      actions={
        <LinkButton href="/dashboard" arrow>
          ללוח העבודה
        </LinkButton>
      }
    >
      <p>לא מצאנו את הדף. אולי הקישור השתנה, או שהמועמד או ההצעה כבר נמחקו.</p>
    </ErrorScreen>
  );
}
