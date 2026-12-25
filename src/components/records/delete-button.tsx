'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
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
    // The first tap is an icon; its name is screen-reader text and a tooltip. The words appear only
    // with the confirmation, which says what will happen.
    return (
      <Button variant="secondary" title={t(label)} onClick={() => setArmed(true)} className="min-w-12 px-0 text-danger">
        <Icon name="trash" />
        <span className="sr-only">{t(label)}</span>
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {warning ? <p className="w-full text-lg text-danger">{t(warning)}</p> : null}
      <Button onClick={confirm} disabled={pending}>
        {t('records.confirmDelete')}
      </Button>
      <Button variant="secondary" onClick={() => setArmed(false)}>
        {t('records.cancel')}
      </Button>
      {message ? (
        <p role="alert" className="w-full text-danger">
          {message}
        </p>
      ) : null}
    </div>
  );
}
