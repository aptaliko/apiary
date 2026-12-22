'use client';

import { t } from '@/i18n';
import { Button } from '@/components/ui/button';

// An error the page did not expect: the owner sees the generic Greek message and can try again.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
      <p role="alert" className="text-xl">
        {t('errors.UNEXPECTED')}
      </p>
      <Button onClick={reset}>{t('page.retry')}</Button>
    </main>
  );
}
