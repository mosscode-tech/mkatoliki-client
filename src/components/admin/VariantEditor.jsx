import React from "react";
import { Plus, Trash2 } from "lucide-react";

export default function VariantEditor({ variants = [], onChange }) {
  function addRow() {
    onChange([...variants, { sku: "", name: "", stock: 0 }]);
  }

  function updateField(index, key, val) {
    const next = [...variants];
    next[index] = {
      ...next[index],
      [key]: key === "stock" ? Number(val) : val,
    };
    onChange(next);
  }

  function removeRow(index) {
    onChange(variants.filter((_, i) => i !== index));
  }

  return (
    <fieldset className="rounded-xl border border-gray-200 p-3">
      <legend className="px-1.5 text-xs font-semibold text-gray-800">
        Product Inventory Stock Variants
      </legend>
      <div className="space-y-2">
        {variants.map((variant, index) => (
          <div
            key={index}
            className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
          >
            <input
              placeholder="SKU (e.g. ROS-BLU)"
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs sm:text-sm"
              value={variant.sku || ""}
              onChange={(e) => updateField(index, "sku", e.target.value)}
              required
            />
            <input
              placeholder="Name (e.g. Blue glass)"
              className="min-w-0 flex-[1.5] rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs sm:text-sm"
              value={variant.name || ""}
              onChange={(e) => updateField(index, "name", e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Stock"
              className="w-20 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs sm:text-sm"
              value={variant.stock ?? ""}
              onChange={(e) => updateField(index, "stock", e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => removeRow(index)}
              aria-label="Remove variant"
              className="rounded-lg bg-red-600 p-2 text-white transition hover:bg-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-800 transition hover:bg-gray-100"
      >
        <Plus className="h-3.5 w-3.5" /> Add Variant Row Option
      </button>
    </fieldset>
  );
}