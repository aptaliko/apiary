import Link from 'next/link';
import { deleteHarvestAction } from '@/actions/harvests';
import { DeleteButton } from '@/components/records/delete-button';
import { t } from '@/i18n';
import { listHarvests } from '@/domain/harvests';
import { formatDay } from '@/lib/format-date';

// The hive's harvests, newest first, each with its kilograms, edit and delete.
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
          className="inline-flex min-h-12 items-center rounded-lg bg-amber-600 px-5 text-lg font-semibold text-white"
        >
          {t('records.newHarvest')}
        </Link>
      </div>
      {harvests.length === 0 ? (
        <p className="text-lg">{t('records.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {harvests.map((harvest) => (
            <li key={harvest.id} data-harvest-row className="rounded-lg border border-stone-300 bg-white p-4">
              <p className="text-lg font-semibold">{formatDay(harvest.harvestedOn)}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {harvest.kilograms} {t('records.kilogramsShort')}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={`/hives/${hiveId}/harvests/${harvest.id}/edit`}
                  className="inline-flex min-h-12 items-center rounded-lg border border-stone-400 bg-white px-4 text-lg font-semibold text-stone-900"
                >
                  {t('records.edit')}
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
