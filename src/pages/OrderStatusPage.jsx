import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import {
  cancelOrder,
  getCurrentUser,
  getMyOrders,
  getOrder,
  logoutUser,
} from "../services/catalogApi.js";
import { formatPrice } from "../utils/catalog.js";

function getOrderId(order) {
  return order?._id || order?.id || "";
}

function OrderStatusPage() {
  const [searchParams] = useSearchParams();
  const requestedOrderId = searchParams.get("orderId");
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyOrderId, setBusyOrderId] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!localStorage.getItem("diecastzone_token")) {
        throw new Error("Please sign in to view your orders.");
      }
      await getCurrentUser();
      if (requestedOrderId) {
        setSelectedOrder(await getOrder(requestedOrderId));
        setOrders([]);
      } else {
        setSelectedOrder(null);
        setOrders(await getMyOrders());
      }
    } catch (requestError) {
      if (requestError.message?.includes("401")) logoutUser();
      setError(requestError.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }, [requestedOrderId]);

  useEffect(() => {
    document.title = "DiecastZone | My Orders";
    queueMicrotask(() => void loadOrders());
  }, [loadOrders]);

  async function handleCancel(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      const updatedOrder = await cancelOrder(orderId);
      setOrders((current) =>
        current.map((order) =>
          String(getOrderId(order)) === String(orderId) ? updatedOrder : order,
        ),
      );
      if (String(getOrderId(selectedOrder)) === String(orderId)) {
        setSelectedOrder(updatedOrder);
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to cancel this order.");
    } finally {
      setBusyOrderId("");
    }
  }

  function renderOrder(order) {
    const orderId = getOrderId(order);
    const items = Array.isArray(order.items) ? order.items : [];
    return (
      <article
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        key={orderId}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Order
            </p>
            <h2 className="mt-1 break-all font-bold">
              {order.orderNumber || orderId}
            </h2>
          </div>
          <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold capitalize text-red-700">
            {order.status || "pending"}
          </span>
        </div>

        <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
          {items.map((item, index) => {
            const product =
              typeof item.productId === "object" ? item.productId : null;
            return (
              <li
                className="flex justify-between gap-4"
                key={item._id || product?._id || index}
              >
                <span>
                  {product?.name || item.name || `Product ${index + 1}`} ×{" "}
                  {item.quantity}
                </span>
                <span>
                  {formatPrice(
                    Number(item.unitPrice || item.price || 0) *
                      Number(item.quantity || 1),
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <strong>Total: {formatPrice(order.total)}</strong>
          {orderId && (
            <Link
              className="text-sm font-semibold text-red-600 hover:text-red-700"
              to={`/pages/order-status?orderId=${encodeURIComponent(orderId)}`}
            >
              View details
            </Link>
          )}
        </div>
        {order.status === "pending" && orderId && (
          <button
            className="mt-4 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
            disabled={busyOrderId === orderId}
            onClick={() => handleCancel(orderId)}
            type="button"
          >
            {busyOrderId === orderId ? "Cancelling..." : "Cancel order"}
          </button>
        )}
      </article>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-600">
          DiecastZone
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
          My Orders
        </h1>
        <p className="mt-3 max-w-2xl text-slate-500">
          View your order history, payment information, shipping details and
          order status.
        </p>

        {error && (
          <div
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700"
            role="alert"
          >
            <p>{error}</p>
            {!localStorage.getItem("diecastzone_token") && (
              <Link
                className="mt-3 inline-block font-bold underline"
                to="/pages/LoginRegister"
              >
                Sign in
              </Link>
            )}
            <button
              className="ml-4 font-semibold underline"
              onClick={() => void loadOrders()}
              type="button"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <p className="mt-8 rounded-2xl bg-white p-8 text-slate-600">
            Loading orders...
          </p>
        ) : selectedOrder ? (
          <section className="mt-8">
            <Link
              className="mb-4 inline-block text-sm font-semibold text-red-600"
              to="/pages/order-status"
            >
              ← All orders
            </Link>
            {renderOrder(selectedOrder)}
            {selectedOrder.shipping && (
              <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-bold">Shipping details</h2>
                <p className="mt-2">{selectedOrder.shipping.fullName}</p>
                <p>{selectedOrder.shipping.phone}</p>
                <p>{selectedOrder.shipping.address}</p>
              </section>
            )}
          </section>
        ) : orders.length > 0 ? (
          <section className="mt-8 space-y-4">{orders.map(renderOrder)}</section>
        ) : !error ? (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-black">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-md text-slate-500">
              Your orders will appear here after you complete checkout.
            </p>
            <Link
              to="/pages/product"
              className="mt-7 inline-flex rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              Start shopping
            </Link>
          </section>
        ) : null}
      </main>
    </div>
  );
}

export default OrderStatusPage;
