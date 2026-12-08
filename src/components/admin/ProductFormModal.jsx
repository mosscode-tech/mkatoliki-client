import React from "react";
import { Save, X } from "lucide-react";
import CategorySelector from "./CategorySelector";
import VariantEditor from "./VariantEditor";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-none";

export default function ProductFormModal({
  editing,
  setEditing,
  saving,
  availableCategories,
  onAddCustomCategory,
  onSubmit,
}) {
  if (!editing) return null;

  const retailNum = Number(editing.price) || 0;
  const wholesaleNum =
    editing.wholesalePrice === "" || editing.wholesalePrice == null
      ? null
      : Number(editing.wholesalePrice);
  const minQtyNum = Math.max(1, Number(editing.wholesaleMinQty) || 12);
  const qualifyingQty = minQtyNum ;
  const hasWholesale =
    wholesaleNum !== null && Number.isFinite(wholesaleNum) && wholesaleNum > 0;
  const bundleCost = hasWholesale ? wholesaleNum * qualifyingQty : 0;
  const bundleSavings =
    hasWholesale && retailNum > wholesaleNum
      ? (retailNum - wholesaleNum) * qualifyingQty
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4"
      role="presentation"
      onClick={() => setEditing(null)}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
          <h2 className="text-lg font-bold text-gray-900">
            {editing.isNew ? "Add new product" : "Edit product"}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          <label className="block text-sm font-medium text-gray-700">
            Name
            <input
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              required
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Base SKU (optional if using variant SKUs)
            <input
              placeholder="e.g. ROS-GLS-BLU"
              value={editing.sku || ""}
              onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Retail Price in Ksh
              <input
                type="number"
                min="0"
                step="any"
                value={editing.price ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, price: e.target.value })
                }
                required
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Wholesale Price (&gt; {minQtyNum} pcs)
              <input
                type="number"
                min="0"
                step="any"
                placeholder="Optional"
                value={editing.wholesalePrice ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, wholesalePrice: e.target.value })
                }
                className={inputClass}
              />
            </label>
          </div>

          {hasWholesale && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-950">
              <span className="font-semibold">
                {qualifyingQty} pcs = Ksh {bundleCost.toLocaleString()}
              </span>{" "}
              (Ksh {wholesaleNum.toLocaleString()}/pc)
              {bundleSavings > 0 && (
                <span className="ml-1 font-medium text-emerald-700">
                  · Saves Ksh {bundleSavings.toLocaleString()} vs retail
                </span>
              )}
            </div>
          )}

          <label className="block text-sm font-medium text-gray-700">
            Description (Supports Markdown formatting)
            <textarea
              rows="5"
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              required
              className={inputClass}
            />
          </label>

          <CategorySelector
            selectedIds={editing.categoryIds || []}
            availableCategories={availableCategories}
            onChangeSelected={(categoryIds) =>
              setEditing({ ...editing, categoryIds })
            }
            onAddCustomCategory={onAddCustomCategory}
            inputClass={inputClass}
          />

          <label className="block text-sm font-medium text-gray-700">
            Tags (Separate with commas)
            <input
              placeholder="e.g. rosary, mary, prayer"
              value={
                Array.isArray(editing.tags)
                  ? editing.tags.join(", ")
                  : editing.tags || ""
              }
              onChange={(e) => setEditing({ ...editing, tags: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Material Attribute
            <input
              placeholder="e.g. Glass and alloy"
              value={editing.attributes?.material || ""}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  attributes: { ...editing.attributes, material: e.target.value },
                })
              }
              className={inputClass}
            />
          </label>

          <VariantEditor
            variants={editing.variants || []}
            onChange={(variants) => setEditing({ ...editing, variants })}
          />

          <fieldset className="rounded-xl border border-gray-200 p-3">
            <legend className="px-1.5 text-xs font-semibold text-gray-800">
              Product Presentation Image Block
            </legend>
            <label className="block text-xs font-medium text-gray-700">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    rawImageFile: e.target.files?.[0] || null,
                  })
                }
                required={editing.isNew}
                className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-gray-800"
              />
            </label>
            {!editing.isNew && (
              <label className="mt-3 block text-xs font-medium text-gray-700">
                Or Explicit Image Direct URL
                <input
                  type="url"
                  value={editing.images?.[0] || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, images: [e.target.value] })
                  }
                  className={inputClass}
                />
              </label>
            )}
          </fieldset>

          <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <input
              type="checkbox"
              checked={Boolean(editing.available)}
              onChange={(e) =>
                setEditing({ ...editing, available: e.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
            />
            Available to customers
          </label>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving
              ? "Saving..."
              : editing.isNew
              ? "Create product"
              : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}