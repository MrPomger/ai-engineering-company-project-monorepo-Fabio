/**
 * Domain models grounded in the TrackFlow business context.
 * The briefing does not define a persistence schema or operational thresholds;
 * callers must provide those policies rather than relying on hidden defaults.
 */

export type Country = "US" | "ES";

/** Product and logistics contracts proposed for the requested utility milestone. */
export interface Product {
  id: string;
  sku: string;
  name: string;
  weightKg: number;
  stockQuantity: number;
}

export interface Shipment {
  id: string;
  destinationCountry: Country;
  weightKg: number;
}

export interface Carrier {
  id: string;
  name: string;
  countries: readonly Country[];
  maxWeightKg: number;
  baseFee: number;
  ratePerKg: number;
  estimatedDeliveryDays: number;
  onTimeRate: number;
}

export type InventoryMovementType = "inbound" | "outbound" | "adjustment";

export interface InventoryMovement {
  id: string;
  productId: string;
  warehouseId: string;
  type: InventoryMovementType;
  quantity: number;
  occurredAt: string;
}

export type WarehouseName = "Los Ángeles" | "Zaragoza";

export interface Warehouse {
  id: string;
  name: WarehouseName;
  country: Country;
}

export interface InventoryItem {
  id: string;
  sku: string;
  warehouseId: string;
  quantity: number;
}

export type OrderStatus = "received" | "processing" | "shipped" | "delivered" | "returned";

export interface Order {
  id: string;
  clientName: string;
  createdAt: string;
  destinationCountry: Country;
  status: OrderStatus;
}

export type ShipmentStatus = "pending" | "in_transit" | "delivered" | "exception";

export interface Shipment {
  id: string;
  orderId: string;
  trackingNumber: string;
  carrierName: string;
  destinationCountry: Country;
  weightKg: number;
  status: ShipmentStatus;
  shippedAt?: string;
  estimatedDeliveryAt?: string;
  deliveredAt?: string;
}

export type ReturnStatus = "pending" | "approved" | "rejected";

export interface ReturnRequest {
  id: string;
  orderId: string;
  status: ReturnStatus;
  requestedAt: string;
}

export interface Carrier {
  id: string;
  name: string;
  countries: readonly Country[];
}

export const exampleWarehouses: readonly Warehouse[] = [
  { id: "warehouse-los-angeles", name: "Los Ángeles", country: "US" },
  { id: "warehouse-zaragoza", name: "Zaragoza", country: "ES" },
];

export const exampleInventoryItems: readonly InventoryItem[] = [
  { id: "inventory-001", sku: "SKU-EJEMPLO-001", warehouseId: "warehouse-los-angeles", quantity: 42 },
  { id: "inventory-002", sku: "SKU-EJEMPLO-001", warehouseId: "warehouse-zaragoza", quantity: 18 },
];

export const exampleOrders: readonly Order[] = [
  {
    id: "order-001",
    clientName: "Marca de ejemplo (dato ficticio)",
    createdAt: "2026-01-12T09:00:00.000Z",
    destinationCountry: "ES",
    status: "shipped",
  },
];

export const exampleShipments: readonly Shipment[] = [
  {
    id: "shipment-001",
    orderId: "order-001",
    trackingNumber: "TRACKFLOW-001",
    carrierName: "SEUR",
    destinationCountry: "ES",
    weightKg: 1.25,
    status: "in_transit",
    shippedAt: "2026-01-12T10:00:00.000Z",
    estimatedDeliveryAt: "2026-01-14T18:00:00.000Z",
  },
];

export const exampleReturnRequests: readonly ReturnRequest[] = [
  {
    id: "return-001",
    orderId: "order-001",
    status: "pending",
    requestedAt: "2026-01-13T11:30:00.000Z",
  },
];

export const exampleCarriers: readonly Carrier[] = [
  {
    id: "carrier-ups",
    name: "UPS",
    countries: ["US"],
    maxWeightKg: 30,
    baseFee: 5,
    ratePerKg: 1.2,
    estimatedDeliveryDays: 2,
    onTimeRate: 0.96,
  },
  {
    id: "carrier-mrw",
    name: "MRW",
    countries: ["ES"],
    maxWeightKg: 25,
    baseFee: 4,
    ratePerKg: 0.9,
    estimatedDeliveryDays: 1,
    onTimeRate: 0.94,
  },
  {
    id: "carrier-dhl",
    name: "DHL",
    countries: ["US", "ES"],
    maxWeightKg: 40,
    baseFee: 6,
    ratePerKg: 1,
    estimatedDeliveryDays: 2,
    onTimeRate: 0.98,
  },
];

/** Compare stock to a caller-supplied threshold; the briefing sets no threshold. */
export const isLowStock = (item: InventoryItem, threshold: number): boolean =>
  item.quantity < threshold;

export const isDeliveredShipment = (shipment: Shipment): boolean =>
  shipment.status === "delivered";
