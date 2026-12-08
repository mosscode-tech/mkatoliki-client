import React, { useState } from "react";
import { X } from "lucide-react";

export default function CategorySelector({
  selectedIds = [],
  availableCategories = [],
  onChangeSelected,
  onAddCustomCategory,
  inputClass,
}) {
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  function resetPicker() {
    setAddingCategory(false);
    setNewCategoryName("");
  }

  function handleSelect(value) {
    if (value === "__ADD_NEW__") {
      setAddingCategory(true);
      return;
    }
    if (!value) return;

    if (!selectedIds.includes(value)) {
      onChangeSelected([...selectedIds, value]);
    }
  }

  function handleConfirmNew() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    onAddCustomCategory(trimmed);
    if (!selectedIds.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      onChangeSelected([...selectedIds, trimmed]);
    }
    resetPicker();
  }

  function handleRemove(catId) {
    onChangeSelected(selectedIds.filter((id) => id !== catId));
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700">
        Category
      </label>

      {selectedIds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedIds.map((catId) => {
            const match = availableCategories.find(
              (c) => c.id.toLowerCase() === String(catId).toLowerCase()
            );
            return (
              <span
                key={catId}
                className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800"
              >
                {match ? match.label : catId}
                <button
                  type="button"
                  onClick={() => handleRemove(catId)}
                  className="rounded-full p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
                  aria-label={`Remove ${catId}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <select
        value=""
        onChange={(e) => handleSelect(e.target.value)}
        className={inputClass}
      >
        <option value="" disabled>
          Select a category...
        </option>
        {availableCategories.map((cat) => (
          <option
            key={cat.id}
            value={cat.id}
            disabled={selectedIds.includes(cat.id)}
          >
            {cat.label}
          </option>
        ))}
        <option value="__ADD_NEW__">+ Add new category...</option>
      </select>

      {addingCategory && (
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Enter new category name (e.g. rosaries)"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleConfirmNew();
              }
            }}
            className="w-full flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleConfirmNew}
              className="flex-1 rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium text-white hover:bg-gray-800 sm:flex-none"
            >
              Add
            </button>
            <button
              type="button"
              onClick={resetPicker}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 sm:flex-none"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}