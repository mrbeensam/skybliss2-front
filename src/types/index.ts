export type RouteId = 'nsa-jea' | 'mun-dmm' | 'maa-pkg' | 'ccu-sin';
export type EquipmentId = 'dry20' | 'hc40' | 'reefer40' | 'opentop' | 'flatrack';
export type SlotStatus = 'available' | 'booked' | 'inactive';
export type ReferenceType = 'container' | 'bl' | 'booking';

export interface Route {
  id: RouteId;
  origin: string;
  destination: string;
  transitTime: string;
  frequency: string;
  nextCutoff: string;
  availableSlotIds: string[];
  bookedSlotIds: string[];
  equipment: EquipmentId[];
  isDemo: boolean;
}

export interface Equipment {
  id: EquipmentId;
  name: string;
  description: string;
  detail: string;
  animation: 'doors' | 'extend' | 'cooling' | 'uncover' | 'collapse';
  footprint: 'one-slot';
}

export interface VesselSlot {
  id: string;
  bay: number;
  row: number;
  equipment: EquipmentId[];
}

export interface QuoteForm {
  name: string;
  company: string;
  whatsapp: string;
  cargo: string;
}

export interface QuoteRequest extends QuoteForm {
  route: Route;
  equipment: Equipment;
  slot: VesselSlot;
}
