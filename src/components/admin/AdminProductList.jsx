import React from "react";
import { Edit3, Trash2 } from "lucide-react";
import { money } from "../../utils/formatters";

export default function AdminProductList({
  products,
  deletingId,
  onEdit,
  onDelete,
}) {
  return (
    <div className="mt-6 space-y-3 sm:space-y-0 sm:divide-y sm:divide-gray-200 sm:rounded-xl sm:border sm:border-gray-200 sm:bg-white sm:px-4">
      {products.map((product) => {
        const productKey = product._id || product.id || product.slug;
        const isDeleting = deletingId === productKey;

        return (
          <div
            key={productKey}
            className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-none sm:border-0 sm:px-0 sm:py-3.5 sm:shadow-none"
          >
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-semibold text-gray-900 sm:text-base">
                {product.name}
              </strong>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                {product.sku && <span>SKU: {product.sku}</span>}
                {product.categoryIds?.length > 0 && (
                  <span>({product.categoryIds.join(", ")})</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-4">
              <div className="text-right sm:text-left">
                <span className="text-sm font-semibold text-gray-900">
                  {money(product.price)}
                </span>
                {Number(product.wholesalePrice) > 0 && (
                  <span className="ml-1.5 text-xs text-gray-500">
                    (Wholesale &gt; {product.wholesaleMinQty ?? 12}:{" "}
                    {money(product.wholesalePrice)})
                  </span>
                )}
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  product.available
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {product.available ? "In stock" : "Unavailable"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
              <button
                type="button"
                onClick={() => onEdit(product)}
                disabled={isDeleting}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 transition hover:bg-gray-50 disabled:opacity-50 sm:text-sm"
              >
                <Edit3 className="h-4 w-4" /> Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(product)}
                disabled={isDeleting}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50 sm:text-sm"
              >
                <Trash2 className="h-4 w-4" />{" "}
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}