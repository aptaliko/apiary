'use server';

import { run } from '@/actions/run';
import type { ActionResult } from '@/lib/action-result';
import { createHarvest, deleteHarvest, type Harvest, updateHarvest } from '@/domain/harvests';
import type { HarvestInput } from '@/domain/schemas';

export async function createHarvestAction(hiveId: string, input: HarvestInput): Promise<ActionResult<Harvest>> {
  return run('createHarvestAction', () => createHarvest(hiveId, input));
}

export async function updateHarvestAction(id: string, input: HarvestInput): Promise<ActionResult<Harvest>> {
  return run('updateHarvestAction', () => updateHarvest(id, input));
}

export async function deleteHarvestAction(id: string): Promise<ActionResult<null>> {
  return run('deleteHarvestAction', async () => {
    await deleteHarvest(id);
    return null;
  });
}
