'use server';

import { run } from '@/actions/run';
import type { ActionResult } from '@/lib/action-result';
import { createTreatment, deleteTreatment, type Treatment, updateTreatment } from '@/domain/treatments';
import type { TreatmentDraft } from '@/domain/schemas';

export async function createTreatmentAction(hiveId: string, input: TreatmentDraft): Promise<ActionResult<Treatment>> {
  return run('createTreatmentAction', () => createTreatment(hiveId, input));
}

export async function updateTreatmentAction(id: string, input: TreatmentDraft): Promise<ActionResult<Treatment>> {
  return run('updateTreatmentAction', () => updateTreatment(id, input));
}

export async function deleteTreatmentAction(id: string): Promise<ActionResult<null>> {
  return run('deleteTreatmentAction', async () => {
    await deleteTreatment(id);
    return null;
  });
}
