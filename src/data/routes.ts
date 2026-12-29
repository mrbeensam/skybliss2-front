import type { EquipmentId, Route, RouteId } from '../types';

// ILLUSTRATIVE DEMO DATA. Transit times, frequencies, cut-offs and slots are not real.
const ALL: EquipmentId[] = ['dry20', 'hc40', 'reefer40', 'opentop', 'flatrack'];
const ids = (s: string) => s.split(' ').map((k) => `B${k.slice(0, 2)}-R${k.slice(2)}`);

export const routes: Route[] = [
  {
    id: 'nsa-jea', origin: 'Nhava Sheva', destination: 'Jebel Ali',
    transitTime: '6 Days', frequency: 'Weekly Sailing', nextCutoff: 'Thu 18:00',
    availableSlotIds: ids('1204 0802 1606 0806 1602 2004 0404 2408 1208'),
    bookedSlotIds: ids('0804 1202 1604 2002 2006 0402 2404 1206'),
    equipment: ALL, isDemo: true,
  },
  {
    id: 'mun-dmm', origin: 'Mundra', destination: 'Dammam',
    transitTime: '7 Days', frequency: 'Weekly Sailing', nextCutoff: 'Tue 16:00',
    availableSlotIds: ids('0804 1206 1604 2002 2006 0408 2402 1602'),
    bookedSlotIds: ids('0802 1204 1606 2004 1202 0806 0406 2406'),
    equipment: ALL, isDemo: true,
  },
  {
    id: 'maa-pkg', origin: 'Chennai', destination: 'Port Klang',
    transitTime: '5 Days', frequency: 'Weekly Sailing', nextCutoff: 'Mon 17:00',
    availableSlotIds: ids('0806 1202 1604 1606 2004 0802 0406 2404'),
    bookedSlotIds: ids('1204 0804 1206 1602 2002 2006 0404 2408'),
    equipment: ALL, isDemo: true,
  },
  {
    id: 'ccu-sin', origin: 'Kolkata', destination: 'Singapore',
    transitTime: '9 Days', frequency: 'Fortnightly Sailing', nextCutoff: 'Wed 12:00',
    availableSlotIds: ids('0802 1204 1206 1602 2006 0804 0402 2406'),
    bookedSlotIds: ids('0806 1202 1604 1606 2004 2002 0408 2402'),
    equipment: ALL, isDemo: true,
  },
];

export const routeById = (id: RouteId) => routes.find((r) => r.id === id)!;
