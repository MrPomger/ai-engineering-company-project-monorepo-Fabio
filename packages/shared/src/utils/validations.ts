import type { InventoryItem, Order, ReturnRequest, Shipment } from "../types/models.js";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

const requiredText = (value: string, fieldName: string, errors: string[]): void => {
  if (value.trim().length === 0) errors.push(`${fieldName} es obligatorio.`);
};

const validDate = (value: string, fieldName: string, errors: string[]): number | undefined => {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    errors.push(`${fieldName} debe ser una fecha válida.`);
    return undefined;
  }
  return timestamp;
};

const result = (errors: string[]): ValidationResult => ({ isValid: errors.length === 0, errors });

export const validateInventoryItem = (item: InventoryItem): ValidationResult => {
  const errors: string[] = [];
  requiredText(item.id, "id", errors);
  requiredText(item.sku, "sku", errors);
  requiredText(item.warehouseId, "warehouseId", errors);
  if (!Number.isFinite(item.quantity) || item.quantity < 0) {
    errors.push("quantity debe ser un número finito mayor o igual a 0.");
  }
  return result(errors);
};

export const validateOrder = (order: Order): ValidationResult => {
  const errors: string[] = [];
  requiredText(order.id, "id", errors);
  requiredText(order.clientName, "clientName", errors);
  validDate(order.createdAt, "createdAt", errors);
  if (order.destinationCountry !== "US" && order.destinationCountry !== "ES") {
    errors.push("destinationCountry debe ser US o ES.");
  }
  if (!["received", "processing", "shipped", "delivered", "returned"].includes(order.status)) {
    errors.push("status no es un estado de pedido válido.");
  }
  return result(errors);
};

export const validateShipment = (shipment: Shipment): ValidationResult => {
  const errors: string[] = [];
  requiredText(shipment.id, "id", errors);
  requiredText(shipment.orderId, "orderId", errors);
  requiredText(shipment.trackingNumber, "trackingNumber", errors);
  requiredText(shipment.carrierName, "carrierName", errors);
  if (shipment.originCity !== "Los Ángeles" && shipment.originCity !== "Zaragoza") {
    errors.push("originCity debe ser Los Ángeles o Zaragoza.");
  }
  if (shipment.destinationCountry !== "US" && shipment.destinationCountry !== "ES") {
    errors.push("destinationCountry debe ser US o ES.");
  }
  if (!(["standard", "express", "international"] as const).includes(shipment.serviceLevel)) {
    errors.push("serviceLevel no es un nivel de servicio válido.");
  }
  if (!Number.isFinite(shipment.weightKg) || shipment.weightKg < 0) {
    errors.push("weightKg debe ser un número finito mayor o igual a 0.");
  }

  if (!["pending", "in_transit", "delivered", "exception"].includes(shipment.status)) {
    errors.push("status no es un estado de envío válido.");
  }

  const shippedAt = shipment.shippedAt
    ? validDate(shipment.shippedAt, "shippedAt", errors)
    : undefined;
  const estimatedDeliveryAt = shipment.estimatedDeliveryAt
    ? validDate(shipment.estimatedDeliveryAt, "estimatedDeliveryAt", errors)
    : undefined;
  const deliveredAt = shipment.deliveredAt
    ? validDate(shipment.deliveredAt, "deliveredAt", errors)
    : undefined;

  if (shippedAt !== undefined && estimatedDeliveryAt !== undefined && estimatedDeliveryAt < shippedAt) {
    errors.push("estimatedDeliveryAt no puede ser anterior a shippedAt.");
  }
  if (shippedAt !== undefined && deliveredAt !== undefined && deliveredAt < shippedAt) {
    errors.push("deliveredAt no puede ser anterior a shippedAt.");
  }
  if (shipment.status === "delivered" && deliveredAt === undefined) {
    errors.push("deliveredAt es obligatorio cuando el envío está entregado.");
  }
  return result(errors);
};

export const validateReturnRequest = (request: ReturnRequest): ValidationResult => {
  const errors: string[] = [];
  requiredText(request.id, "id", errors);
  requiredText(request.orderId, "orderId", errors);
  validDate(request.requestedAt, "requestedAt", errors);
  if (!["pending", "approved", "rejected"].includes(request.status)) {
    errors.push("status no es un estado de devolución válido.");
  }
  return result(errors);
};
