import type { EquipmentId, VesselSlot } from '../types';

export const BAYS = [4, 8, 12, 16, 20, 24];
export const ROWS = [2, 4, 6, 8];
/** The simplified 12-slot vessel used on small screens (a subset of the same slots). */
export const MOBILE_BAYS = [8, 12, 16, 20];
export const MOBILE_ROWS = [2, 4, 6];

export const pad = (n: number) => String(n).padStart(2, '0');
export const slotLabel = (s: VesselSlot) => `Bay ${pad(s.bay)} / Row ${pad(s.row)}`;

// Conceptual compatibility rules for the demo, not an operational stowage plan.
function compatible(bay: number, row: number): EquipmentId[] {
  const list: EquipmentId[] = ['dry20', 'hc40', 'opentop'];
  if ([8, 16, 24].includes(bay) || row === 2) list.push('reefer40');
  if (row === 4 || row === 6) list.push('flatrack');
  return list;
}

export const slots: VesselSlot[] = BAYS.flatMap((bay) =>
  ROWS.map((row) => ({ id: `B${pad(bay)}-R${pad(row)}`, bay, row, equipment: compatible(bay, row) })),
);
export const slotById = (id: string) => slots.find((s) => s.id === id)!;
