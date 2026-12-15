import React from "react";
import { Link } from "react-router";
import { Heart, Plus, ArrowLeft } from "lucide-react";
import { money } from "../utils/formatters";
import { getProductUrlParam } from "../hooks/useShop";

export default function WishlistView({
  wishlistProducts,
  addToCart,
  toggleWishlist,
  onBackToCatalogue,
}) {
  if (!wishlistProducts.length) {
    return (
      <section className="empty-state">
        <h2>Your wishlist is empty</h2>
        <p>Tap the heart icon on products to save them.</p>
        {onBackToCatalogue && (
          <button
            type="button"
            onClick={onBackToCatalogue}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            <ArrowLeft size={16} /> Back to catalogue
          </button>
        )}
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6">
      {onBackToCatalogue && (
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToCatalogue}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 transition hover:bg-gray-50"
          >
            <ArrowLeft size={16} /> Back to catalogue
          </button>
        </div>
      )}

      <section className="product-grid">
        {wishlistProducts.map((product) => {
          const productId = product._id || product.id;
          const productUrl = `/products/${getProductUrlParam(product)}/`;

          return (
            <article className="product-card" key={productId}>
              <Link to={productUrl} className="image-button">
                <img
                  src={product.images?.[0] || "/placeholder.webp"}
                  alt={product.name}
                />
              </Link>

              <div className="product-body">
                <p>{product.brand}</p>

                <Link to={productUrl}>
                  <h2>{product.name}</h2>
                </Link>

                <span>{money(product.price)}</span>

                <div className="card-actions">
                  <button type="button" onClick={() => addToCart(product)}>
                    <Plus size={18} /> Add
                  </button>

                  <button
                    type="button"
                    className="icon liked"
                    onClick={() => toggleWishlist(productId)}
                  >
                    <Heart size={18} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}