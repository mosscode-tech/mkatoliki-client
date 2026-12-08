export const DEFAULT_WHOLESALE_MIN_QTY = 12;

export function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function getWholesalePriceValue(product) {
  return toNumber(
    product?.wholesalePrice ?? product?.wholesale_price ?? product?.bulkPrice,
    0,
  );
}

export function getWholesaleMinQtyValue(product) {
  return Math.max(
    1,
    Math.floor(
      toNumber(
        product?.wholesaleMinQty ??
          product?.wholesale_min_qty ??
          DEFAULT_WHOLESALE_MIN_QTY,
        DEFAULT_WHOLESALE_MIN_QTY,
      ),
    ),
  );
}

/**
 * Wholesale applies starting from wholesaleMinQty (default 12 => 12+ pcs).
 */
export function qualifiesForWholesale(product, qty = 1) {
  const retailPrice = toNumber(product?.price, 0);
  const wholesalePrice = getWholesalePriceValue(product);
  const minQty = getWholesaleMinQtyValue(product);
  const quantity = Math.max(0, toNumber(qty, 0));

  return (
    wholesalePrice > 0 &&
    retailPrice > 0 &&
    wholesalePrice < retailPrice &&
    quantity >= minQty
  );
}

export function getUnitPrice(product, qty = 1) {
  const retailPrice = toNumber(product?.price, 0);
  const wholesalePrice = getWholesalePriceValue(product);

  if (qualifiesForWholesale(product, qty)) {
    return wholesalePrice;
  }
  return retailPrice;
}

export function calculateWholesaleBreakdown(product, qty = 1) {
  const quantity = Math.max(0, Math.floor(toNumber(qty, 1)));
  const retailUnitPrice = toNumber(product?.price, 0);
  const rawWholesalePrice = getWholesalePriceValue(product);
  const minQty = getWholesaleMinQtyValue(product);

  const hasWholesaleTier = rawWholesalePrice > 0;
  const effectiveWholesalePrice = hasWholesaleTier
    ? Math.min(
        rawWholesalePrice,
        retailUnitPrice > 0 ? retailUnitPrice : rawWholesalePrice,
      )
    : 0;

  const isWholesaleActive =
    hasWholesaleTier &&
    effectiveWholesalePrice > 0 &&
    effectiveWholesalePrice < retailUnitPrice &&
    quantity >= minQty;

  const activeUnitPrice = isWholesaleActive
    ? effectiveWholesalePrice
    : retailUnitPrice;

  const lineSubtotal = activeUnitPrice * quantity;
  const retailSubtotal = retailUnitPrice * quantity;
  const lineSavings = Math.max(0, retailSubtotal - lineSubtotal);
  const perUnitSavings = Math.max(0, retailUnitPrice - effectiveWholesalePrice);
  const unitsNeededForWholesale = Math.max(0, minQty - quantity);

  return {
    quantity,
    retailUnitPrice,
    wholesaleUnitPrice: effectiveWholesalePrice,
    minQty,
    qualifyingQty: minQty,
    hasWholesaleTier,
    isWholesaleActive,
    activeUnitPrice,
    perUnitSavings,
    lineSubtotal,
    retailSubtotal,
    lineSavings,
    unitsNeededForWholesale,
  };
}