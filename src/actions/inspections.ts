'use server';

import { run } from '@/actions/run';
import type { ActionResult } from '@/lib/action-result';
import { createInspection, deleteInspection, type Inspection, updateInspection } from '@/domain/inspections';
import type { InspectionInput } from '@/domain/schemas';

export async function createInspectionAction(
  hiveId: string,
  input: InspectionInput,
): Promise<ActionResult<Inspection>> {
  return run('createInspectionAction', () => createInspection(hiveId, input));
}

export async function updateInspectionAction(id: string, input: InspectionInput): Promise<ActionResult<Inspection>> {
  return run('updateInspectionAction', () => updateInspection(id, input));
}

export async function deleteInspectionAction(id: string): Promise<ActionResult<null>> {
  return run('deleteInspectionAction', async () => {
    await deleteInspection(id);
    return null;
  });
}
