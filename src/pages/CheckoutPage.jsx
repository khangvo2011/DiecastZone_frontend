import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import {
  createOrder,
  getCurrentUser,
  logoutUser,
} from "../services/catalogApi.js";
import { formatPrice } from "../utils/catalog.js";
import { getCart, saveCart } from "../utils/cart.js";

function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "DiecastZone | Checkout";
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        setCart(getCart());
      } catch (cartError) {
        setError(cartError.message);
      }

      if (!localStorage.getItem("diecastzone_token")) {
        setAuthLoading(false);
        return;
      }
      getCurrentUser()
        .then((currentUser) => {
          if (active) setUser(currentUser);
        })
        .catch((authError) => {
          if (!active) return;
          setError(authError.message || "Unable to verify your account.");
          logoutUser();
        })
        .finally(() => {
          if (active) setAuthLoading(false);
        });
    });
    return () => {
      active = false;
    };
  }, []);

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0,
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!user) {
      setError("Sign in before placing your order.");
      return;
    }
    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const address = [
      formData.get("address"),
      formData.get("city"),
      formData.get("postalCode"),
    ]
      .map((part) => String(part || "").trim())
      .filter(Boolean)
      .join(", ");

    setSubmitting(true);
    try {
      const order = await createOrder({
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
        })),
        shipping: {
          fullName: formData.get("fullName"),
          phone: formData.get("phone"),
          address,
        },
        paymentMethod: formData.get("paymentMethod"),
      });
      saveCart([]);
      const orderId = order._id || order.id;
      navigate(
        orderId
          ? `/pages/order-status?orderId=${encodeURIComponent(orderId)}`
          : "/pages/order-status",
      );
    } catch (orderError) {
      setError(orderError.message || "Unable to place your order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-600">
          Checkout
        </p>
        <h1 className="mt-2 text-4xl font-black uppercase tracking-tight">
          Shipping information
        </h1>

        {error && (
          <div
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
            role="alert"
          >
            {error}
            {!user && (
              <Link
                className="ml-2 font-bold underline"
                to="/pages/LoginRegister"
              >
                Sign in
              </Link>
            )}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <form
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            onSubmit={handleSubmit}
          >
            {[
              ["fullName", "Full name", "text", user?.fullName || ""],
              ["phone", "Phone number", "tel", user?.phone || ""],
              ["address", "Delivery address", "text", ""],
              ["city", "City / Province", "text", ""],
              ["postalCode", "Postal code (optional)", "text", ""],
            ].map(([name, label, type, defaultValue]) => (
              <div key={name}>
                <label
                  className="mb-2 block text-sm font-semibold text-slate-700"
                  htmlFor={name}
                >
                  {label}
                </label>
                <input
                  autoComplete={
                    name === "fullName"
                      ? "name"
                      : name === "phone"
                        ? "tel"
                        : "off"
                  }
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  defaultValue={defaultValue}
                  id={name}
                  name={name}
                  required={!["postalCode"].includes(name)}
                  type={type}
                />
              </div>
            ))}

            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-slate-700">
                Payment method
              </legend>
              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
                <input
                  defaultChecked
                  name="paymentMethod"
                  type="radio"
                  value="cod"
                />
                <span>Cash on Delivery</span>
              </label>
              <label className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
                <input name="paymentMethod" type="radio" value="bank_transfer" />
                <span>Bank Transfer</span>
              </label>
            </fieldset>

            <button
              className="w-full rounded-full bg-red-600 px-6 py-4 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting || authLoading || cart.length === 0}
              type="submit"
            >
              {submitting ? "Placing order..." : "Place order"}
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Order summary
            </h2>
            {cart.length === 0 ? (
              <div className="mt-6">
                <p className="text-sm text-slate-500">Your cart is empty.</p>
                <Link
                  className="mt-3 inline-block font-semibold text-red-600 hover:text-red-700"
                  to="/pages/product"
                >
                  Browse products
                </Link>
              </div>
            ) : (
              <ul className="mt-6 space-y-4 border-b border-slate-200 pb-6">
                {cart.map((item) => (
                  <li
                    className="flex justify-between gap-4 text-sm"
                    key={item.productId}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <strong>
                      {formatPrice(Number(item.price) * Number(item.quantity))}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex justify-between text-lg font-bold">
              <span>Subtotal</span>
              <span className="text-red-600">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Final product prices and stock availability are validated by the
              server when the order is submitted.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default CheckoutPage;
