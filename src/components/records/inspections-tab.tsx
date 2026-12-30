import Link from 'next/link';
import { deleteInspectionAction } from '@/actions/inspections';
import { DeleteButton } from '@/components/records/delete-button';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';
import { listInspections } from '@/domain/inspections';
import { formatDay } from '@/lib/format-date';

// The hive's inspections, newest first, each with its five numbers, edit and delete. The add and edit
// controls are icons; their Greek names are screen-reader text and tooltips.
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
          title={t('records.newInspection')}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-honey text-on-honey"
        >
          <Icon name="plus" />
          <span className="sr-only">{t('records.newInspection')}</span>
        </Link>
      </div>
      {inspections.length === 0 ? (
        <p className="text-lg">{t('records.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {inspections.map((inspection) => (
            <li key={inspection.id} data-inspection-row className="rounded-lg border border-line bg-surface p-4">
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
              {inspection.note ? <p className="mt-3 whitespace-pre-line text-base">{inspection.note}</p> : null}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link
                  href={`/hives/${hiveId}/inspections/${inspection.id}/edit`}
                  title={t('records.edit')}
                  className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-line bg-surface text-ink"
                >
                  <Icon name="pencil" />
                  <span className="sr-only">{t('records.edit')}</span>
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
