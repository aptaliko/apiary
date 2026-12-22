import { AddHiveForm } from '@/components/hives/add-hive-form';
import { HiveList } from '@/components/hives/hive-list';
import { listHives } from '@/domain/hives';
import { t } from '@/i18n';
import { requireOwnerPage } from '@/lib/session';

// Reads the owner's hives at request time, so the route blocks on it.
export const instant = false;

// The owner's hives. Opening one shows its inspections and harvests.
export default async function HomePage() {
  await requireOwnerPage();
  const hives = await listHives();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{t('hives.title')}</h1>
      <div className="mb-6">
        <AddHiveForm />
      </div>
      <HiveList hives={hives} />
    </>
  );
}
