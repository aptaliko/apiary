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
      <Link href="/" className="mb-4 inline-flex min-h-12 items-center text-lg font-semibold underline">
        {t('hive.back')}
      </Link>
      <h1 className="mb-4 text-2xl font-bold">{hive.name}</h1>
      <Link
        href={`/hives/${hive.id}/edit`}
        className="mb-4 inline-flex min-h-12 items-center text-lg font-semibold underline"
      >
        {t('hive.edit')}
      </Link>
      <HiveTabs hiveId={hive.id} active={active} />
      {active === 'inspections' ? <InspectionsTab hiveId={hive.id} /> : <HarvestsTab hiveId={hive.id} />}
    </>
  );
}
