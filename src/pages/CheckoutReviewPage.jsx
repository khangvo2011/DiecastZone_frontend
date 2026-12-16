import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";

function CheckoutReviewPage() {
  useEffect(() => {
    document.title = "DiecastZone | Review Order";
  }, []);

  return (
    <>
      
      <div className={"bg-[#f7f7f5] text-slate-900"}>
        <Header />
        <main className={"mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"}>
      <div className={"mb-10"}>
        <p className={"text-xs font-semibold uppercase tracking-[0.3em] text-red-600"}>
          Checkout
        </p>
        <h2 className={"mt-2 text-3xl font-black uppercase tracking-tight sm:text-4xl"}>
          Review your order
        </h2>
        <p className={"mt-3 text-slate-600"}>
          Check your shipping information and products before placing your
          order.
        </p>
      </div>
      <div id={"review-content"} className={"grid gap-8 lg:grid-cols-[1fr_400px]"}>
        <div className={"space-y-6"}>
          
          <section className={"rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <div className={"mb-6 flex items-center justify-between"}>
              <div>
                <p className={"text-xs font-semibold uppercase tracking-[0.25em] text-red-600"}>
                  01
                </p>
                <h3 className={"mt-1 text-xl font-bold"}>Shipping information</h3>
              </div>
              <Link to="/pages/checkout" className={"text-sm font-semibold text-red-600 hover:text-red-500"}>
                Edit
              </Link>
            </div>
            <div className={"grid gap-5 sm:grid-cols-2"}>
              <div>
                <p className={"text-xs font-semibold uppercase tracking-wide text-slate-500"}>
                  Full name
                </p>
                <p id={"review-name"} className={"mt-1 font-semibold text-slate-900"}>
                  —
                </p>
              </div>
              <div>
                <p className={"text-xs font-semibold uppercase tracking-wide text-slate-500"}>
                  Phone
                </p>
                <p id={"review-phone"} className={"mt-1 font-semibold text-slate-900"}>
                  —
                </p>
              </div>
              <div className={"sm:col-span-2"}>
                <p className={"text-xs font-semibold uppercase tracking-wide text-slate-500"}>
                  Address
                </p>
                <p id={"review-address"} className={"mt-1 font-semibold text-slate-900"}>
                  —
                </p>
              </div>
              <div>
                <p className={"text-xs font-semibold uppercase tracking-wide text-slate-500"}>
                  City / Province
                </p>
                <p id={"review-city"} className={"mt-1 font-semibold text-slate-900"}>
                  —
                </p>
              </div>
              <div>
                <p className={"text-xs font-semibold uppercase tracking-wide text-slate-500"}>
                  Postal code
                </p>
                <p id={"review-postal-code"} className={"mt-1 font-semibold text-slate-900"}>
                  —
                </p>
              </div>
              <div className={"sm:col-span-2"}>
                <p className={"text-xs font-semibold uppercase tracking-wide text-slate-500"}>
                  Note
                </p>
                <p id={"review-note"} className={"mt-1 font-semibold text-slate-900"}>
                  No note
                </p>
              </div>
            </div>
          </section>
          
          <section className={"rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <div className={"mb-6"}>
              <p className={"text-xs font-semibold uppercase tracking-[0.25em] text-red-600"}>
                02
              </p>
              <h3 className={"mt-1 text-xl font-bold"}>Products</h3>
            </div>
            <div className={"space-y-5"}>
              <p className="text-sm text-slate-500">Your selected models will appear here.</p>
            </div>
          </section>
          
          <section className={"rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <div className={"mb-6"}>
              <p className={"text-xs font-semibold uppercase tracking-[0.25em] text-red-600"}>
                03
              </p>
              <h3 className={"mt-1 text-xl font-bold"}>Payment method</h3>
            </div>
            <label className={"flex cursor-pointer items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-4"}>
              <input type={"radio"} name={"payment-method"} defaultValue={"cod"} className={"h-4 w-4 accent-red-600"} />
              <div>
                <p className={"font-bold text-slate-900"}>Cash on Delivery</p>
                <p className={"mt-1 text-sm text-slate-500"}>
                  Pay when your order arrives.
                </p>
              </div>
            </label>
            <label className={"mt-3 flex cursor-pointer items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300"}>
              <input type={"radio"} name={"payment-method"} defaultValue={"bank_transfer"} className={"h-4 w-4 accent-red-600"} />
              <div>
                <p className={"font-bold text-slate-900"}>Bank Transfer</p>
                <p className={"mt-1 text-sm text-slate-500"}>
                  Transfer payment after placing the order.
                </p>
              </div>
            </label>
          </section>
        </div>
        
        <aside className={"h-fit lg:sticky lg:top-6"}>
          <section className={"rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"}>
            <p className={"text-xs font-semibold uppercase tracking-[0.25em] text-red-600"}>
              Order summary
            </p>
            <h3 className={"mt-2 text-2xl font-black uppercase"}>Your order</h3>
            <div className={"my-6 border-t border-slate-200"}></div>
            <div className={"space-y-4 text-sm"}>
              <div className={"flex items-center justify-between"}>
                <span className={"text-slate-500"}> Subtotal </span>
                <span id={"review-subtotal"} className={"font-semibold text-slate-900"}>
                  0₫
                </span>
              </div>
              <div className={"flex items-center justify-between"}>
                <span className={"text-slate-500"}> Shipping </span>
                <span className={"font-semibold text-slate-900"}>
                  Calculated later
                </span>
              </div>
            </div>
            <div className={"my-6 border-t border-slate-200"}></div>
            <div className={"flex items-center justify-between"}>
              <span className={"text-lg font-bold"}> Total </span>
              <span id={"review-total"} className={"text-2xl font-black text-red-600"}>
                0₫
              </span>
            </div>
            <Link
              id="place-order-button"
              to="/pages/checkout"
              className="mt-6 block w-full rounded-full bg-red-600 px-6 py-4 text-center text-sm font-bold uppercase tracking-wide text-white transition hover:bg-red-500"
            >
              Continue checkout
            </Link>
            <p className={"mt-4 text-center text-xs leading-5 text-slate-500"}>
              By placing your order, you confirm that the information above is
              correct.
            </p>
          </section>
        </aside>
      </div>
      
      <div id={"review-error"} className={"hidden rounded-3xl border border-red-200 bg-red-50 p-8 text-center"}>
        <h3 className={"text-xl font-bold text-red-700"}>
          Unable to load your order
        </h3>
        <p className={"mt-2 text-sm text-red-600"}>
          Your checkout information could not be found.
        </p>
        <Link to="/pages/cart" className={"mt-6 inline-block rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-500"}>
          Return to cart
        </Link>
      </div>
    </main><footer className={"border-t border-slate-200 bg-white"}>
      <div className={"mx-auto max-w-7xl px-4 py-8 text-center text-sm text-slate-500 sm:px-6 lg:px-8"}>
        © 2026 DiecastZone. All rights reserved.
      </div>
    </footer>
      </div>
    </>
  );
}

export default CheckoutReviewPage;
