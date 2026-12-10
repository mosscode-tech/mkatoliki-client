import React from "react";
import ShopHero from "../components/shop/ShopHero";
import CatalogueToolbar from "../components/shop/CatalogueToolbar";
import CategoryStrip from "../components/shop/CategoryStrip";
import ProductGrid from "../components/shop/ProductGrid";
import BackToTopButton from "../components/admin/BackToTopButton";
import FloatingCartButton from "../components/shop/FloatingCartButton";

export default function ShopView({
  cart = [], // <-- Add cart prop here
  categories,
  filters,
  filteredProducts,
  loading,
  setActiveProduct,
  setFilters,
  wishlist,
  toggleWishlist,
  addToCart,
  setView,
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-3 pb-12 sm:px-6">
      <ShopHero
        onBrowseCatalogue={() =>
          document
            .getElementById("catalogue")
            ?.scrollIntoView({ behavior: "smooth" })
        }
        onOpenCart={() => setView("cart")}
      />

      <CatalogueToolbar
        categories={categories}
        filters={filters}
        filteredProducts={filteredProducts}
        onChangeFilters={setFilters}
      />

      <CategoryStrip
        categories={categories}
        activeCategory={filters.category}
        onSelectCategory={(category) => setFilters({ ...filters, category })}
      />

      <ProductGrid
        loading={loading}
        products={filteredProducts}
        wishlist={wishlist}
        onSelectProduct={setActiveProduct}
        onAddToCart={addToCart}
        onToggleWishlist={toggleWishlist}
      />

      <FloatingCartButton
        cart={cart}
        onOpenCart={() => setView("cart")}
      />

      <BackToTopButton threshold={400} />
    </div>
  );
}