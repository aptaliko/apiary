import { notFound } from 'next/navigation';
import { deleteHiveAction } from '@/actions/hives';
import { EditHiveForm } from '@/components/hives/edit-hive-form';
import { DeleteButton } from '@/components/records/delete-button';
import { t } from '@/i18n';
import { getHive } from '@/domain/hives';
import { requireOwnerPage } from '@/lib/session';

export const instant = false;

// Renames the hive, or deletes it. Deleting also deletes its inspections and harvests (the database cascades).
export default async function EditHivePage({ params }: { params: Promise<{ hiveId: string }> }) {
  await requireOwnerPage();
  const { hiveId } = await params;
  const hive = await getHive(hiveId);
  if (!hive) notFound();
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">{t('hive.edit')}</h1>
      <EditHiveForm hiveId={hive.id} initialName={hive.name} />
      <section aria-label={t('hive.delete')} className="border-t border-stone-300 pt-6">
        <DeleteButton
          recordId={hive.id}
          onDelete={deleteHiveAction}
          label="hive.delete"
          warning="hive.deleteWarning"
          redirectTo="/"
        />
      </section>
    </div>
  );
}
