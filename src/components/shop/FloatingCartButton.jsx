import React from "react";

export default function FloatingCartButton({ cart = [], onOpenCart }) {
  const items = Array.isArray(cart)
    ? cart
    : Array.isArray(cart?.items)
    ? cart.items
    : [];

  const totalItems =
    typeof cart === "number"
      ? cart
      : items.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0);

  if (totalItems < 1) return null;

  return (
    <button
      type="button"
      onClick={onOpenCart}
      aria-label={`View cart with ${totalItems} items`}
      className="fixed bottom-20 right-4 z-50 flex items-center gap-2.5 rounded-full bg-gray-900 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-gray-800 active:scale-95 sm:bottom-24 sm:right-6"
    >
      <span className="relative flex items-center">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white">
          {totalItems}
        </span>
      </span>
      {/* <span>View Cart</span> */}
    </button>
  );
}