import React from "react";

export default function CategoryStrip({
  categories = [],
  activeCategory,
  onSelectCategory,
}) {
  return (
    <section
      aria-label="Product categories"
      className="mt-4 flex gap-2 overflow-x-auto pb-1"
    >
      <button
        type="button"
        onClick={() => onSelectCategory("all")}
        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
          activeCategory === "all"
            ? "bg-gray-900 text-white"
            : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
        }`}
      >
        All
      </button>
      {categories.map((category) => {
        const value = category.slug || category.id || category.name;
        const isActive =
          String(activeCategory).toLowerCase() === String(value).toLowerCase();
        return (
          <button
            type="button"
            key={category._id || category.id || value}
            onClick={() => onSelectCategory(value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              isActive
                ? "bg-gray-900 text-white"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </section>
  );
}