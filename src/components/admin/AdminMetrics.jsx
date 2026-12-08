import React from "react";
import { Plus } from "lucide-react";
import { money } from "../../utils/formatters";

export default function AdminMetrics({ products, onAddNew }) {
  const availableCount = products.filter((p) => p.available).length;
  const highestPrice = Math.max(0, ...products.map((p) => Number(p.price) || 0));

  return (
    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <article className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm sm:p-4">
        <span className="block text-xs font-medium text-gray-500">Products</span>
        <strong className="mt-1 block text-lg font-bold text-gray-900 sm:text-2xl">
          {products.length}
        </strong>
      </article>

      <article className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm sm:p-4">
        <span className="block text-xs font-medium text-gray-500">Available</span>
        <strong className="mt-1 block text-lg font-bold text-gray-900 sm:text-2xl">
          {availableCount}
        </strong>
      </article>

      <article className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm sm:p-4">
        <span className="block text-xs font-medium text-gray-500">Highest price</span>
        <strong className="mt-1 block truncate text-lg font-bold text-gray-900 sm:text-2xl">
          {money(highestPrice)}
        </strong>
      </article>

      <button
        type="button"
        onClick={onAddNew}
        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-3.5 text-gray-800 transition hover:border-gray-400 hover:bg-gray-100 sm:p-4"
      >
        <Plus className="mb-1 h-5 w-5" />
        <strong className="text-sm font-semibold">Add New</strong>
      </button>
    </div>
  );
}