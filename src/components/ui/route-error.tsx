"use client";

import { useEffect } from "react";
import { Button, LinkButton } from "./button";
import { ErrorScreen } from "./error-screen";

export type RouteErrorProps = { error: Error & { digest?: string }; reset: () => void };

// Error boundary content: explains in plain words and offers to try again
export function RouteError({ error, reset }: RouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen
      mark="אופס"
      title="משהו השתבש בדרך"
      reference={error.digest}
      actions={
        <>
          <Button onClick={reset} arrow>
            לנסות שוב
          </Button>
          <LinkButton href="/dashboard" variant="secondary">
            ללוח העבודה
          </LinkButton>
        </>
      }
    >
      <p>זו תקלה אצלנו, לא משהו שעשית. אפשר לנסות שוב בעוד רגע. אם זה חוזר, נשמח לשמוע על זה דרך ״שדכי לנו רעיון״.</p>
    </ErrorScreen>
  );
}
