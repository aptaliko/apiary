import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HiveTabs, type HiveSection } from '@/components/hives/hive-tabs';
import { HarvestsTab } from '@/components/records/harvests-tab';
import { InspectionsTab } from '@/components/records/inspections-tab';
import { TreatmentsTab } from '@/components/records/treatments-tab';
import { StatsTab } from '@/components/stats/stats-tab';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';
import { getHive } from '@/domain/hives';
import { requireOwnerPage } from '@/lib/session';

// Reads the hive at request time, so the route blocks on it (instant = false) as the other dynamic pages do.
export const instant = false;

// A hive's page: its name, then its inspections, harvests and statistics in three tabs. The first tab is
// Inspections. The back and edit controls are icons; their Greek names are screen-reader text and tooltips.
export default async function HivePage({
  params,
  searchParams,
}: {
  params: Promise<{ hiveId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireOwnerPage();
  const { hiveId } = await params;
  const { tab } = await searchParams;
  const hive = await getHive(hiveId);
  if (!hive) notFound();

  const active: HiveSection = tab === 'harvests' || tab === 'treatments' || tab === 'stats' ? tab : 'inspections';
  return (
    <>
      <Link
        href="/"
        title={t('hive.back')}
        className="mb-3 inline-flex min-h-12 min-w-12 items-center rounded-lg text-muted hover:text-ink"
      >
        <Icon name="arrowLeft" />
        <span className="sr-only">{t('hive.back')}</span>
      </Link>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{hive.name}</h1>
        <Link
          href={`/hives/${hive.id}/edit`}
          title={t('hive.edit')}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-raised"
        >
          <Icon name="pencil" />
          <span className="sr-only">{t('hive.edit')}</span>
        </Link>
      </div>
      <HiveTabs hiveId={hive.id} active={active} />
      {active === 'inspections' ? <InspectionsTab hiveId={hive.id} /> : null}
      {active === 'harvests' ? <HarvestsTab hiveId={hive.id} /> : null}
      {active === 'treatments' ? <TreatmentsTab hiveId={hive.id} /> : null}
      {active === 'stats' ? <StatsTab hiveId={hive.id} /> : null}
    </>
  );
}
