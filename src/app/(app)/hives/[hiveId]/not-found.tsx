import Link from 'next/link';
import { t } from '@/i18n';

export default function HiveNotFound() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('page.notFound')}</h1>
      <Link href="/" className="inline-flex min-h-12 items-center text-lg font-semibold underline">
        {t('hive.back')}
      </Link>
    </div>
  );
}
