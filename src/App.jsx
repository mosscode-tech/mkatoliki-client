import React, { useEffect } from "react";
import {
  Routes,
  Route,
  useNavigate,
  Navigate,
  useLocation,
} from "react-router";
import { useShop } from "./hooks/useShop";
import { initAnalytics, trackPageView } from "./utils/analytics";

// Layout & Components
import Header from "./components/Layout/Header";
import LoginDialog from "./components/LoginDialog";
import Footer from "./components/Layout/Footer";

// Pages
import ShopPage from "./views/ShopView";
import ProductPage from "./views/ProductView";
import CartPage from "./views/CartView";
import AdminPage from "./views/AdminView";
import WishlistPage from "./views/WishlistView";
import "./styles.css";

function AdminPortalGate({ apiUrl, setSession, onClose }) {
  return (
    <div
      className="admin-login-wrapper"
      style={{
        maxWidth: "400px",
        margin: "4rem auto",
        padding: "0 1rem",
      }}
    >
      <h2 style={{ marginBottom: "0.5rem" }}>Admin Portal</h2>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Authorized access only.
      </p>
      <LoginDialog
        onClose={onClose}
        apiUrl={apiUrl}
        onLogin={(nextSession) => {
          if (nextSession?.user?.role === "admin") {
            setSession(nextSession);
          } else {
            alert("Access Denied: Admin role required.");
          }
        }}
      />
    </div>
  );
}

export default function App() {
  const shop = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const wishlistCount = shop.wishlistProducts.length;

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView();
  }, [location.pathname]);

  useEffect(() => {
    trackPageView();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  const handleSetView = (nextView) => {
    const routes = {
      shop: "/",
      cart: "/cart",
      wishlist: "/wishlist",
      admin: "/adminmoscode",
    };
    navigate(routes[nextView] || "/");
  };

  const currentView = location.pathname.startsWith("/cart")
    ? "cart"
    : location.pathname.startsWith("/wishlist")
      ? "wishlist"
      : location.pathname.startsWith("/adminmoscode") ||
          location.pathname.startsWith("/moscodeadmin")
        ? "admin"
        : "shop";

  const adminElement =
    shop.session?.user?.role === "admin" ? (
      <AdminPage
        products={shop.products}
        categories={shop.categories}
        session={shop.session}
        setSession={shop.setSession}
        refreshProducts={shop.loadCatalogue}
        refreshCategories={shop.loadCatalogue}
        logout={() => {
          shop.logout();
          navigate("/");
        }}
        apiUrl={shop.API_URL}
      />
    ) : (
      <AdminPortalGate
        apiUrl={shop.API_URL}
        setSession={shop.setSession}
        onClose={() => navigate("/")}
      />
    );

  return (
    <main>
      <Header
        view={currentView}
        setView={handleSetView}
        cartCount={shop.cartCount}
        wishlistCount={wishlistCount}
      />

      <Routes>
        <Route
          path="/"
          element={
            <ShopPage
              cart={shop.cart}
              categories={shop.categories}
              filters={shop.filters}
              filteredProducts={shop.filteredProducts}
              loading={shop.loading}
              setActiveProduct={shop.setActiveProduct}
              setFilters={shop.setFilters}
              wishlist={shop.wishlist}
              toggleWishlist={shop.toggleWishlist}
              addToCart={shop.addToCart}
              setView={handleSetView}
            />
          }
        />

        <Route
          path="/products/:productSlug"
          element={
            <ProductPage
              cart={shop.cart}
              products={shop.products}
              loading={shop.loading}
              wishlist={shop.wishlist}
              addToCart={shop.addToCart}
              toggleWishlist={shop.toggleWishlist}
              setView={handleSetView}
            />
          }
        />

        <Route
          path="/cart"
          element={
            <CartPage
              cart={shop.cart}
              products={shop.products}
              cartTotal={shop.cartTotal}
              checkout={shop.checkout}
              removeFromCart={shop.removeFromCart}
              setView={handleSetView}
              updateQuantity={shop.updateQuantity}
            />
          }
        />

        <Route
          path="/wishlist"
          element={
            <WishlistPage
              wishlistProducts={shop.wishlistProducts}
              addToCart={shop.addToCart}
              toggleWishlist={shop.toggleWishlist}
              setView={handleSetView}
              onBackToCatalogue={() => navigate("/")}
            />
          }
        />

        <Route path="/adminmoscode" element={adminElement} />
        <Route path="/moscodeadmin" element={adminElement} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </main>
  );
}
