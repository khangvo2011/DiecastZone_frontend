import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import { formatPrice } from "../utils/catalog.js";
import { getCart, saveCart } from "../utils/cart.js";

function CartPage() {
  const [cart, setCart] = useState([]);
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    document.title = "DiecastZone - Shopping Cart";
    const refreshCart = () => {
      try {
        setCart(getCart());
        setCartError("");
      } catch (error) {
        setCartError(error.message);
      }
    };
    let active = true;
    queueMicrotask(() => {
      if (active) refreshCart();
    });
    window.addEventListener("diecastzone-cart-updated", refreshCart);
    return () => {
      active = false;
      window.removeEventListener("diecastzone-cart-updated", refreshCart);
    };
  }, []);

  function updateQuantity(productId, quantity) {
    const nextCart =
      quantity > 0
        ? cart.map((item) =>
            String(item.productId) === String(productId)
              ? { ...item, quantity }
              : item,
          )
        : cart.filter((item) => String(item.productId) !== String(productId));
    saveCart(nextCart);
    setCart(nextCart);
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0,
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black uppercase tracking-tight">
          Shopping cart
        </h1>
        <p className="mt-2 text-slate-600">
          Review your selected models before checkout.
        </p>

        {cartError && (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-700" role="alert">
            {cartError}
          </p>
        )}

        {cart.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-12 text-center">
            <h2 className="text-xl font-bold">Your cart is empty</h2>
            <Link
              to="/pages/product"
              className="mt-5 inline-block rounded-full bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
            >
              Browse products
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {cart.map((item) => (
                <article
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                  key={item.productId}
                >
                  {item.image && (
                    <img
                      alt={item.name}
                      className="h-20 w-20 rounded-xl bg-slate-100 object-contain p-2"
                      src={item.image}
                    />
                  )}
                  <div className="min-w-40 flex-1">
                    <h2 className="font-bold">{item.name}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      aria-label={`Decrease ${item.name} quantity`}
                      className="h-9 w-9 rounded-full border border-slate-300"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      type="button"
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center">{item.quantity}</span>
                    <button
                      aria-label={`Increase ${item.name} quantity`}
                      className="h-9 w-9 rounded-full border border-slate-300"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      type="button"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-sm font-semibold text-red-600 hover:text-red-700"
                    onClick={() => updateQuantity(item.productId, 0)}
                    type="button"
                  >
                    Remove
                  </button>
                </article>
              ))}
            </section>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-black uppercase">Order summary</h2>
              <div className="mt-6 flex justify-between border-t border-slate-200 pt-5">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <Link
                to="/pages/checkout"
                className="mt-6 block rounded-full bg-red-600 px-6 py-4 text-center text-sm font-bold uppercase text-white hover:bg-red-700"
              >
                Proceed to checkout
              </Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default CartPage;
