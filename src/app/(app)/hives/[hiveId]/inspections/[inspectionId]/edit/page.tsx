import { notFound } from 'next/navigation';
import { InspectionForm } from '@/components/records/inspection-form';
import { t } from '@/i18n';
import { getInspection } from '@/domain/inspections';
import { athensToday } from '@/lib/athens-date';
import { requireOwnerPage } from '@/lib/session';

export const instant = false;

export default async function EditInspectionPage({
  params,
}: {
  params: Promise<{ hiveId: string; inspectionId: string }>;
}) {
  await requireOwnerPage();
  const { hiveId, inspectionId } = await params;
  const inspection = await getInspection(inspectionId);
  if (!inspection || inspection.hiveId !== hiveId) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{t('records.editInspection')}</h1>
      <InspectionForm
        hiveId={hiveId}
        today={athensToday()}
        inspectionId={inspection.id}
        initial={{
          inspectedOn: inspection.inspectedOn,
          populationFrames: inspection.populationFrames,
          broodFrames: inspection.broodFrames,
          foodSupply: inspection.foodSupply,
          emptyFrames: inspection.emptyFrames,
          queenAge: inspection.queenAge,
          note: inspection.note,
        }}
      />
    </>
  );
}
