import React, { useState, useEffect, useMemo } from "react";
import LoginPanel from "../components/LoginPanel";
import AdminMetrics from "../components/admin/AdminMetrics";
import AdminProductList from "../components/admin/AdminProductList";
import ProductFormModal from "../components/admin/ProductFormModal";
import AdminHeader from "../components/admin/AdminHeader";
import SavingLockOverlay from "../components/admin/SavingLockOverlay";
import ProductSearchBar from "../components/admin/ProductSearchBar";
import BackToTopButton from "../components/admin/BackToTopButton";
import { isSessionExpired, triggerLogout } from "../utils/adminAuth";

export default function AdminView({
  products,
  categories = [],
  session,
  setSession,
  refreshProducts,
  refreshCategories,
  apiUrl,
  logout,
}) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");
  const [customCategories, setCustomCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const isBusy = saving || Boolean(deletingId);
  const savingLabel = editing?.isNew
    ? editing?.rawImageFile
      ? "Uploading image and creating product..."
      : "Creating product..."
    : editing?.rawImageFile
    ? "Uploading new image and updating product..."
    : "Updating product...";

  function handleTriggerLogout() {
    if (isBusy) return;
    triggerLogout({ logout, setSession });
  }

  useEffect(() => {
    if (isSessionExpired(session)) {
      alert("Your session has expired. Logging out automatically.");
      handleTriggerLogout();
    }
  }, [session]);

  const availableCategories = useMemo(() => {
    const map = new Map();

    categories.forEach((cat) => {
      if (typeof cat === "string") {
        map.set(cat.toLowerCase(), { id: cat, label: cat });
      } else if (cat) {
        const id = cat.slug || cat._id || cat.id || cat.name;
        const label = cat.name || cat.title || id;
        if (id) map.set(String(id).toLowerCase(), { id: String(id), label });
      }
    });

    products.forEach((p) => {
      (p.categoryIds || []).forEach((id) => {
        if (id && !map.has(String(id).toLowerCase())) {
          map.set(String(id).toLowerCase(), { id: String(id), label: String(id) });
        }
      });
    });

    customCategories.forEach((id) => {
      if (id && !map.has(id.toLowerCase())) {
        map.set(id.toLowerCase(), { id, label: id });
      }
    });

    return Array.from(map.values());
  }, [categories, products, customCategories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;

    return products.filter((p) => {
      const name = String(p.name || "").toLowerCase();
      const sku = String(p.sku || "").toLowerCase();
      const description = String(p.description || "").toLowerCase();
      const cats = Array.isArray(p.categoryIds)
        ? p.categoryIds.join(" ").toLowerCase()
        : String(p.categoryIds || "").toLowerCase();

      return (
        name.includes(q) ||
        sku.includes(q) ||
        description.includes(q) ||
        cats.includes(q)
      );
    });
  }, [products, searchQuery]);

  if (!session)
    return (
      <section className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6">
        <LoginPanel setSession={setSession} apiUrl={apiUrl} />
      </section>
    );

  if (session.user.role !== "admin")
    return (
      <section className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">Admin access only</h1>
          <p className="mt-2 text-sm text-gray-600">
            Your account can shop normally, but it cannot manage products.
          </p>
        </div>
      </section>
    );

  function initNewProduct() {
    if (isBusy) return;
    setEditing({
      name: "",
      sku: "",
      description: "",
      price: "",
      wholesalePrice: "",
      wholesaleMinQty: 12,
      available: true,
      categoryIds: [],
      tags: [],
      variants: [],
      attributes: { material: "" },
      images: [],
      rawImageFile: null,
      isNew: true,
    });
  }

  function openEditModal(product) {
    if (isBusy) return;
    setEditing({
      ...product,
      sku: product.sku || "",
      wholesalePrice:
        product.wholesalePrice === null || product.wholesalePrice === undefined
          ? ""
          : product.wholesalePrice,
      wholesaleMinQty: product.wholesaleMinQty ?? 12,
      categoryIds: Array.isArray(product.categoryIds)
        ? product.categoryIds
        : product.categoryIds
        ? [product.categoryIds]
        : [],
      isNew: false,
      rawImageFile: null,
    });
  }

  function handleAddCustomCategory(trimmed) {
    setCustomCategories((prev) =>
      prev.some((c) => c.toLowerCase() === trimmed.toLowerCase())
        ? prev
        : [...prev, trimmed]
    );
  }

  function buildProductRequest() {
    const targetIdentifier = editing._id || editing.id || editing.slug;
    const endpoint = editing.isNew
      ? `${apiUrl}/admin/fucktheadmin/products`
      : `${apiUrl}/admin/fucktheadmin/products/${encodeURIComponent(targetIdentifier)}`;

    const method = editing.isNew ? "POST" : "PATCH";
    const headers = { Authorization: `Bearer ${session.token}` };

    const processedCategories = Array.isArray(editing.categoryIds)
      ? editing.categoryIds
      : String(editing.categoryIds || "")
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);

    const processedTags = Array.isArray(editing.tags)
      ? editing.tags
      : String(editing.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const cleanSku = String(editing.sku || "").trim();
    const wholesaleValue =
      editing.wholesalePrice === "" || editing.wholesalePrice == null
        ? null
        : Number(editing.wholesalePrice);
    const minQtyValue = Number(editing.wholesaleMinQty) || 12;

    if (editing.isNew || editing.rawImageFile) {
      const formData = new FormData();
      formData.append("name", editing.name);
      formData.append("sku", cleanSku);
      formData.append("price", Number(editing.price));
      formData.append(
        "wholesalePrice",
        wholesaleValue === null ? "" : String(wholesaleValue)
      );
      formData.append("wholesaleMinQty", String(minQtyValue));
      formData.append("description", editing.description.trim());
      formData.append("available", Boolean(editing.available));
      formData.append("categoryIds", JSON.stringify(processedCategories));
      formData.append("tags", JSON.stringify(processedTags));
      formData.append("variants", JSON.stringify(editing.variants || []));
      formData.append("attributes", JSON.stringify(editing.attributes || {}));

      if (editing.rawImageFile) {
        formData.append("image", editing.rawImageFile);
      }
      return { endpoint, config: { method, headers, body: formData } };
    }

    return {
      endpoint,
      config: {
        method,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editing.name,
          sku: cleanSku,
          price: Number(editing.price),
          wholesalePrice: wholesaleValue,
          wholesaleMinQty: minQtyValue,
          description: editing.description.trim(),
          available: Boolean(editing.available),
          categoryIds: processedCategories,
          tags: processedTags,
          variants: editing.variants || [],
          attributes: editing.attributes || {},
          images: editing.images,
        }),
      },
    };
  }

  async function saveProduct(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage("");

    try {
      const { endpoint, config } = buildProductRequest();
      const response = await fetch(endpoint, config);

      if (response.status === 401) {
        setEditing(null);
        setSaving(false);
        alert("Your session has expired or is invalid. Redirecting to login...");
        triggerLogout({ logout, setSession });
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save product");

      setMessage(data.message || "Product saved successfully");
      setEditing(null);
      setCustomCategories([]);
      if (typeof refreshCategories === "function") {
        await Promise.all([refreshProducts(), refreshCategories()]);
      } else {
        await refreshProducts();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (isBusy) return;
    const productKey = product._id || product.id || product.slug;
    if (!productKey) return;

    const confirmed = window.confirm(
      `Delete "${product.name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(productKey);
    setMessage("");

    try {
      const response = await fetch(
        `${apiUrl}/admin/fucktheadmin/products/${encodeURIComponent(productKey)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${session.token}` },
        }
      );

      if (response.status === 401) {
        alert("Your session has expired or is invalid. Redirecting to login...");
        triggerLogout({ logout, setSession });
        return;
      }

      let data = {};
      try {
        data = await response.json();
      } catch (_) {
        // Ignore empty response body on 204 No Content
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not delete product");
      }

      if (
        editing &&
        (editing._id || editing.id || editing.slug) === productKey
      ) {
        setEditing(null);
      }

      setMessage(data.message || `Deleted "${product.name}".`);
      await refreshProducts();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      id="admin-top"
      className="relative mx-auto w-full max-w-6xl overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6"
    >
      <SavingLockOverlay active={saving} label={savingLabel} />

      <AdminHeader
        email={session.user.email}
        saving={saving}
        savingLabel={savingLabel}
        disabled={isBusy}
        onLogout={handleTriggerLogout}
      />

      <div
        className={
          isBusy
            ? "pointer-events-none select-none opacity-60 transition-opacity"
            : "transition-opacity"
        }
      >
        <AdminMetrics
          products={products}
          onAddNew={initNewProduct}
          disabled={isBusy}
        />

        {message && (
          <p className="mt-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800">
            {message}
          </p>
        )}

        <ProductSearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          totalCount={products.length}
          filteredCount={filteredProducts.length}
          disabled={isBusy}
        />

        <AdminProductList
          products={filteredProducts}
          deletingId={deletingId}
          disabled={isBusy}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      </div>

      <ProductFormModal
        editing={editing}
        setEditing={setEditing}
        saving={saving}
        savingLabel={savingLabel}
        availableCategories={availableCategories}
        onAddCustomCategory={handleAddCustomCategory}
        onSubmit={saveProduct}
      />

      <BackToTopButton disabled={isBusy} />
    </section>
  );
}