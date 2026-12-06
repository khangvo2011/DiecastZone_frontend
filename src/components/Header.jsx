import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../services/catalogApi.js";
import { formatPrice } from "../utils/catalog.js";
import { getCart } from "../utils/cart.js";
import BrandMark from "./BrandMark.jsx";

const navigation = [
  { label: "Home", to: "/pages/home" },
  { label: "Products", to: "/pages/product" },
  { label: "About", to: "/pages/about" },
];

function Header() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [cart, setCart] = useState([]);
  const [cartError, setCartError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function refreshUser() {
      if (!localStorage.getItem("diecastzone_token")) {
        if (active) {
          setUser(null);
          setAuthError("");
          setAuthLoading(false);
        }
        return;
      }

      setAuthLoading(true);
      try {
        const currentUser = await getCurrentUser();
        if (active) {
          setUser(currentUser);
          setAuthError("");
        }
      } catch (error) {
        if (active) {
          setUser(null);
          setAuthError(error.message || "Unable to verify your account.");
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    void refreshUser();
    window.addEventListener("storage", refreshUser);
    window.addEventListener("diecastzone-auth-updated", refreshUser);

    return () => {
      active = false;
      window.removeEventListener("storage", refreshUser);
      window.removeEventListener("diecastzone-auth-updated", refreshUser);
    };
  }, []);

  useEffect(() => {
    function refreshCart() {
      try {
        setCart(getCart());
        setCartError("");
      } catch (error) {
        setCartError(error.message || "Unable to read your cart.");
      }
    }

    refreshCart();
    window.addEventListener("storage", refreshCart);
    window.addEventListener("diecastzone-cart-updated", refreshCart);
    return () => {
      window.removeEventListener("storage", refreshCart);
      window.removeEventListener("diecastzone-cart-updated", refreshCart);
    };
  }, []);

  function handleLogout() {
    logoutUser();
    setUser(null);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }

  const itemCount = cart.reduce(
    (total, item) => total + Number(item.quantity),
    0,
  );
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * Number(item.quantity),
    0,
  );
  const isAdmin = user?.role === "admin";
  const cartPreview = cart.slice(0, 3);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          aria-label="DiecastZone home"
          className="flex shrink-0 items-center gap-3"
          onClick={() => setMobileMenuOpen(false)}
          to="/pages/home"
        >
          <BrandMark />
          <span>
            <span className="block text-xs font-semibold uppercase tracking-[0.3em] text-red-600">
              Diecast
            </span>
            <span className="block text-lg font-extrabold uppercase tracking-tight text-slate-900">
              Zone
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-700 lg:flex"
        >
          {navigation.map((item) => (
            <Link
              className="transition hover:text-red-600"
              key={item.to}
              to={item.to}
            >
              {item.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              className="font-semibold text-red-600 hover:text-red-700"
              to="/pages/admin1"
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="group relative">
            <Link
              aria-label={`Cart, ${itemCount} items`}
              className="flex items-center gap-2 rounded-full border border-slate-300 px-3 py-2 text-sm font-medium transition hover:border-red-600 hover:text-red-600 sm:px-4"
              to="/pages/cart"
            >
              <span>Cart</span>
              {itemCount > 0 && (
                <span className="min-w-5 rounded-full bg-red-600 px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            <div className="invisible absolute right-0 top-full z-50 w-80 translate-y-2 pt-2 opacity-0 transition duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <section
                aria-label="Cart preview"
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl"
              >
                <h2 className="font-bold">Your cart</h2>
                {cartError ? (
                  <p className="mt-3 text-sm text-red-600" role="alert">
                    {cartError}
                  </p>
                ) : cart.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Your cart is empty.
                  </p>
                ) : (
                  <>
                    <ul className="mt-3 divide-y divide-slate-100">
                      {cartPreview.map((item) => (
                        <li
                          className="flex items-center gap-3 py-3"
                          key={item.productId}
                        >
                          {item.image ? (
                            <img
                              alt=""
                              className="h-12 w-12 rounded-lg bg-slate-100 object-contain p-1"
                              src={item.image}
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-400"
                            >
                              DZ
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">
                              {item.name}
                            </span>
                            <span className="block text-xs text-slate-500">
                              Qty {item.quantity} · {formatPrice(item.price)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    {cart.length > cartPreview.length && (
                      <p className="text-xs text-slate-500">
                        And {cart.length - cartPreview.length} more{" "}
                        {cart.length - cartPreview.length === 1
                          ? "item"
                          : "items"}
                      </p>
                    )}
                    <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm font-bold">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                  </>
                )}
                <Link
                  className="mt-4 block rounded-xl bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-red-700"
                  to="/pages/cart"
                >
                  View cart
                </Link>
              </section>
            </div>
          </div>

          {user ? (
            <div className="relative">
              <button
                aria-expanded={userMenuOpen}
                aria-label="User account menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-red-600 hover:text-red-600"
                onClick={() => setUserMenuOpen((open) => !open)}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="19"
                  viewBox="0 0 24 24"
                  width="19"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20 21a8 8 0 0 0-16 0"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <circle
                    cx="12"
                    cy="7"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {user.fullName || user.name || user.email || "Account"}
                    </p>
                    <p className="mt-1 text-xs text-green-600">
                      Signed in{isAdmin ? " · Admin" : ""}
                    </p>
                  </div>
                  <div className="p-2">
                    <Link
                      className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                      onClick={() => setUserMenuOpen(false)}
                      to="/pages/order-status"
                    >
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        onClick={() => setUserMenuOpen(false)}
                        to="/pages/admin1"
                      >
                        Admin
                      </Link>
                    )}
                    <button
                      className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      onClick={handleLogout}
                      type="button"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            !authLoading && (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-red-600"
                  to="/pages/LoginRegister"
                >
                  Login
                </Link>
                <Link
                  className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                  to="/pages/LoginRegister"
                  state={{ activeTab: "register" }}
                >
                  Register
                </Link>
              </div>
            )
          )}

          <button
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="rounded-full border border-slate-300 p-2 text-slate-700 lg:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            {mobileMenuOpen ? "×" : "☰"}
          </button>
        </div>
      </div>

      {authError && (
        <p className="mx-auto max-w-7xl px-4 pb-2 text-xs text-red-600 sm:px-6 lg:px-8" role="status">
          {authError}
        </p>
      )}

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map((item) => (
              <Link
                className="py-2 hover:text-red-600"
                key={item.to}
                onClick={() => setMobileMenuOpen(false)}
                to={item.to}
              >
                {item.label}
              </Link>
            ))}
            {user && (
              <Link
                className="py-2 hover:text-red-600"
                onClick={() => setMobileMenuOpen(false)}
                to="/pages/order-status"
              >
                My Orders
              </Link>
            )}
            {isAdmin && (
              <Link
                className="py-2 font-semibold text-red-600"
                onClick={() => setMobileMenuOpen(false)}
                to="/pages/admin1"
              >
                Admin
              </Link>
            )}
            <Link
              className="py-2 hover:text-red-600"
              onClick={() => setMobileMenuOpen(false)}
              to="/pages/cart"
            >
              Cart{itemCount > 0 ? ` (${itemCount})` : ""}
            </Link>
            {!user && !authLoading && (
              <div className="flex gap-4 border-t border-slate-100 pt-2">
                <Link
                  className="py-2 font-semibold hover:text-red-600"
                  onClick={() => setMobileMenuOpen(false)}
                  to="/pages/LoginRegister"
                >
                  Login
                </Link>
                <Link
                  className="py-2 font-semibold text-red-600"
                  onClick={() => setMobileMenuOpen(false)}
                  state={{ activeTab: "register" }}
                  to="/pages/LoginRegister"
                >
                  Register
                </Link>
              </div>
            )}
            {authError && (
              <p className="py-2 text-xs text-red-600" role="status">
                {authError}
              </p>
            )}
            {user && (
              <button
                className="py-2 text-left font-semibold text-red-600"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;
