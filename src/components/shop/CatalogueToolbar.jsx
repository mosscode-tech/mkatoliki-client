import React from "react";
import { Filter, Search } from "lucide-react";
import { money } from "../../utils/formatters";

export default function CatalogueToolbar({
  categories = [],
  filters,
  filteredProducts = [],
  onChangeFilters,
}) {
  const maxCatalogPrice = Math.max(
    500000,
    ...filteredProducts.map((p) => Number(p.price) || 0),
  );

  const sliderValue =
    filters.maxPrice === Number.MAX_SAFE_INTEGER
      ? Math.max(1000, ...filteredProducts.map((p) => Number(p.price) || 0))
      : filters.maxPrice;

  return (
    <section
      id="catalogue"
      className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="flex items-center gap-2 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700 focus-within:border-gray-900 focus-within:bg-white">
        <Search className="h-4 w-4 shrink-0 text-gray-400" />
        <input
          value={filters.search}
          onChange={(event) =>
            onChangeFilters({ ...filters, search: event.target.value })
          }
          placeholder="Search books, rosaries, SKU..."
          className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
      </label>

      <label className="flex items-center gap-2 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700 focus-within:border-gray-900 focus-within:bg-white">
        <Filter className="h-4 w-4 shrink-0 text-gray-400" />
        <select
          value={filters.category}
          onChange={(event) =>
            onChangeFilters({ ...filters, category: event.target.value })
          }
          className="w-full bg-transparent text-sm text-gray-900 focus:outline-none"
        >
          <option value="all">All categories</option>
          {categories.map((category) => {
            const value = category.slug || category.id || category.name;
            return (
              <option key={category._id || category.id || value} value={value}>
                {category.name}
              </option>
            );
          })}
        </select>
      </label>

      <label className="flex items-center justify-between gap-2 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700 focus-within:border-gray-900 focus-within:bg-white">
        <span className="shrink-0 text-xs font-medium text-gray-500">Sort</span>
        <select
          value={filters.sort}
          onChange={(event) =>
            onChangeFilters({ ...filters, sort: event.target.value })
          }
          className="w-full bg-transparent text-right text-sm text-gray-900 focus:outline-none sm:text-left"
        >
          <option value="popular">Popular</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price low to high</option>
          <option value="price-desc">Price high to low</option>
        </select>
      </label>

      <label className="flex flex-col justify-center rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
        <span className="mb-1 flex items-center justify-between">
          <span>Max price</span>
          <strong className="text-gray-900">{money(filters.maxPrice)}</strong>
        </span>
        <input
          type="range"
          min="0"
          max={maxCatalogPrice}
          step="100"
          value={sliderValue}
          onChange={(event) =>
            onChangeFilters({
              ...filters,
              maxPrice: Number(event.target.value),
            })
          }
          className="w-full accent-gray-900"
        />
      </label>
    </section>
  );
}