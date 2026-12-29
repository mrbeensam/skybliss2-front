/**
 * Data-access boundary. The UI should read shipping data through this interface so a
 * backend can replace the local demo implementation without touching components.
 * Nothing here performs a network request.
 */
import { routes } from '../data/routes';
import { slots } from '../data/vesselSlots';
import type { QuoteRequest, ReferenceType, Route, RouteId, VesselSlot } from '../types';

export interface ShippingService {
  readonly isDemo: boolean;
  listRoutes(): Route[];
  listSlots(routeId: RouteId): VesselSlot[];
}

/** Future capabilities. Deliberately not implemented in the frontend-only phase. */
export interface QuotationService { submit(request: QuoteRequest): Promise<{ reference: string }> }
export interface TrackingService { lookup(type: ReferenceType, value: string): Promise<{ status: string }> }
export interface BookingService { request(request: QuoteRequest): Promise<{ reference: string }> }

export const shippingService: ShippingService = {
  isDemo: true,
  listRoutes: () => routes,
  listSlots: () => slots,
};
