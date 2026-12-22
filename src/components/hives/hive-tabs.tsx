import Link from 'next/link';
import { t } from '@/i18n';

// The two sections of a hive, as tabs. They are links, so the open tab survives a refresh.
export function HiveTabs({ hiveId, active }: { hiveId: string; active: 'inspections' | 'harvests' }) {
  const tabs = [
    { key: 'inspections', label: t('hive.tabInspections') },
    { key: 'harvests', label: t('hive.tabHarvests') },
  ] as const;
  return (
    <nav aria-label={t('hive.sections')} className="mb-6 flex border-b border-stone-300">
      {tabs.map((tab) => {
        const current = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={`/hives/${hiveId}?tab=${tab.key}`}
            aria-current={current ? 'page' : undefined}
            className={`flex min-h-12 flex-1 items-center justify-center text-lg ${
              current ? 'border-b-4 border-amber-600 font-bold' : 'text-stone-600'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
