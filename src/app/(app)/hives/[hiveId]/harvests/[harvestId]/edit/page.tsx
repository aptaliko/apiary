import { notFound } from 'next/navigation';
import { HarvestForm } from '@/components/records/harvest-form';
import { t } from '@/i18n';
import { getHarvest } from '@/domain/harvests';
import { athensToday } from '@/lib/athens-date';
import { requireOwnerPage } from '@/lib/session';

export const instant = false;

export default async function EditHarvestPage({ params }: { params: Promise<{ hiveId: string; harvestId: string }> }) {
  await requireOwnerPage();
  const { hiveId, harvestId } = await params;
  const harvest = await getHarvest(harvestId);
  if (!harvest || harvest.hiveId !== hiveId) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{t('records.editHarvest')}</h1>
      <HarvestForm
        hiveId={hiveId}
        today={athensToday()}
        harvestId={harvest.id}
        initial={{ harvestedOn: harvest.harvestedOn, kilograms: harvest.kilograms, note: harvest.note }}
      />
    </>
  );
}
