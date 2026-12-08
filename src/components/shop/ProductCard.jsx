import React from "react";
import { Heart, Plus } from "lucide-react";
import { money } from "../../utils/formatters";
import { calculateWholesaleBreakdown } from "../../utils/wholesalePricing";

export default function ProductCard({
  product,
  isLiked,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}) {
  const primarySku = product.sku || product.variants?.[0]?.sku;
  const pricing = calculateWholesaleBreakdown(product, 1);
  const bundleCost = pricing.wholesaleUnitPrice * pricing.qualifyingQty;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs transition hover:shadow-sm sm:rounded-2xl">
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        aria-label={"View " + product.name}
        className="aspect-square w-full overflow-hidden bg-gray-100"
      >
        <img
          src={product.images?.[0] || "/placeholder.webp"}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = "/placeholder.webp";
          }}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <div className="min-w-0">
          {primarySku && (
            <p className="truncate text-[10px] font-medium tracking-wide text-gray-400 uppercase sm:text-[11px]">
              SKU: {primarySku}
            </p>
          )}
          <h2 className="mt-0.5 line-clamp-2 text-xs font-semibold text-gray-900 sm:mt-1 sm:text-base">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="text-left hover:underline"
            >
              {product.name}
            </button>
          </h2>
        </div>

        <div className="mt-2.5 sm:mt-4">
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="text-xs font-bold text-gray-900 sm:text-base">
              {money(pricing.retailUnitPrice)}
            </span>
            {pricing.hasWholesaleTier && (
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                Wholesale
              </span>
            )}
          </div>

          {pricing.hasWholesaleTier && pricing.wholesaleUnitPrice > 0 && (
            <div className="mt-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2 py-1.5 text-[10px] leading-snug text-emerald-950 sm:text-xs">
              <p className="font-semibold text-emerald-800">
                {money(pricing.wholesaleUnitPrice)}/pc for &ge; {pricing.minQty}{" "}
                pcs ({pricing.qualifyingQty}+ pcs)
              </p>
              {pricing.perUnitSavings > 0 && (
                <p className="mt-0.5 text-[10px] text-emerald-700 sm:text-[11px]">
                  Save {money(pricing.perUnitSavings)}/pc · {pricing.qualifyingQty}{" "}
                  pcs = {money(bundleCost)}
                </p>
              )}
            </div>
          )}

          <div className="mt-2 flex items-center gap-1.5 sm:mt-3 sm:gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded-lg bg-gray-900 px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-gray-800 sm:rounded-xl sm:px-3 sm:py-2 sm:text-sm"
            >
              <Plus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="truncate">Add</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product._id)}
              aria-label="Toggle wishlist"
              className={`inline-flex shrink-0 items-center justify-center rounded-lg border p-1.5 transition sm:rounded-xl sm:p-2 ${
                isLiked
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isLiked ? "fill-current" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}