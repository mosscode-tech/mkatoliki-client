import React, { useEffect } from "react";
import { useSearchParams } from "react-router";
import ShopHero from "../components/shop/ShopHero";
import CatalogueToolbar from "../components/shop/CatalogueToolbar";
import CategoryStrip from "../components/shop/CategoryStrip";
import ProductGrid from "../components/shop/ProductGrid";
import BackToTopButton from "../components/admin/BackToTopButton";
import FloatingCartButton from "../components/shop/FloatingCartButton";

export default function ShopView({
  cart = [],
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
  const [searchParams, setSearchParams] = useSearchParams();

  const handleSelectProduct = (product) => {
    setActiveProduct(product);

    const nextParams = new URLSearchParams(searchParams);
    if (product) {
      nextParams.set("product", String(product.slug || product.id));
    } else {
      nextParams.delete("product");
    }
    setSearchParams(nextParams);
  };

  useEffect(() => {
    const productParam = searchParams.get("product");

    if (!productParam) {
      setActiveProduct(null);
      return;
    }

    if (filteredProducts.length > 0) {
      const matched = filteredProducts.find(
        (p) => String(p.slug || p.id) === productParam
      );
      if (matched) {
        setActiveProduct(matched);
      }
    }
  }, [searchParams, filteredProducts, setActiveProduct]);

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
        onSelectProduct={handleSelectProduct}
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