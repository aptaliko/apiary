import Link from 'next/link';
import { deleteInspectionAction } from '@/actions/inspections';
import { DeleteButton } from '@/components/records/delete-button';
import { t } from '@/i18n';
import { listInspections } from '@/domain/inspections';
import { formatDay } from '@/lib/format-date';

// The hive's inspections, newest first, each with its five numbers, edit and delete.
export async function InspectionsTab({ hiveId }: { hiveId: string }) {
  const inspections = await listInspections(hiveId);
  return (
    <section aria-labelledby="inspections-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="inspections-heading" className="text-xl font-bold">
          {t('hive.tabInspections')}
        </h2>
        <Link
          href={`/hives/${hiveId}/inspections/new`}
          className="inline-flex min-h-12 items-center rounded-lg bg-amber-700 px-5 text-lg font-semibold text-white"
        >
          {t('records.newInspection')}
        </Link>
      </div>
      {inspections.length === 0 ? (
        <p className="text-lg">{t('records.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {inspections.map((inspection) => (
            <li key={inspection.id} data-inspection-row className="rounded-lg border border-stone-300 bg-white p-4">
              <p className="text-lg font-semibold">{formatDay(inspection.inspectedOn)}</p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-base">
                <dt>{t('inspection.populationFrames')}</dt>
                <dd className="font-semibold tabular-nums">{inspection.populationFrames}</dd>
                <dt>{t('inspection.broodFrames')}</dt>
                <dd className="font-semibold tabular-nums">{inspection.broodFrames}</dd>
                <dt>{t('inspection.foodSupply')}</dt>
                <dd className="font-semibold tabular-nums">{inspection.foodSupply}</dd>
                <dt>{t('inspection.emptyFrames')}</dt>
                <dd className="font-semibold tabular-nums">{inspection.emptyFrames}</dd>
                <dt>{t('inspection.queenAge')}</dt>
                <dd className="font-semibold tabular-nums">{inspection.queenAge}</dd>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={`/hives/${hiveId}/inspections/${inspection.id}/edit`}
                  className="inline-flex min-h-12 items-center rounded-lg border border-stone-400 bg-white px-4 text-lg font-semibold text-stone-900"
                >
                  {t('records.edit')}
                </Link>
                <DeleteButton recordId={inspection.id} onDelete={deleteInspectionAction} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
