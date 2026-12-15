import React, { useMemo, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router";
import { ArrowLeft, Plus, Heart, CheckCircle2, XCircle } from "lucide-react";
import { money } from "../utils/formatters";
import { calculateWholesaleBreakdown } from "../utils/wholesalePricing";
import { getProductUrlParam } from "../hooks/useShop";
import FloatingCartButton from "../components/shop/FloatingCartButton";

export default function ProductView({
  cart = [],
  products,
  loading,
  wishlist,
  addToCart,
  toggleWishlist,
  setView,
}) {
  const { productSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const canGoBack =
    typeof window !== "undefined" &&
    typeof window.history.state?.idx === "number" &&
    window.history.state.idx > 0;
  const cameFromCatalogue = location.state?.from === "/";
  const showBackButton = canGoBack && !cameFromCatalogue;

  const handleBack = () => {
    navigate(-1);
  };

  const product = useMemo(() => {
    if (!products?.length || !productSlug) return null;
    return products.find((p) => {
      const fullId = String(p._id || p.id || "");
      return (
        getProductUrlParam(p) === productSlug ||
        fullId === productSlug ||
        (fullId && productSlug.endsWith(`-${fullId.slice(-6)}`))
      );
    });
  }, [products, productSlug]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [productSlug, loading]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-gray-500">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-gray-900">Product not found</h1>
        <p className="mt-2 text-sm text-gray-600">
          This item may have been removed or the link is outdated.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {showBackButton && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back to previous page"
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition hover:border-gray-400 hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            <span>Back to Shop</span>
          </Link>
        </div>
        {cart.length > 0 && (
          <FloatingCartButton
            cart={cart}
            onOpenCart={() => setView?.("cart")}
          />
        )}
      </div>
    );
  }

  const isLiked = wishlist.includes(product._id);
  const pricing = calculateWholesaleBreakdown(product, 1);
  const canonicalUrl = `${window.location.origin}/products/${getProductUrlParam(product)}/`;

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    image: product.images?.length
      ? product.images
      : [`${window.location.origin}/placeholder.webp`],
    description: product.description || product.name,
    sku: product.sku || product._id,
    brand: {
      "@type": "Brand",
      name: "Mkatoliki",
    },
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "KES",
      price: Number(pricing.retailUnitPrice),
      availability: product.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 pb-20 sm:px-6 sm:py-10">
      <title>{`${product.name} | Mkatoliki`}</title>
      <meta name="description" content={product.description || product.name} />
      <link rel="canonical" href={canonicalUrl} />
      <script type="application/ld+json">
        {JSON.stringify(productSchema)}
      </script>

      <div className="mb-6 flex flex-wrap items-center gap-2.5">
        {showBackButton && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back to previous page"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-2xs transition hover:border-gray-400 hover:bg-gray-50 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        )}

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
        >
          <span>Back to Catalogue</span>
        </Link>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
          <img
            src={product.images?.[0] || "/placeholder.webp"}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            {product.sku && (
              <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                SKU: {product.sku}
              </p>
            )}

            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <span className="text-2xl font-bold text-gray-900">
                {money(pricing.retailUnitPrice)}
              </span>

              {product.available ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  In stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                  <XCircle className="h-3.5 w-3.5" />
                  Out of stock
                </span>
              )}
            </div>

            {pricing.hasWholesaleTier && pricing.wholesaleUnitPrice > 0 && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                <p className="font-semibold text-emerald-800">
                  Wholesale: {money(pricing.wholesaleUnitPrice)}/pc for &ge;{" "}
                  {pricing.minQty} pcs
                </p>
                {pricing.perUnitSavings > 0 && (
                  <p className="mt-0.5 text-emerald-700">
                    Save {money(pricing.perUnitSavings)} per item on bulk orders
                  </p>
                )}
              </div>
            )}

            {product.description && (
              <p className="mt-5 text-sm leading-relaxed text-gray-600">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              disabled={!product.available}
              onClick={() => addToCart(product)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <Plus className="h-4 w-4" />
              {product.available ? "Add to Cart" : "Out of Stock"}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              aria-label="Toggle wishlist"
              className={`inline-flex items-center justify-center rounded-xl border p-3 transition ${
                isLiked
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {cart.length > 0 && (
        <FloatingCartButton
          cart={cart}
          onOpenCart={() => setView?.("cart")}
        />
      )}
    </div>
  );
}