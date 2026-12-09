import React from "react";
import { Search, X } from "lucide-react";

export default function ProductSearchBar({
  value,
  onChange,
  totalCount,
  filteredCount,
  disabled = false,
}) {
  const isFiltered = value.trim().length > 0;

  return (
    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by name, SKU, description, or category..."
          aria-label="Search products"
          className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-9 text-sm text-gray-900 placeholder-gray-400 focus:border-gray-800 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
        />
        {isFiltered && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="text-xs text-gray-500 sm:text-sm">
        Showing <span className="font-medium text-gray-800">{filteredCount}</span> of{" "}
        <span className="font-medium text-gray-800">{totalCount}</span> products
      </p>
    </div>
  );
}