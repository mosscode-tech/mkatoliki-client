import React, { useState, useEffect, useMemo } from "react";
import { ShieldCheck, LogOut } from "lucide-react";
import LoginPanel from "../components/LoginPanel";
import AdminMetrics from "../components/admin/AdminMetrics";
import AdminProductList from "../components/admin/AdminProductList";
import ProductFormModal from "../components/admin/ProductFormModal";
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

  function handleTriggerLogout() {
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

  async function saveProduct(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const targetIdentifier = editing._id || editing.id || editing.slug;
      const endpoint = editing.isNew
        ? `${apiUrl}/admin/fucktheadmin/products`
        : `${apiUrl}/admin/fucktheadmin/products/${encodeURIComponent(targetIdentifier)}`;

      const method = editing.isNew ? "POST" : "PATCH";
      const config = {
        method,
        headers: { Authorization: `Bearer ${session.token}` },
      };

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
        config.body = formData;
      } else {
        config.headers["Content-Type"] = "application/json";
        config.body = JSON.stringify({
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
        });
      }

      const response = await fetch(endpoint, config);

      if (response.status === 401) {
        setEditing(null);
        setSaving(false);
        alert("Your session has expired or is invalid. Redirecting to login...");
        handleTriggerLogout();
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
        refreshProducts();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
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
        handleTriggerLogout();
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
      refreshProducts();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-gray-800 sm:mt-0" />
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              Admin Dashboard
            </h1>
            <p className="truncate text-xs text-gray-500 sm:text-sm">
              Signed in as {session.user.email}.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleTriggerLogout}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 sm:w-auto"
        >
          <LogOut className="h-4 w-4" /> Log Out
        </button>
      </div>

      <AdminMetrics products={products} onAddNew={initNewProduct} />

      {message && (
        <p className="mt-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800">
          {message}
        </p>
      )}

      <AdminProductList
        products={products}
        deletingId={deletingId}
        onEdit={openEditModal}
        onDelete={handleDelete}
      />

      <ProductFormModal
        editing={editing}
        setEditing={setEditing}
        saving={saving}
        availableCategories={availableCategories}
        onAddCustomCategory={handleAddCustomCategory}
        onSubmit={saveProduct}
      />
    </section>
  );
}