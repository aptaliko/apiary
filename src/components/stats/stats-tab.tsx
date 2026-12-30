import { MetricChart, type Point } from '@/components/stats/metric-chart';
import { listHarvests } from '@/domain/harvests';
import { listInspections } from '@/domain/inspections';
import { type MessageKey, t } from '@/i18n';
import { sortByDay } from '@/lib/chart-scale';
import { formatDay } from '@/lib/format-date';
import { INSPECTION_MAX } from '@/domain/schemas';

// The hive's numbers over time, for checking at home: one chart per measure, oldest on the left, and
// the same values in a table underneath. Each inspection number's chart runs up to that number's own largest value.
const INSPECTION_METRICS = [
  { key: 'populationFrames', label: 'inspection.populationFrames' },
  { key: 'broodFrames', label: 'inspection.broodFrames' },
  { key: 'foodSupply', label: 'inspection.foodSupply' },
  { key: 'emptyFrames', label: 'inspection.emptyFrames' },
  { key: 'queenAge', label: 'inspection.queenAge' },
] as const satisfies readonly { key: string; label: MessageKey }[];

type InspectionKey = (typeof INSPECTION_METRICS)[number]['key'];

export async function StatsTab({ hiveId }: { hiveId: string }) {
  const [inspections, harvests] = await Promise.all([listInspections(hiveId), listHarvests(hiveId)]);
  const byDay = sortByDay(inspections.map((inspection) => ({ ...inspection, day: inspection.inspectedOn })));
  const harvestsByDay = sortByDay(harvests.map((harvest) => ({ ...harvest, day: harvest.harvestedOn })));

  function points(key: InspectionKey): Point[] {
    return byDay.map((row) => ({ day: row.day, value: row[key] }));
  }

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="stats-inspections" className="flex flex-col gap-4">
        <h2 id="stats-inspections" className="text-xl font-bold">
          {t('hive.tabInspections')}
        </h2>
        {byDay.length === 0 ? (
          <p className="text-lg">{t('records.empty')}</p>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {INSPECTION_METRICS.map((metric) => (
                <MetricChart
                  key={metric.key}
                  title={t(metric.label)}
                  points={points(metric.key)}
                  kind="line"
                  fixedTop={INSPECTION_MAX[metric.key]}
                />
              ))}
            </div>
            <details className="rounded-lg border border-line bg-surface p-4">
              <summary className="cursor-pointer text-lg font-semibold">{t('stats.table')}</summary>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-max border-collapse text-base">
                  <thead>
                    <tr className="border-b border-line text-left">
                      <th scope="col" className="py-2 pr-4 font-semibold">
                        {t('records.date')}
                      </th>
                      {INSPECTION_METRICS.map((metric) => (
                        <th key={metric.key} scope="col" className="py-2 pr-4 font-semibold">
                          {t(metric.label)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...byDay].reverse().map((row) => (
                      <tr key={row.id} className="border-b border-line">
                        <th scope="row" className="py-2 pr-4 text-left font-normal">
                          {formatDay(row.inspectedOn)}
                        </th>
                        {INSPECTION_METRICS.map((metric) => (
                          <td key={metric.key} className="py-2 pr-4 tabular-nums">
                            {row[metric.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      <section aria-labelledby="stats-harvests" className="flex flex-col gap-4">
        <h2 id="stats-harvests" className="text-xl font-bold">
          {t('hive.tabHarvests')}
        </h2>
        {harvestsByDay.length === 0 ? (
          <p className="text-lg">{t('records.empty')}</p>
        ) : (
          <>
            {/* One column wide on desktop, like an inspection chart, so the drawn text is the same size. */}
            <div className="md:max-w-[calc(50%-0.5rem)]">
              <MetricChart
                title={t('records.kilograms')}
                points={harvestsByDay.map((row) => ({ day: row.day, value: row.kilograms }))}
                kind="bar"
              />
            </div>
            <details className="rounded-lg border border-line bg-surface p-4">
              <summary className="cursor-pointer text-lg font-semibold">{t('stats.table')}</summary>
              <table className="mt-4 w-full border-collapse text-base">
                <thead>
                  <tr className="border-b border-line text-left">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      {t('records.date')}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      {t('records.kilograms')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...harvestsByDay].reverse().map((row) => (
                    <tr key={row.id} className="border-b border-line">
                      <th scope="row" className="py-2 pr-4 text-left font-normal">
                        {formatDay(row.harvestedOn)}
                      </th>
                      <td className="py-2 pr-4 tabular-nums">
                        {row.kilograms} {t('records.kilogramsShort')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </section>
    </div>
  );
}
