import Link from 'next/link';
import { t } from '@/i18n';

export type HiveSection = 'inspections' | 'harvests' | 'treatments' | 'stats';

// The sections of a hive, as tabs. They are links, so the open tab survives a refresh.
export function HiveTabs({ hiveId, active }: { hiveId: string; active: HiveSection }) {
  const tabs = [
    { key: 'inspections', label: t('hive.tabInspections') },
    { key: 'harvests', label: t('hive.tabHarvests') },
    { key: 'treatments', label: t('hive.tabTreatments') },
    { key: 'stats', label: t('hive.tabStats') },
  ] as const;
  return (
    <nav aria-label={t('hive.sections')} className="mb-6 flex border-b border-line">
      {tabs.map((tab) => {
        const current = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={`/hives/${hiveId}?tab=${tab.key}`}
            aria-current={current ? 'page' : undefined}
            className={`flex min-h-12 flex-1 items-center justify-center px-1 text-center text-lg ${
              current ? 'border-b-4 border-honey font-bold' : 'text-muted'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
