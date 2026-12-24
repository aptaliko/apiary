import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HiveTabs } from '@/components/hives/hive-tabs';
import { HarvestsTab } from '@/components/records/harvests-tab';
import { InspectionsTab } from '@/components/records/inspections-tab';
import { t } from '@/i18n';
import { getHive } from '@/domain/hives';
import { requireOwnerPage } from '@/lib/session';

// Reads the hive at request time, so the route blocks on it (instant = false) as the other dynamic pages do.
export const instant = false;

// A hive's page: its name, and its inspections and harvests in two tabs. The first tab is Inspections.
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

  const active = tab === 'harvests' ? 'harvests' : 'inspections';
  return (
    <>
      <Link
        href="/"
        className="mb-3 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-stone-700 hover:text-stone-900 hover:underline"
      >
        <span aria-hidden="true">←</span>
        {t('hive.back')}
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{hive.name}</h1>
        <Link
          href={`/hives/${hive.id}/edit`}
          className="inline-flex min-h-12 items-center rounded-lg border border-stone-400 bg-white px-5 text-lg font-semibold text-stone-900 hover:bg-stone-100"
        >
          {t('hive.edit')}
        </Link>
      </div>
      <HiveTabs hiveId={hive.id} active={active} />
      {active === 'inspections' ? <InspectionsTab hiveId={hive.id} /> : <HarvestsTab hiveId={hive.id} />}
    </>
  );
}
