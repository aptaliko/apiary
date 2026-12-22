import { notFound } from 'next/navigation';
import { HarvestForm } from '@/components/records/harvest-form';
import { t } from '@/i18n';
import { getHive } from '@/domain/hives';
import { athensToday } from '@/lib/athens-date';
import { requireOwnerPage } from '@/lib/session';

export const instant = false;

export default async function NewHarvestPage({ params }: { params: Promise<{ hiveId: string }> }) {
  await requireOwnerPage();
  const { hiveId } = await params;
  const hive = await getHive(hiveId);
  if (!hive) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">
        {t('records.newHarvest')}: {hive.name}
      </h1>
      <HarvestForm hiveId={hive.id} today={athensToday()} />
    </>
  );
}
