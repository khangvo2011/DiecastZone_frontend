const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://diecastzone-backend.onrender.com"
).replace(/\/+$/, "");

async function getJson(path, signal) {
  const token = localStorage.getItem("diecastzone_token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return readResponse(response);
}

async function sendJson(path, method, payload, authenticated = false) {
  const token = authenticated
    ? localStorage.getItem("diecastzone_token")
    : null;
  const headers = {};
  if (payload !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
  });
  return readResponse(response);
}

async function readResponse(response) {
  const responseText = await response.text();
  let body;

  try {
    body = responseText ? JSON.parse(responseText) : null;
  } catch {
    throw new Error("The API returned an invalid JSON response.");
  }

  if (!response.ok || body?.success === false) {
    throw new Error(
      body?.message || `Request failed (${response.status} ${response.statusText})`,
    );
  }

  return body;
}

function getCollection(body, resource) {
  const items = Array.isArray(body)
    ? body
    : Array.isArray(body?.data)
      ? body.data
      : body?.items || body?.data?.items;
  if (!Array.isArray(items)) {
    throw new Error(`The ${resource} response did not contain a list.`);
  }
  return items;
}

async function sendFormData(path, method, payload) {
  const token = localStorage.getItem("diecastzone_token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: payload,
  });
  return readResponse(response);
}

export async function getProducts({ signal } = {}) {
  return getCollection(await getJson("/products", signal), "products");
}

export async function getCategories({ signal } = {}) {
  return getCollection(await getJson("/categories", signal), "categories");
}

export async function getProduct(id, { signal } = {}) {
  const body = await getJson(`/products/${encodeURIComponent(id)}`, signal);
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The product response did not contain a product.");
  }
  return body.data;
}

export async function createProduct(payload) {
  return sendFormData("/products", "POST", payload);
}

export async function updateProduct(id, payload) {
  return sendFormData(`/products/${encodeURIComponent(id)}`, "PUT", payload);
}

export async function deleteProduct(id) {
  return sendJson(`/products/${encodeURIComponent(id)}`, "DELETE", undefined, true);
}

export async function createCategory(payload) {
  return sendJson("/categories", "POST", payload, true);
}

export async function updateCategory(id, payload) {
  return sendJson(
    `/categories/${encodeURIComponent(id)}`,
    "PUT",
    payload,
    true,
  );
}

export async function deleteCategory(id) {
  return sendJson(
    `/categories/${encodeURIComponent(id)}`,
    "DELETE",
    undefined,
    true,
  );
}

export async function registerUser(payload) {
  return sendJson("/auth/register", "POST", payload);
}

export async function loginUser(payload) {
  const body = await sendJson("/auth/login", "POST", payload);
  const token = body?.token || body?.data?.token;
  if (typeof token !== "string" || !token) {
    throw new Error("The login response did not contain an access token.");
  }
  localStorage.setItem("diecastzone_token", token);
  window.dispatchEvent(new Event("diecastzone-auth-updated"));
  return body;
}

export async function getCurrentUser() {
  const body = await getJson("/auth/me");
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The profile response did not contain a user.");
  }
  return body.data;
}

export function logoutUser() {
  localStorage.removeItem("diecastzone_token");
  window.dispatchEvent(new Event("diecastzone-auth-updated"));
}

export async function createOrder(payload) {
  const body = await sendJson("/orders", "POST", payload, true);
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The order response did not contain an order.");
  }
  return body.data;
}

export async function getMyOrders() {
  const body = await getJson("/orders/mine");
  if (!Array.isArray(body?.data)) {
    throw new Error("The order response did not contain a list.");
  }
  return body.data;
}

export async function getOrder(id) {
  const body = await getJson(`/orders/${encodeURIComponent(id)}`);
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The order response did not contain an order.");
  }
  return body.data;
}

export async function cancelOrder(id) {
  const body = await sendJson(
    `/orders/${encodeURIComponent(id)}/cancel`,
    "PATCH",
    undefined,
    true,
  );
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The cancellation response did not contain an order.");
  }
  return body.data;
}

export async function getOrders({ page = 1, limit = 10, status = "" } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.set("status", status);
  const body = await getJson(`/orders?${params.toString()}`);
  if (!Array.isArray(body?.data?.items)) {
    throw new Error("The admin order response did not contain a page of orders.");
  }
  return {
    items: body.data.items,
    totalPages: Number(body.data.totalPages) || 1,
  };
}

export async function getAuditLogs({
  page = 1,
  limit = 30,
  action = "",
  status = "",
  targetType = "",
  actor = "",
  signal,
} = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (action.trim()) params.set("action", action.trim());
  if (status) params.set("status", status);
  if (targetType.trim()) params.set("targetType", targetType.trim());
  if (actor.trim()) params.set("actor", actor.trim());

  const body = await getJson(`/admin/audit-logs?${params.toString()}`, signal);
  const result = body?.data && typeof body.data === "object" ? body.data : body;
  if (!Array.isArray(result?.items)) {
    throw new Error("The audit log response did not contain a page of logs.");
  }

  return {
    items: result.items,
    totalPages: Number(result.totalPages) || 1,
  };
}

export async function getAdminUsers({
  page = 1,
  limit = 20,
  search = "",
  role = "",
  isActive = "",
  signal,
} = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search.trim()) params.set("search", search.trim());
  if (role) params.set("role", role);
  if (isActive !== "") params.set("isActive", isActive);

  const body = await getJson(`/admin/users?${params.toString()}`, signal);
  if (!Array.isArray(body?.items)) {
    throw new Error("The admin user response did not contain a list.");
  }

  return {
    items: body.items,
    total: Number(body.total) || 0,
    totalPages: Number(body.totalPages) || 1,
  };
}

export async function setUserActive(id, isActive) {
  const body = await sendJson(
    `/admin/users/${encodeURIComponent(id)}/active`,
    "PATCH",
    { isActive },
    true,
  );
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The account status response did not contain a user.");
  }
  return body;
}

export async function updateOrderStatus(id, status) {
  const body = await sendJson(
    `/orders/${encodeURIComponent(id)}/status`,
    "PATCH",
    { status },
    true,
  );
  if (!body?.data || typeof body.data !== "object") {
    throw new Error("The status response did not contain an order.");
  }
  return body.data;
}
