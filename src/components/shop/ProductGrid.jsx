import React from "react";
import Loading from "../Loading";
import ProductCard from "./ProductCard";

export default function ProductGrid({
  loading,
  products = [],
  wishlist = [],
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}) {
  return (
    <section className="mt-6">
      {loading ? (
        <Loading text="Loading products..." />
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-xs">
          <h3 className="text-base font-semibold text-gray-900">
            No products found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 min-[316px]:grid-cols-2 min-[475px]:grid-cols-3 sm:gap-4  min-[800px]:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => (
            <ProductCard
              key={product._id || product.id || product.slug}
              product={product}
              isLiked={wishlist.includes(product._id)}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </section>
  );
}