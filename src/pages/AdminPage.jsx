import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getAdminUsers,
  getAuditLogs,
  getCategories,
  getCurrentUser,
  getOrders,
  getProducts,
  setUserActive,
  updateCategory,
  updateOrderStatus,
  updateProduct,
} from "../services/catalogApi.js";
import { formatPrice, getItemId } from "../utils/catalog.js";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipping",
  "done",
  "cancelled",
];

const SECTIONS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "categories", label: "Categories" },
  { id: "products", label: "Products" },
  { id: "users", label: "Users" },
  { id: "orders", label: "Orders" },
  { id: "audit-logs", label: "Audit logs" },
];

function getId(item) {
  return item?._id || item?.id || "";
}

function ErrorMessage({ children, onRetry }) {
  return (
    <div
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
      role="alert"
    >
      <span>{children}</span>
      {onRetry && (
        <button
          className="ml-3 font-semibold underline"
          onClick={onRetry}
          type="button"
        >
          Retry
        </button>
      )}
    </div>
  );
}

function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [products, categories, orders] = await Promise.all([
        getProducts(),
        getCategories(),
        getOrders({ page: 1, limit: 10 }),
      ]);
      setOverview({ products, categories, orders: orders.items });
    } catch (requestError) {
      setError(requestError.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void loadOverview());
  }, [loadOverview]);

  if (loading) {
    return <p className="text-slate-600">Loading dashboard...</p>;
  }
  if (error) {
    return <ErrorMessage onRetry={() => void loadOverview()}>{error}</ErrorMessage>;
  }

  const metrics = [
    { label: "Products", value: overview.products.length },
    { label: "Categories", value: overview.categories.length },
    { label: "Recent orders", value: overview.orders.length },
  ];

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-6"
            key={metric.label}
          >
            <p className="text-sm font-semibold text-slate-500">{metric.label}</p>
            <p className="mt-3 text-3xl font-black">{metric.value}</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold">Latest orders</h2>
          <p className="mt-1 text-sm text-slate-500">
            Showing up to 10 recent orders from the admin orders API.
          </p>
        </div>
        {overview.orders.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No orders found.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {overview.orders.slice(0, 5).map((order) => {
              const orderId = getId(order);
              return (
                <li
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  key={orderId}
                >
                  <span>
                    <span className="block font-semibold">
                      {order.orderNumber || orderId}
                    </span>
                    <span className="text-sm text-slate-500">
                      {order.shipping?.fullName ||
                        order.user?.fullName ||
                        order.user?.email ||
                        "Customer"}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-semibold">
                      {formatPrice(order.total)}
                    </span>
                    <span className="text-sm capitalize text-slate-500">
                      {order.status || "pending"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyCategoryId, setBusyCategoryId] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setCategories(await getCategories());
    } catch (requestError) {
      setError(requestError.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void loadCategories());
  }, [loadCategories]);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        name: values.get("name"),
        description: values.get("description"),
      };
      if (editingCategory) {
        await updateCategory(getId(editingCategory), payload);
        setNotice("Category updated.");
      } else {
        await createCategory(payload);
        setNotice("Category created.");
      }
      form.reset();
      setEditingCategory(null);
      await loadCategories();
    } catch (requestError) {
      setError(requestError.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(category) {
    const categoryId = getId(category);
    if (!window.confirm(`Delete "${category.name || "this category"}"?`)) return;
    setBusyCategoryId(categoryId);
    setError("");
    setNotice("");
    try {
      await deleteCategory(categoryId);
      setCategories((current) =>
        current.filter((item) => String(getId(item)) !== String(categoryId)),
      );
      if (String(getId(editingCategory)) === String(categoryId)) {
        setEditingCategory(null);
      }
      setNotice("Category deleted.");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete category.");
    } finally {
      setBusyCategoryId("");
    }
  }

  return (
    <div className="space-y-6">
      {error && <ErrorMessage onRetry={() => void loadCategories()}>{error}</ErrorMessage>}
      {notice && (
        <p className="rounded-xl bg-green-50 p-4 text-green-700" role="status">
          {notice}
        </p>
      )}

      <form
        key={editingCategory ? getId(editingCategory) : "new-category"}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <label className="text-sm font-semibold">
          Category name
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            defaultValue={editingCategory?.name || ""}
            maxLength={100}
            name="name"
            required
          />
        </label>
        <label className="text-sm font-semibold">
          Description
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            defaultValue={editingCategory?.description || ""}
            maxLength={500}
            name="description"
          />
        </label>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            disabled={saving || Boolean(busyCategoryId)}
            type="submit"
          >
            {saving
              ? editingCategory
                ? "Saving..."
                : "Creating..."
              : editingCategory
                ? "Save category"
                : "Add category"}
          </button>
          {editingCategory && (
            <button
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
              onClick={() => setEditingCategory(null)}
              type="button"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold">Categories</h2>
        </div>
        {loading ? (
          <p className="p-5 text-slate-600">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="p-5 text-slate-500">No categories found.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {categories.map((category) => (
              <li
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                key={getItemId(category)}
              >
                <div>
                  <p className="font-semibold">{category.name || "Unnamed category"}</p>
                  {category.description && (
                    <p className="mt-1 text-sm text-slate-500">
                      {category.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    className="rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-50 disabled:opacity-60"
                    disabled={saving || Boolean(busyCategoryId)}
                    onClick={() => {
                      setError("");
                      setNotice("");
                      setEditingCategory(category);
                    }}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                    disabled={saving || Boolean(busyCategoryId)}
                    onClick={() => void removeCategory(category)}
                    type="button"
                  >
                    {busyCategoryId === getId(category) ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function AdminProductForm({ categories, product, onCancel, onSave, saving }) {
  const existingImage =
    product?.image || product?.imageUrl || product?.image_url || "";
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(existingImage);

  useEffect(() => {
    if (!previewUrl.startsWith("blob:")) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = new FormData();
    payload.append("name", values.get("name"));
    payload.append("price", values.get("price"));
    payload.append("stock", values.get("stock"));
    payload.append("category", values.get("category"));
    payload.append("description", values.get("description"));
    if (imageFile) payload.append("image", imageFile);
    await onSave(payload);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null;
    setImageError("");
    if (file && file.size > 5 * 1024 * 1024) {
      setImageError("Image must be 5 MB or smaller.");
      event.target.value = "";
      setImageFile(null);
      setPreviewUrl(existingImage);
      return;
    }
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : existingImage);
  }

  return (
    <form
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold">
        {product ? "Edit product" : "Add product"}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Name
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            defaultValue={product?.name || ""}
            maxLength={200}
            name="name"
            required
          />
        </label>
        <label className="text-sm font-semibold">
          Category
          <select
            className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"
            defaultValue={
              typeof product?.category === "object"
                ? getItemId(product.category)
                : product?.category || ""
            }
            name="category"
            required
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={getItemId(category)} value={getItemId(category)}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Price
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            defaultValue={product?.price ?? ""}
            min="0"
            name="price"
            required
            type="number"
          />
        </label>
        <label className="text-sm font-semibold">
          Stock
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            defaultValue={product?.stock ?? ""}
            min="0"
            name="stock"
            required
            type="number"
          />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Description
          <textarea
            className="mt-2 block min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            defaultValue={product?.description || ""}
            name="description"
            rows="3"
          />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Product image
          <input
            accept="image/jpeg,image/png,image/webp"
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            name="image"
            onChange={handleImageChange}
            type="file"
          />
          <span className="mt-1 block font-normal text-slate-500">
            JPG, PNG or WebP; maximum 5 MB.
          </span>
        </label>
      </div>
      {imageError && (
        <p className="text-sm text-red-600" role="alert">
          {imageError}
        </p>
      )}
      {previewUrl && (
        <img
          alt="Product preview"
          className="h-28 w-28 rounded-xl border border-slate-200 object-contain p-2"
          src={previewUrl}
        />
      )}
      <div className="flex gap-3">
        <button
          className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          disabled={saving || Boolean(imageError)}
          type="submit"
        >
          {saving ? "Saving..." : "Save product"}
        </button>
        <button
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyProductId, setBusyProductId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productList, categoryList] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);
      setProducts(productList);
      setCategories(categoryList);
    } catch (requestError) {
      setError(requestError.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void loadProducts());
  }, [loadProducts]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) => {
      const categoryName =
        typeof product.category === "object"
          ? product.category?.name
          : categories.find(
              (category) =>
                String(getItemId(category)) === String(product.category),
            )?.name;
      return `${product.name || ""} ${categoryName || ""}`
        .toLowerCase()
        .includes(query);
    });
  }, [categories, products, search]);

  async function saveProduct(payload) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (editingProduct) {
        await updateProduct(getId(editingProduct), payload);
        setNotice("Product updated.");
      } else {
        await createProduct(payload);
        setNotice("Product created.");
      }
      setFormOpen(false);
      setEditingProduct(null);
      await loadProducts();
    } catch (requestError) {
      setError(requestError.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(product) {
    const productId = getId(product);
    if (!window.confirm(`Delete "${product.name || "this product"}"?`)) return;
    setBusyProductId(productId);
    setError("");
    setNotice("");
    try {
      await deleteProduct(productId);
      setProducts((current) =>
        current.filter((item) => String(getId(item)) !== String(productId)),
      );
      setNotice("Product deleted.");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete product.");
    } finally {
      setBusyProductId("");
    }
  }

  return (
    <div className="space-y-6">
      {error && <ErrorMessage onRetry={() => void loadProducts()}>{error}</ErrorMessage>}
      {notice && (
        <p className="rounded-xl bg-green-50 p-4 text-green-700" role="status">
          {notice}
        </p>
      )}

      {formOpen ? (
        <AdminProductForm
          categories={categories}
          onCancel={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
          onSave={saveProduct}
          product={editingProduct}
          saving={saving}
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            aria-label="Search products"
            className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-4 py-2.5"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            type="search"
            value={search}
          />
          <button
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            type="button"
          >
            Add product
          </button>
        </div>
      )}

      {!formOpen && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {loading ? (
            <p className="p-6 text-slate-600">Loading products...</p>
          ) : visibleProducts.length === 0 ? (
            <p className="p-6 text-slate-500">No products found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleProducts.map((product) => {
                    const productId = getId(product);
                    const categoryName =
                      typeof product.category === "object"
                        ? product.category?.name
                        : categories.find(
                            (category) =>
                              String(getItemId(category)) ===
                              String(product.category),
                          )?.name || product.category;
                    return (
                      <tr key={productId}>
                        <td className="px-5 py-4 font-semibold">
                          {product.name || "Unnamed product"}
                        </td>
                        <td className="px-5 py-4">{categoryName || "—"}</td>
                        <td className="px-5 py-4">{formatPrice(product.price)}</td>
                        <td className="px-5 py-4">{product.stock ?? "—"}</td>
                        <td className="px-5 py-4">
                          <div className="flex gap-2">
                            <button
                              className="rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-50"
                              onClick={() => {
                                setEditingProduct(product);
                                setFormOpen(true);
                              }}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                              disabled={busyProductId === productId}
                              onClick={() => void removeProduct(product)}
                              type="button"
                            >
                              {busyProductId === productId
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isActive, setIsActive] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      setLoading(true);
      setError("");
      try {
        const result = await getAdminUsers({
          page,
          limit: 20,
          search,
          role,
          isActive,
          signal: controller.signal,
        });
        setUsers(result.items);
        setTotalUsers(result.total);
        setTotalPages(result.totalPages);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to load users.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    queueMicrotask(() => {
      if (!controller.signal.aborted) void loadUsers();
    });
    return () => controller.abort();
  }, [page, search, role, isActive, reloadKey]);

  function applyFilters(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  }

  async function toggleUserActive(user) {
    const userId = getId(user);
    const nextIsActive = !user.isActive;
    if (
      !nextIsActive &&
      !window.confirm(`Lock the account for "${user.email}"?`)
    ) {
      return;
    }

    setBusyUserId(userId);
    setError("");
    setNotice("");
    try {
      const response = await setUserActive(userId, nextIsActive);
      setUsers((current) =>
        current.map((item) =>
          String(getId(item)) === String(userId) ? response.data : item,
        ),
      );
      setNotice(response.message || "Account status updated.");
    } catch (requestError) {
      setError(requestError.message || "Unable to update account status.");
    } finally {
      setBusyUserId("");
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <ErrorMessage onRetry={() => setReloadKey((current) => current + 1)}>
          {error}
        </ErrorMessage>
      )}
      {notice && (
        <p className="rounded-xl bg-green-50 p-4 text-green-700" role="status">
          {notice}
        </p>
      )}

      <form
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 xl:grid-cols-4"
        onSubmit={applyFilters}
      >
        <label className="text-sm font-semibold xl:col-span-2">
          Search users
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Name or email"
            value={searchDraft}
          />
        </label>
        <label className="text-sm font-semibold">
          Role
          <select
            className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"
            onChange={(event) => {
              setPage(1);
              setRole(event.target.value);
            }}
            value={role}
          >
            <option value="">All roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Account status
          <select
            className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"
            onChange={(event) => {
              setPage(1);
              setIsActive(event.target.value);
            }}
            value={isActive}
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Locked</option>
          </select>
        </label>
        <button
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 sm:col-span-2 xl:col-span-4 xl:justify-self-start"
          disabled={loading}
          type="submit"
        >
          Apply filters
        </button>
      </form>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold">Users</h2>
          {!loading && (
            <p className="mt-1 text-sm text-slate-500">
              {totalUsers} account{totalUsers === 1 ? "" : "s"}
            </p>
          )}
        </div>
        {loading ? (
          <p className="p-6 text-slate-600">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="p-6 text-slate-500">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const userId = getId(user);
                  return (
                    <tr key={userId}>
                      <td className="px-5 py-4 font-semibold">
                        {user.fullName || user.name || "Unnamed user"}
                      </td>
                      <td className="px-5 py-4">{user.email || "—"}</td>
                      <td className="px-5 py-4">{user.phone || "—"}</td>
                      <td className="px-5 py-4 capitalize">{user.role || "user"}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            user.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {user.isActive ? "Active" : "Locked"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          className={`rounded-lg border px-3 py-2 font-semibold disabled:opacity-60 ${
                            user.isActive
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                          disabled={busyUserId === userId || !userId}
                          onClick={() => void toggleUserActive(user)}
                          type="button"
                        >
                          {busyUserId === userId
                            ? "Updating..."
                            : user.isActive
                              ? "Lock account"
                              : "Unlock account"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-center justify-end gap-3">
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => current - 1)}
          type="button"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </span>
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((current) => current + 1)}
          type="button"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function formatAuditTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("vi-VN");
}

function getAuditActor(actor) {
  if (!actor) return "Guest / Not signed in";
  if (typeof actor === "string") return actor;
  const name = actor.fullName || actor.name;
  const email = actor.email;
  if (name && email) return `${name} (${email})`;
  return name || email || actor._id || actor.id || "Unknown";
}

function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    action: "",
    status: "",
    targetType: "",
    actor: "",
  });
  const [draftFilters, setDraftFilters] = useState(filters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLogs() {
      setLoading(true);
      setError("");
      try {
        const result = await getAuditLogs({
          ...filters,
          page,
          limit: 30,
          signal: controller.signal,
        });
        setLogs(result.items);
        setTotalPages(result.totalPages);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to load audit logs.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    queueMicrotask(() => {
      if (!controller.signal.aborted) void loadLogs();
    });
    return () => controller.abort();
  }, [filters, page, reloadKey]);

  function handleFilterSubmit(event) {
    event.preventDefault();
    setPage(1);
    setFilters({
      action: draftFilters.action.trim(),
      status: draftFilters.status,
      targetType: draftFilters.targetType.trim(),
      actor: draftFilters.actor.trim(),
    });
  }

  function clearFilters() {
    const emptyFilters = { action: "", status: "", targetType: "", actor: "" };
    setDraftFilters(emptyFilters);
    setFilters(emptyFilters);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {error && (
        <ErrorMessage onRetry={() => setReloadKey((current) => current + 1)}>
          {error}
        </ErrorMessage>
      )}

      <form
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 xl:grid-cols-4"
        onSubmit={handleFilterSubmit}
      >
        <label className="text-sm font-semibold">
          Action
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                action: event.target.value,
              }))
            }
            placeholder="e.g. product.create"
            value={draftFilters.action}
          />
        </label>
        <label className="text-sm font-semibold">
          Status
          <select
            className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                status: event.target.value,
              }))
            }
            value={draftFilters.status}
          >
            <option value="">All statuses</option>
            <option value="success">Success</option>
            <option value="fail">Failed</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Target type
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                targetType: event.target.value,
              }))
            }
            placeholder="e.g. Product"
            value={draftFilters.targetType}
          />
        </label>
        <label className="text-sm font-semibold">
          Actor
          <input
            className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                actor: event.target.value,
              }))
            }
            placeholder="User ID or email"
            value={draftFilters.actor}
          />
        </label>
        <div className="flex flex-wrap gap-3 sm:col-span-2 xl:col-span-4">
          <button
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            disabled={loading}
            type="submit"
          >
            Apply filters
          </button>
          <button
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            onClick={clearFilters}
            type="button"
          >
            Clear
          </button>
        </div>
      </form>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-8 text-slate-600">Loading audit logs...</p>
        ) : error ? (
          <p className="p-8 text-sm text-slate-500">
            Audit log records could not be displayed.
          </p>
        ) : logs.length === 0 ? (
          <p className="p-8 text-slate-600">No matching audit logs.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-4">Time</th>
                  <th className="px-5 py-4">Actor</th>
                  <th className="px-5 py-4">Action</th>
                  <th className="px-5 py-4">Target</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">IP</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log, index) => {
                  const logId = getId(log) || `${log.createdAt}-${index}`;
                  const succeeded = log.status === "success";
                  return (
                    <tr key={logId}>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatAuditTimestamp(log.createdAt)}
                      </td>
                      <td className="max-w-56 px-5 py-4">
                        <span className="block truncate" title={getAuditActor(log.actor)}>
                          {getAuditActor(log.actor)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <code className="rounded bg-slate-100 px-2 py-1 text-xs">
                          {log.action || "—"}
                        </code>
                      </td>
                      <td className="px-5 py-4">
                        {log.targetType || "—"}
                        {log.targetId ? ` #${log.targetId}` : ""}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            succeeded
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {log.status || "unknown"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{log.ip || "—"}</td>
                      <td className="max-w-80 px-5 py-4">
                        <code className="block whitespace-pre-wrap break-all text-xs text-slate-600">
                          {JSON.stringify(log.meta || {})}
                        </code>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-center justify-end gap-3">
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => current - 1)}
          type="button"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </span>
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((current) => current + 1)}
          type="button"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [statusDrafts, setStatusDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getOrders({ page, limit: 10, status: statusFilter });
      setOrders(result.items);
      setTotalPages(result.totalPages);
    } catch (requestError) {
      setError(requestError.message || "Unable to load admin orders.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    queueMicrotask(() => void loadOrders());
  }, [loadOrders]);

  async function handleStatusUpdate(orderId) {
    const status =
      statusDrafts[orderId] ||
      orders.find((order) => String(getId(order)) === String(orderId))?.status;
    if (!status) return;

    setBusyOrderId(orderId);
    setError("");
    setNotice("");
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((order) =>
          String(getId(order)) === String(orderId) ? updated : order,
        ),
      );
      setStatusDrafts((current) => ({ ...current, [orderId]: updated.status }));
      setNotice("Order status updated.");
    } catch (requestError) {
      setError(requestError.message || "Unable to update order status.");
      setStatusDrafts((current) => {
        const next = { ...current };
        delete next[orderId];
        return next;
      });
    } finally {
      setBusyOrderId("");
    }
  }

  return (
    <div className="space-y-6">
      {error && <ErrorMessage onRetry={() => void loadOrders()}>{error}</ErrorMessage>}
      {notice && (
        <p className="rounded-xl bg-green-50 p-4 text-green-700" role="status">
          {notice}
        </p>
      )}
      <label className="text-sm font-semibold">
        Filter by status
        <select
          className="ml-3 rounded-xl border border-slate-300 bg-white px-3 py-2"
          onChange={(event) => {
            setPage(1);
            setStatusFilter(event.target.value);
          }}
          value={statusFilter}
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-8 text-slate-600">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="p-8 text-slate-600">No matching orders.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const orderId = getId(order);
                  const currentStatus = order.status || "pending";
                  const selectedStatus = statusDrafts[orderId] || currentStatus;
                  const statuses = ORDER_STATUSES.includes(currentStatus)
                    ? ORDER_STATUSES
                    : [currentStatus, ...ORDER_STATUSES];
                  return (
                    <tr key={orderId}>
                      <td className="px-5 py-4">
                        <Link
                          className="font-semibold text-red-600 hover:underline"
                          to={`/pages/order-status?orderId=${encodeURIComponent(orderId)}`}
                        >
                          {order.orderNumber || orderId}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        {order.shipping?.fullName ||
                          order.user?.fullName ||
                          order.user?.email ||
                          "—"}
                      </td>
                      <td className="px-5 py-4 font-semibold">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-5 py-4 capitalize">{currentStatus}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`New status for ${orderId}`}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-2"
                            onChange={(event) =>
                              setStatusDrafts((current) => ({
                                ...current,
                                [orderId]: event.target.value,
                              }))
                            }
                            value={selectedStatus}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <button
                            className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
                            disabled={
                              busyOrderId === orderId ||
                              selectedStatus === currentStatus
                            }
                            onClick={() => void handleStatusUpdate(orderId)}
                            type="button"
                          >
                            {busyOrderId === orderId ? "Saving" : "Save"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="flex items-center justify-end gap-3">
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => current - 1)}
          type="button"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </span>
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((current) => current + 1)}
          type="button"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function AdminPage() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [authorized, setAuthorized] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    document.title = "DiecastZone - Admin";
    let active = true;

    async function verifyAdmin() {
      try {
        if (!localStorage.getItem("diecastzone_token")) {
          throw new Error("Please sign in with an administrator account.");
        }
        const user = await getCurrentUser();
        if (user.role !== "admin") {
          throw new Error("Administrator access is required.");
        }
        if (active) {
          setAuthorized(true);
          setAuthError("");
        }
      } catch (requestError) {
        if (active) {
          setAuthorized(false);
          setAuthError(requestError.message || "Unable to verify admin access.");
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    void verifyAdmin();
    return () => {
      active = false;
    };
  }, []);

  const currentSection =
    SECTIONS.find((section) => section.id === activeSection) || SECTIONS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-600">
            DiecastZone management
          </p>
          <h1 className="mt-2 text-3xl font-black uppercase">Admin Panel</h1>
        </div>

        {authLoading ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
            Verifying administrator access...
          </p>
        ) : !authorized ? (
          <section className="rounded-2xl border border-red-200 bg-white p-6">
            <p className="text-red-700" role="alert">
              {authError}
            </p>
            <Link
              className="mt-4 inline-block font-semibold text-red-600 underline"
              to="/pages/LoginRegister"
            >
              Sign in
            </Link>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
            <nav
              aria-label="Admin sections"
              className="flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:h-fit lg:flex-col"
            >
              {SECTIONS.map((section) => (
                <button
                  aria-current={
                    activeSection === section.id ? "page" : undefined
                  }
                  className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                    activeSection === section.id
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-red-300 hover:text-red-600"
                  }`}
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  type="button"
                >
                  {section.label}
                </button>
              ))}
            </nav>

            <section className="min-w-0">
              <div className="mb-5">
                <h2 className="text-2xl font-black">{currentSection.label}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your store {currentSection.label.toLowerCase()}.
                </p>
              </div>
              {activeSection === "dashboard" && <AdminDashboard />}
              {activeSection === "categories" && <AdminCategories />}
              {activeSection === "products" && <AdminProducts />}
              {activeSection === "users" && <AdminUsers />}
              {activeSection === "orders" && <AdminOrders />}
              {activeSection === "audit-logs" && <AdminAuditLogs />}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminPage;
