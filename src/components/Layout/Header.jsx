import React, { useState, useEffect } from "react";
import { BookOpen, ShoppingBag, Heart, Menu, X } from "lucide-react";

export default function Header({
  view,
  setView,
  cartCount = 0,
  wishlistCount = 0,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false,
  );

  useEffect(() => {
    function handleResize() {
      const small = window.innerWidth < 640;
      setIsSmallScreen(small);
      if (!small) setMenuOpen(false);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function handleSelectView(nextView) {
    setView(nextView);
    setMenuOpen(false);
  }

  function handleBrandClick() {
    setView("shop");
    window.history.pushState(null, "", "/");
    setMenuOpen(false);
  }

  return (
    <header className="site-header relative flex items-center justify-between">
      <button
        type="button"
        className="brand"
        onClick={handleBrandClick}
        aria-label="Open shop"
      >
        <span className="brand-mark">m</span>

        <span className="brand-text">
          <strong>mkatoliki</strong>
          <small>Catholic Shop</small>
        </span>
      </button>

      {/* Desktop Navigation */}
      {!isSmallScreen && (
        <nav className="header-nav" aria-label="Main navigation">
          <button
            type="button"
            className={view === "shop" ? "active" : ""}
            onClick={() => handleSelectView("shop")}
          >
            <BookOpen size={16} />
            <span>Shop</span>
          </button>

          <button
            type="button"
            className={view === "wishlist" ? "active" : ""}
            onClick={() => handleSelectView("wishlist")}
          >
            <Heart size={16} />
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span className="cart-badge">{wishlistCount}</span>
            )}
          </button>

          <button
            type="button"
            className={view === "cart" ? "active" : ""}
            onClick={() => handleSelectView("cart")}
          >
            <ShoppingBag size={16} />
            <span>Cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </nav>
      )}

      {/* Right-Aligned Hamburger Toggle on Small Screens */}
      {isSmallScreen && (
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-popover"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="ml-auto inline-flex items-center justify-center rounded-lg border border-current/20 p-2"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      )}

      {/* Small-Screen Pop-Up (~1/3 Width, Right-Aligned, No Clipping) */}
      {isSmallScreen && menuOpen && (
        <>
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/30"
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-popover"
            aria-label="Mobile navigation"
            className="mobile-nav-popup absolute top-full right-3 z-40 mt-2 flex w-[34vw] min-w-[8.25rem] max-w-[11rem] flex-col gap-1 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl"
          >
            <button
              type="button"
              onClick={() => handleSelectView("shop")}
              className={`flex w-full min-w-0 items-center justify-between gap-1.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap ${
                view === "shop"
                  ? "active bg-gray-900 text-white"
                  : "text-gray-800 hover:bg-gray-100"
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <BookOpen size={14} className="shrink-0" />
                <span className="truncate">Shop</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectView("wishlist")}
              className={`flex w-full min-w-0 items-center justify-between gap-1.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap ${
                view === "wishlist"
                  ? "active bg-gray-900 text-white"
                  : "text-gray-800 hover:bg-gray-100"
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <Heart size={14} className="shrink-0" />
                <span className="truncate">Wishlist</span>
              </span>
              {wishlistCount > 0 && (
                <span className="cart-badge shrink-0">{wishlistCount}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectView("cart")}
              className={`flex w-full min-w-0 items-center justify-between gap-1.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap ${
                view === "cart"
                  ? "active bg-gray-900 text-white"
                  : "text-gray-800 hover:bg-gray-100"
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <ShoppingBag size={14} className="shrink-0" />
                <span className="truncate">Cart</span>
              </span>
              {cartCount > 0 && (
                <span className="cart-badge shrink-0">{cartCount}</span>
              )}
            </button>
          </nav>
        </>
      )}
    </header>
  );
}