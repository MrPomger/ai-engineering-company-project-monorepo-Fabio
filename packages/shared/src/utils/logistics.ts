import type { Carrier, CarrierCoverageArea, Product, Shipment } from "../types/models.js";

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
  /** Optional weight for matches to the supplied TrackFlow operational preferences. Defaults to 1. */
  policyPreference?: number;
}

export interface CarrierScoreLimits {
  /** Cost at or above this amount receives the minimum cost score. */
  maximumCost: number;
  /** Delivery time at or above this duration receives the minimum speed score. */
  maximumDeliveryDays: number;
}

const clampUnitInterval = (value: number): number => Math.min(1, Math.max(0, value));

const normalize = (value: string | undefined): string =>
  (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const areaIs = (shipment: Shipment, ...terms: string[]): boolean => {
  const area = `${normalize(shipment.destinationRegion)} ${normalize(shipment.destinationArea)}`;
  return terms.some((term) => area.includes(normalize(term)));
};

const hasCoverage = (carrier: Carrier, area: CarrierCoverageArea): boolean =>
  carrier.coverageAreas?.includes(area) ?? false;

const policyPreference = (shipment: Shipment, carrier: Carrier): string | undefined => {
  const profile = carrier.policyProfile;
  if (
    shipment.originCity === "Los Ángeles" &&
    shipment.serviceLevel === "international" &&
    profile === "dhl"
  ) return "DHL: opción indicada para envíos internacionales desde Los Ángeles.";
  if (
    shipment.originCity === "Los Ángeles" &&
    shipment.destinationCountry === "US" &&
    shipment.serviceLevel === "express" &&
    areaIs(shipment, "California") &&
    profile === "fedex"
  ) return "FedEx: preferido para envíos express dentro de California.";
  if (
    shipment.originCity === "Los Ángeles" &&
    shipment.destinationCountry === "US" &&
    shipment.weightKg > 5 &&
    profile === "ups"
  ) return "UPS: preferido por tarifa para paquetes de más de 5 kg.";
  if (
    shipment.originCity === "Zaragoza" &&
    shipment.destinationCountry === "ES" &&
    shipment.weightKg < 2 &&
    profile === "mrw"
  ) return "MRW: preferido por tarifa para paquetes de menos de 2 kg.";
  if (
    shipment.originCity === "Zaragoza" &&
    shipment.destinationCountry === "ES" &&
    areaIs(shipment, "Aragón", "Aragon") &&
    areaIs(shipment, "rural") &&
    profile === "seur"
  ) return "SEUR: preferido por cobertura en zonas rurales de Aragón.";
  return undefined;
};

const carrierIsEligible = (shipment: Shipment, carrier: Carrier): boolean => {
  if (!carrier.countries.includes(shipment.destinationCountry)) return false;
  if (!carrier.serviceLevels.includes(shipment.serviceLevel)) return false;
  if (shipment.weightKg > carrier.maxWeightKg) return false;

  // The briefing identifies the local Zaragoza carriers as metro-only.
  if (carrier.policyProfile === "local-zaragoza") {
    return (
      shipment.originCity === "Zaragoza" &&
      shipment.destinationCountry === "ES" &&
      areaIs(shipment, "Zaragoza") &&
      areaIs(shipment, "metro", "metropolitana") &&
      hasCoverage(carrier, "ES-ZARAGOZA-METRO")
    );
  }

  // DHL is the only carrier with reliable international coverage from Los Angeles per the briefing.
  if (shipment.originCity === "Los Ángeles" && shipment.serviceLevel === "international") {
    return carrier.policyProfile === "dhl" && hasCoverage(carrier, "INTERNATIONAL-FROM-LA");
  }
  return true;
};

/**
 * Scores a carrier using caller-supplied metrics and configurable weights.
 * The score combines cost, delivery speed, on-time rate and a binary policy
 * preference component. Ineligible carriers return undefined. Policy rules
 * are grounded in the user-provided briefing; numeric weights and carrier
 * tariffs/performance remain configurable demonstration assumptions.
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
  const policyWeight = weights.policyPreference ?? 1;
  assertFiniteNonNegative(policyWeight, "weights.policyPreference");
  assertFiniteNonNegative(limits.maximumCost, "limits.maximumCost");
  assertFiniteNonNegative(limits.maximumDeliveryDays, "limits.maximumDeliveryDays");
  if (limits.maximumCost === 0 || limits.maximumDeliveryDays === 0) {
    throw new RangeError("maximumCost y maximumDeliveryDays deben ser mayores que 0.");
  }

  const totalWeight = weights.cost + weights.deliverySpeed + weights.onTimeRate + policyWeight;
  if (!Number.isFinite(totalWeight) || totalWeight === 0) {
    throw new RangeError("La suma de los pesos de scoring debe ser mayor que 0.");
  }

  assertFiniteNonNegative(shipment.weightKg, "shipment.weightKg");
  assertFiniteNonNegative(carrier.maxWeightKg, "carrier.maxWeightKg");
  if (!carrierIsEligible(shipment, carrier)) return undefined;
  assertFiniteNonNegative(carrier.baseFee, "carrier.baseFee");
  assertFiniteNonNegative(carrier.ratePerKg, "carrier.ratePerKg");
  assertFiniteNonNegative(carrier.estimatedDeliveryDays, "carrier.estimatedDeliveryDays");
  if (!Number.isFinite(carrier.onTimeRate) || carrier.onTimeRate < 0 || carrier.onTimeRate > 1) {
    throw new RangeError("onTimeRate debe estar entre 0 y 1.");
  }

  const shippingCost = calculateShippingCost(shipment.weightKg, carrier.ratePerKg, carrier.baseFee);
  const costScore = 1 - clampUnitInterval(shippingCost / limits.maximumCost);
  const speedScore = 1 - clampUnitInterval(carrier.estimatedDeliveryDays / limits.maximumDeliveryDays);
  const policyScore = policyPreference(shipment, carrier) ? 1 : 0;
  return (
    weights.cost * costScore +
    weights.deliverySpeed * speedScore +
    weights.onTimeRate * carrier.onTimeRate +
    policyWeight * policyScore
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
