import React from "react";
import { ShoppingBag, MessageCircle } from "lucide-react";

export default function ShopHero({ onBrowseCatalogue, onOpenCart }) {
  return (
    <section className="mt-4 rounded-2xl border border-gray-200 bg-white px-5 py-8 shadow-xs sm:px-10 sm:py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
          Books, rosaries, sacramentals, art, gifts
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          mkatoliki
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">
          Thoughtful Catholic goods for prayer, home, parish life, and
          meaningful giving.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onBrowseCatalogue}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            <ShoppingBag className="h-4 w-4" />
            Browse catalogue
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp checkout
          </button>
        </div>
      </div>
    </section>
  );
}