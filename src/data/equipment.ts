import type { Equipment, EquipmentId } from '../types';

export const equipment: Equipment[] = [
  { id: 'dry20', name: '20’ Dry', animation: 'doors', footprint: 'one-slot',
    description: 'Standard enclosed container for general dry cargo.',
    detail: 'Nominal size 20’ × 8’ × 8’6”' },
  { id: 'hc40', name: '40’ High Cube', animation: 'extend', footprint: 'one-slot',
    description: 'Longer, taller box for voluminous cargo: one foot higher than a standard 8’6” container.',
    detail: 'Nominal size 40’ × 8’ × 9’6”' },
  { id: 'reefer40', name: '40’ Reefer', animation: 'cooling', footprint: 'one-slot',
    description: 'Insulated container with its own refrigeration unit for food, perishables and pharmaceuticals.',
    detail: '−18°C shown as an example, not a guaranteed cargo setting' },
  { id: 'opentop', name: 'Open Top', animation: 'uncover', footprint: 'one-slot',
    description: 'Removable tarpaulin roof so tall cargo can be loaded from above.',
    detail: 'Offered in 20’ and 40’ (20OT / 40OT)' },
  { id: 'flatrack', name: 'Flat Rack', animation: 'collapse', footprint: 'one-slot',
    description: 'Open-sided platform with end frames for oversized and heavy cargo.',
    detail: 'Offered in 20’ and 40’ (20FR / 40FR)' },
];

export const equipmentById = (id: EquipmentId) => equipment.find((e) => e.id === id)!;
