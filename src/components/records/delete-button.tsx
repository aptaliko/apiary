'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { ActionResult } from '@/lib/action-result';
import { t, type MessageKey } from '@/i18n';
import { settle } from '@/lib/unexpected';

// Deleting takes two taps: the first shows the warning and asks, the second deletes. No browser
// dialog is used. After a delete the page is refreshed, or moved to `redirectTo` when the record's
// own page no longer exists.
export function DeleteButton({
  recordId,
  onDelete,
  label = 'records.delete',
  warning,
  redirectTo,
}: {
  recordId: string;
  onDelete: (id: string) => Promise<ActionResult<null>>;
  label?: MessageKey;
  warning?: MessageKey;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function confirm() {
    setPending(true);
    setMessage(null);
    const result = await settle(onDelete(recordId));
    setPending(false);
    if (result.ok) {
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    } else {
      setMessage(result.message);
    }
  }

  if (!armed) {
    return (
      <Button variant="secondary" onClick={() => setArmed(true)}>
        {t(label)}
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {warning ? <p className="w-full text-lg text-red-700">{t(warning)}</p> : null}
      <Button onClick={confirm} disabled={pending}>
        {t('records.confirmDelete')}
      </Button>
      <Button variant="secondary" onClick={() => setArmed(false)}>
        {t('records.cancel')}
      </Button>
      {message ? (
        <p role="alert" className="w-full text-red-700">
          {message}
        </p>
      ) : null}
    </div>
  );
}
