'use server';

import { run } from '@/actions/run';
import type { ActionResult } from '@/lib/action-result';
import { createHive, deleteHive, type Hive, renameHive } from '@/domain/hives';

export async function createHiveAction(name: string): Promise<ActionResult<Hive>> {
  return run('createHiveAction', () => createHive(name));
}

export async function renameHiveAction(id: string, name: string): Promise<ActionResult<Hive>> {
  return run('renameHiveAction', () => renameHive(id, name));
}

export async function deleteHiveAction(id: string): Promise<ActionResult<null>> {
  return run('deleteHiveAction', async () => {
    await deleteHive(id);
    return null;
  });
}
