import Link from 'next/link';
import { deleteTreatmentAction } from '@/actions/treatments';
import { DeleteButton } from '@/components/records/delete-button';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';
import { listTreatments } from '@/domain/treatments';
import { formatDay } from '@/lib/format-date';

// The hive's varroa treatments, newest first, each with its type and note, edit and delete. The add and
// edit controls are icons; their Greek names are screen-reader text and tooltips.
export async function TreatmentsTab({ hiveId }: { hiveId: string }) {
  const treatments = await listTreatments(hiveId);
  return (
    <section aria-labelledby="treatments-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="treatments-heading" className="text-xl font-bold">
          {t('records.treatmentsTitle')}
        </h2>
        <Link
          href={`/hives/${hiveId}/treatments/new`}
          title={t('records.newTreatment')}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-honey text-on-honey"
        >
          <Icon name="plus" />
          <span className="sr-only">{t('records.newTreatment')}</span>
        </Link>
      </div>
      {treatments.length === 0 ? (
        <p className="text-lg">{t('records.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {treatments.map((treatment) => (
            <li key={treatment.id} data-treatment-row className="rounded-lg border border-line bg-surface p-4">
              <p className="text-lg font-semibold">{formatDay(treatment.treatedOn)}</p>
              <p className="mt-1 text-lg">{treatment.treatmentType}</p>
              {treatment.note ? <p className="mt-2 whitespace-pre-line text-base">{treatment.note}</p> : null}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link
                  href={`/hives/${hiveId}/treatments/${treatment.id}/edit`}
                  title={t('records.edit')}
                  className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-line bg-surface text-ink"
                >
                  <Icon name="pencil" />
                  <span className="sr-only">{t('records.edit')}</span>
                </Link>
                <DeleteButton recordId={treatment.id} onDelete={deleteTreatmentAction} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
