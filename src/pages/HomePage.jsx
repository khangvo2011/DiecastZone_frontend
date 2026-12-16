import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import ProductCard from "../components/ProductCard.jsx";
import CatalogState from "../components/CatalogState.jsx";
import useProducts from "../hooks/useProducts.js";

function HomePage() {
  const { data: products, loading, error, reload } = useProducts();

  useEffect(() => {
    document.title = "DiecastZone | Home";
  }, []);

  return (
    <>
      
      <div className={"bg-[#f7f7f5] text-slate-900"}>
        <Header />
        <main>
      

      <section className={"bg-[#111827] text-white"}>
        <div className={"mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24"}>
          

          <div className={"flex flex-col justify-center"}>
            <span className={"mb-4 inline-block w-fit rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-red-200"}>
              New collection
            </span>

            <h2 className={"text-4xl font-black uppercase leading-tight tracking-tight sm:text-5xl lg:text-6xl"}>
              Build your dream garage
            </h2>

            <p className={"mt-6 max-w-xl text-base text-slate-300 sm:text-lg"}>
              Discover premium diecast models from legendary brands,
              collector-grade finishes, and rare editions for true enthusiasts.
            </p>

            <div className={"mt-8 flex flex-wrap gap-4"}>
              <Link to="/pages/product" className={"rounded-full bg-red-600 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-red-500"}>
                Shop now
              </Link>

              <Link to="/pages/about" className={"rounded-full border border-white/30 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:border-white hover:bg-white/5"}>
                Explore more
              </Link>
            </div>
          </div>

          

          <div className={"relative"}>
            <div className={"rounded-[2rem] border border-white/10 bg-gradient-to-br from-red-900 via-slate-900 to-slate-800 p-4 shadow-2xl shadow-red-950/40"}>
              <div className={"rounded-[1.5rem] bg-slate-950/60 p-4"}>
                <div className={"h-[420px] rounded-[1.25rem] bg-[radial-gradient(circle_at_top,_rgba(239,68,68,0.35),_transparent_35%),linear-gradient(135deg,#111827,#1f2937,#111827)]"}></div>
              </div>
            </div>

            

            <div className={"absolute -bottom-5 left-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"}>
              <p className={"text-xs font-semibold uppercase tracking-[0.25em] text-slate-500"}>
                Featured
              </p>

              <p className={"mt-2 text-2xl font-black text-slate-900"}>McLaren F1</p>

              <p className={"text-sm text-slate-600"}>Limited 1:18 collection</p>
            </div>
          </div>
        </div>
      </section>

      

      <section className={"mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"}>
        

        <div className={"mb-8 flex items-end justify-between gap-4"}>
          <div>
            <p className={"text-xs font-semibold uppercase tracking-[0.3em] text-red-600"}>
              Latest arrivals
            </p>

            <h3 className={"mt-2 text-3xl font-black uppercase tracking-tight"}>
              New in stock
            </h3>
          </div>

          <Link to="/pages/product" className={"text-sm font-semibold uppercase tracking-wide text-slate-700 hover:text-red-600"}>
            View all →
          </Link>
        </div>

        

        

        <div className={"grid gap-6 md:grid-cols-2 xl:grid-cols-4"}>
          {loading && (
            <CatalogState
              className="min-h-48"
              message="Loading the latest models..."
              title="Loading products"
            />
          )}
          {!loading && error && (
            <CatalogState
              message={error}
              onRetry={reload}
              title="Products could not be loaded"
            />
          )}
          {!loading && !error && products.length === 0 && (
            <CatalogState
              message="There are no products to display yet."
              title="No products found"
            />
          )}
          {!loading &&
            !error &&
            products.slice(0, 4).map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
        </div>
      </section>

      

      <section className={"bg-slate-900 py-16 text-white"}>
        <div className={"mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
          <div className={"mb-10 text-center"}>
            <p className={"text-xs font-semibold uppercase tracking-[0.3em] text-red-300"}>
              Why choose us
            </p>

            <h3 className={"mt-3 text-3xl font-black uppercase tracking-tight"}>
              Collector trusted
            </h3>
          </div>

          <div className={"grid gap-6 md:grid-cols-3"}>
            

            <div className={"rounded-3xl border border-white/10 bg-white/5 p-6"}>
              <div className={"mb-4 text-3xl text-red-400"}>◎</div>

              <h4 className={"mb-2 text-xl font-bold"}>Authentic detail</h4>

              <p className={"text-slate-300"}>
                Meticulously selected scale models with premium finishing and
                realistic design.
              </p>
            </div>

            

            <div className={"rounded-3xl border border-white/10 bg-white/5 p-6"}>
              <div className={"mb-4 text-3xl text-red-400"}>⚡</div>

              <h4 className={"mb-2 text-xl font-bold"}>Fast shipping</h4>

              <p className={"text-slate-300"}>
                Delivered safely and quickly to collectors across the country.
              </p>
            </div>

            

            <div className={"rounded-3xl border border-white/10 bg-white/5 p-6"}>
              <div className={"mb-4 text-3xl text-red-400"}>★</div>

              <h4 className={"mb-2 text-xl font-bold"}>Rare finds</h4>

              <p className={"text-slate-300"}>
                Exclusive production runs and limited models for serious
                collectors.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main><footer className={"border-t border-slate-200 bg-white"}>
      <div className={"mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8"}>
        <p>© 2026 DiecastZone. All rights reserved.</p>

        <div className={"flex gap-6"}>
          <Link to="/pages/about" className={"hover:text-red-600"}> About </Link>

          <Link to="/pages/product" className={"hover:text-red-600"}> Products </Link>

          <Link to="/pages/cart" className={"hover:text-red-600"}> Cart </Link>
        </div>
      </div>
    </footer>
      </div>
    </>
  );
}

export default HomePage;
