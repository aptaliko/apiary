import Link from 'next/link';
import { deleteHarvestAction } from '@/actions/harvests';
import { DeleteButton } from '@/components/records/delete-button';
import { Icon } from '@/components/ui/icon';
import { t } from '@/i18n';
import { listHarvests } from '@/domain/harvests';
import { formatDay } from '@/lib/format-date';

// The hive's harvests, newest first, each with its kilograms, edit and delete. The add and edit
// controls are icons; their Greek names are screen-reader text and tooltips.
export async function HarvestsTab({ hiveId }: { hiveId: string }) {
  const harvests = await listHarvests(hiveId);
  return (
    <section aria-labelledby="harvests-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="harvests-heading" className="text-xl font-bold">
          {t('hive.tabHarvests')}
        </h2>
        <Link
          href={`/hives/${hiveId}/harvests/new`}
          title={t('records.newHarvest')}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-honey text-on-honey"
        >
          <Icon name="plus" />
          <span className="sr-only">{t('records.newHarvest')}</span>
        </Link>
      </div>
      {harvests.length === 0 ? (
        <p className="text-lg">{t('records.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {harvests.map((harvest) => (
            <li key={harvest.id} data-harvest-row className="rounded-lg border border-line bg-surface p-4">
              <p className="text-lg font-semibold">{formatDay(harvest.harvestedOn)}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {harvest.kilograms} {t('records.kilogramsShort')}
              </p>
              {harvest.note ? <p className="mt-2 whitespace-pre-line text-base">{harvest.note}</p> : null}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link
                  href={`/hives/${hiveId}/harvests/${harvest.id}/edit`}
                  title={t('records.edit')}
                  className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-line bg-surface text-ink"
                >
                  <Icon name="pencil" />
                  <span className="sr-only">{t('records.edit')}</span>
                </Link>
                <DeleteButton recordId={harvest.id} onDelete={deleteHarvestAction} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
