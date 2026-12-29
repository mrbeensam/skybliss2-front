import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { equipmentById } from '../data/equipment';
import { routeById } from '../data/routes';
import { slotById } from '../data/vesselSlots';
import type { EquipmentId, QuoteForm, RouteId, SlotStatus, VesselSlot } from '../types';

export function slotStatus(slot: VesselSlot, routeId: RouteId, equipmentId: EquipmentId): SlotStatus {
  const route = routeById(routeId);
  if (route.bookedSlotIds.includes(slot.id)) return 'booked';
  return route.availableSlotIds.includes(slot.id) && slot.equipment.includes(equipmentId) ? 'available' : 'inactive';
}

const keep = (slotId: string | null, r: RouteId, e: EquipmentId) =>
  slotId && slotStatus(slotById(slotId), r, e) === 'available' ? slotId : null;

function useBookingState() {
  const [sel, setSel] = useState({
    routeId: 'nsa-jea' as RouteId, equipmentId: 'dry20' as EquipmentId,
    slotId: null as string | null, panelOpen: false,
  });
  const [form, setForm] = useState<QuoteForm>({ name: '', company: '', whatsapp: '', cargo: '' });
  const [trackOpen, setTrackOpen] = useState(false);

  const actions = useMemo(() => ({
    setRoute: (routeId: RouteId) => setSel((s) => {
      const slotId = keep(s.slotId, routeId, s.equipmentId);
      return { ...s, routeId, slotId, panelOpen: s.panelOpen && !!slotId };
    }),
    setEquipment: (equipmentId: EquipmentId) => setSel((s) => {
      const slotId = keep(s.slotId, s.routeId, equipmentId);
      return { ...s, equipmentId, slotId, panelOpen: s.panelOpen && !!slotId };
    }),
    toggleSlot: (id: string) => setSel((s) => {
      if (slotStatus(slotById(id), s.routeId, s.equipmentId) !== 'available') return s;
      const slotId = s.slotId === id ? null : id;
      return { ...s, slotId, panelOpen: s.panelOpen && !!slotId };
    }),
    setPanel: (panelOpen: boolean) => setSel((s) => ({ ...s, panelOpen: panelOpen && !!s.slotId })),
  }), []);

  return {
    ...sel, ...actions, form, setForm, trackOpen, setTrackOpen,
    route: routeById(sel.routeId),
    equipment: equipmentById(sel.equipmentId),
    slot: sel.slotId ? slotById(sel.slotId) : null,
  };
}

const Ctx = createContext<ReturnType<typeof useBookingState> | null>(null);
export function BookingProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useBookingState()}>{children}</Ctx.Provider>;
}
export const useBooking = () => useContext(Ctx)!;
