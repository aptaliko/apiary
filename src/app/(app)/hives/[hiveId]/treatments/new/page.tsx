import { notFound } from 'next/navigation';
import { TreatmentForm } from '@/components/records/treatment-form';
import { t } from '@/i18n';
import { getHive } from '@/domain/hives';
import { athensToday } from '@/lib/athens-date';
import { requireOwnerPage } from '@/lib/session';

export const instant = false;

export default async function NewTreatmentPage({ params }: { params: Promise<{ hiveId: string }> }) {
  await requireOwnerPage();
  const { hiveId } = await params;
  const hive = await getHive(hiveId);
  if (!hive) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">
        {t('records.newTreatment')}: {hive.name}
      </h1>
      <TreatmentForm hiveId={hive.id} today={athensToday()} />
    </>
  );
}
