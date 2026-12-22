import Link from 'next/link';
import type { Hive } from '@/domain/hives';
import { t } from '@/i18n';

// Each hive is a large row that opens the hive's page.
export function HiveList({ hives }: { hives: Hive[] }) {
  if (hives.length === 0) return <p className="text-lg">{t('hives.empty')}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {hives.map((hive) => (
        <li key={hive.id}>
          <Link
            href={`/hives/${hive.id}`}
            data-hive-row
            className="flex min-h-12 items-center rounded-lg border border-stone-300 bg-white px-4 text-xl font-semibold"
          >
            {hive.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
