import Link from 'next/link';
import { t } from '@/i18n';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold">{t('page.notFound')}</h1>
      <Link href="/" className="min-h-12 text-lg font-semibold underline">
        {t('app.backHome')}
      </Link>
    </main>
  );
}
