import { notFound } from 'next/navigation';
import { TreatmentForm } from '@/components/records/treatment-form';
import { t } from '@/i18n';
import { getTreatment } from '@/domain/treatments';
import { athensToday } from '@/lib/athens-date';
import { requireOwnerPage } from '@/lib/session';

export const instant = false;

export default async function EditTreatmentPage({
  params,
}: {
  params: Promise<{ hiveId: string; treatmentId: string }>;
}) {
  await requireOwnerPage();
  const { hiveId, treatmentId } = await params;
  const treatment = await getTreatment(treatmentId);
  if (!treatment || treatment.hiveId !== hiveId) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{t('records.editTreatment')}</h1>
      <TreatmentForm
        hiveId={hiveId}
        today={athensToday()}
        treatmentId={treatment.id}
        initial={{ treatedOn: treatment.treatedOn, treatmentType: treatment.treatmentType, note: treatment.note }}
      />
    </>
  );
}
