import type { Carrier, Product, Shipment } from "../types/models.js";

/**
 * Product fields and carrier-selection policies here are proposed for this
 * milestone: the checked-in TrackFlow briefing does not specify a data schema,
 * low-stock threshold, or scoring weights.
 */

const assertFiniteNonNegative = (value: number, name: string): void => {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} debe ser un número finito mayor o igual a 0.`);
  }
};

/** Returns products whose stock is strictly below the caller-provided threshold. */
export const filterLowStockProducts = (
  products: readonly Product[],
  threshold: number,
): Product[] => {
  assertFiniteNonNegative(threshold, "threshold");
  return products.filter((product) => {
    assertFiniteNonNegative(product.stockQuantity, "product.stockQuantity");
    return product.stockQuantity < threshold;
  });
};

/**
 * Finds a product by weight in products already sorted by ascending weight.
 * Returns its index, or -1 when not found. Duplicate weights may return any
 * matching index.
 */
export const binarySearchProductByWeight = (
  sortedProducts: readonly Product[],
  targetWeight: number,
): number => {
  assertFiniteNonNegative(targetWeight, "targetWeight");
  let low = 0;
  let high = sortedProducts.length - 1;

  while (low <= high) {
    const middle = low + Math.floor((high - low) / 2);
    const weight = sortedProducts[middle].weightKg;
    assertFiniteNonNegative(weight, "weight");
    if (weight === targetWeight) return middle;
    if (weight < targetWeight) low = middle + 1;
    else high = middle - 1;
  }

  return -1;
};

export interface CarrierScoreWeights {
  cost: number;
  deliverySpeed: number;
  onTimeRate: number;
}

export interface CarrierScoreLimits {
  /** Cost at or above this amount receives the minimum cost score. */
  maximumCost: number;
  /** Delivery time at or above this duration receives the minimum speed score. */
  maximumDeliveryDays: number;
}

const clampUnitInterval = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Scores a carrier using caller-supplied shipment metrics, weights, and
 * normalization limits. Each component is normalized to [0, 1], then combined
 * as a weighted average. Ineligible carriers return undefined.
 */
export const scoreCarrierForShipment = (
  shipment: Shipment,
  carrier: Carrier,
  weights: CarrierScoreWeights,
  limits: CarrierScoreLimits,
): number | undefined => {
  assertFiniteNonNegative(weights.cost, "weights.cost");
  assertFiniteNonNegative(weights.deliverySpeed, "weights.deliverySpeed");
  assertFiniteNonNegative(weights.onTimeRate, "weights.onTimeRate");
  assertFiniteNonNegative(limits.maximumCost, "limits.maximumCost");
  assertFiniteNonNegative(limits.maximumDeliveryDays, "limits.maximumDeliveryDays");
  if (limits.maximumCost === 0 || limits.maximumDeliveryDays === 0) {
    throw new RangeError("maximumCost y maximumDeliveryDays deben ser mayores que 0.");
  }

  const totalWeight = weights.cost + weights.deliverySpeed + weights.onTimeRate;
  if (!Number.isFinite(totalWeight) || totalWeight === 0) {
    throw new RangeError("La suma de los pesos de scoring debe ser mayor que 0.");
  }

  assertFiniteNonNegative(shipment.weightKg, "shipment.weightKg");
  assertFiniteNonNegative(carrier.maxWeightKg, "carrier.maxWeightKg");
  if (!carrier.countries.includes(shipment.destinationCountry) || shipment.weightKg > carrier.maxWeightKg) {
    return undefined;
  }
  assertFiniteNonNegative(carrier.baseFee, "carrier.baseFee");
  assertFiniteNonNegative(carrier.ratePerKg, "carrier.ratePerKg");
  assertFiniteNonNegative(carrier.estimatedDeliveryDays, "carrier.estimatedDeliveryDays");
  if (!Number.isFinite(carrier.onTimeRate) || carrier.onTimeRate < 0 || carrier.onTimeRate > 1) {
    throw new RangeError("onTimeRate debe estar entre 0 y 1.");
  }

  const shippingCost = calculateShippingCost(shipment.weightKg, carrier.ratePerKg, carrier.baseFee);
  const costScore = 1 - clampUnitInterval(shippingCost / limits.maximumCost);
  const speedScore = 1 - clampUnitInterval(carrier.estimatedDeliveryDays / limits.maximumDeliveryDays);
  return (
    weights.cost * costScore +
    weights.deliverySpeed * speedScore +
    weights.onTimeRate * carrier.onTimeRate
  ) / totalWeight;
};

/** Calculates base fee plus weight multiplied by the caller-provided rate. */
export const calculateShippingCost = (
  weightKg: number,
  ratePerKg: number,
  baseFee = 0,
): number => {
  assertFiniteNonNegative(weightKg, "weightKg");
  assertFiniteNonNegative(ratePerKg, "ratePerKg");
  assertFiniteNonNegative(baseFee, "baseFee");
  return baseFee + weightKg * ratePerKg;
};
