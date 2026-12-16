import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import ProductCard from "../components/ProductCard.jsx";
import CatalogState from "../components/CatalogState.jsx";
import useCategories from "../hooks/useCategories.js";
import useProducts from "../hooks/useProducts.js";
import { getCategoryId, getItemId } from "../utils/catalog.js";

function ProductsPage() {
  const { data: products, loading, error, reload } = useProducts();
  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useCategories();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      if (selectedCategory === "all") return true;
      const categoryId = getCategoryId(product.category || product.categoryId);
      const categoryById = categories.find(
        (category) => String(getItemId(category)) === String(categoryId),
      );
      const categoryName =
        typeof product.category === "object"
          ? product.category?.name
          : categoryById?.name || product.category;
      return (
        String(categoryId) === String(selectedCategory) ||
        String(categoryName).toLowerCase() ===
          String(selectedCategory).toLowerCase()
      );
    });

    return filtered.sort((first, second) => {
      if (sortOrder === "price-asc") {
        return Number(first.price) - Number(second.price);
      }
      if (sortOrder === "price-desc") {
        return Number(second.price) - Number(first.price);
      }
      return new Date(second.createdAt || second.createAt || 0) -
        new Date(first.createdAt || first.createAt || 0);
    });
  }, [categories, products, selectedCategory, sortOrder]);

  useEffect(() => {
    document.title = "DiecastZone - Danh sách sản phẩm";
  }, []);

  return (
    <>
      <style key="0">{"\n      body {\n        min-height: 100dvh;\n        font-family: \"Hanken Grotesk\", sans-serif;\n      }\n      .material-symbols-outlined {\n        font-family: \"Material Symbols Outlined\";\n        font-weight: normal;\n        font-style: normal;\n        font-size: 24px;\n        line-height: 1;\n        letter-spacing: normal;\n        text-transform: none;\n        display: inline-block;\n        white-space: nowrap;\n        word-wrap: normal;\n        direction: ltr;\n        -webkit-font-smoothing: antialiased;\n      }\n      .no-scrollbar::-webkit-scrollbar {\n        display: none;\n      }\n      .no-scrollbar {\n        -ms-overflow-style: none;\n        scrollbar-width: none;\n      }\n    "}</style>
      <div className={"bg-background text-on-background min-h-screen flex flex-col"}>
        <Header />
        <main className={"flex-grow pb-16 px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto w-full"}>
      
      <div className={"mb-8"}>
        <div className={"flex overflow-x-auto pb-2 gap-3 no-scrollbar"}>
          <button aria-pressed={selectedCategory === "all"} onClick={() => setSelectedCategory("all")} data-category={"all"} className={`category-filter flex-shrink-0 px-6 py-2 font-label-md uppercase border transition-colors ${selectedCategory === "all" ? "bg-primary text-white border-primary" : "bg-white text-ink-black border-ink-black hover:border-primary hover:text-primary"}`}>
            ALL
          </button>
          {categories.map((category) => {
            const categoryId = getItemId(category);
            const active =
              String(selectedCategory) === String(categoryId) ||
              String(selectedCategory) === String(category.name);
            return (
              <button
                key={categoryId || category.name}
                aria-pressed={active}
                className={`category-filter flex-shrink-0 border px-6 py-2 font-label-md uppercase transition-colors ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-ink-black bg-white text-ink-black hover:border-primary hover:text-primary"
                }`}
                onClick={() => setSelectedCategory(categoryId || category.name)}
                type="button"
              >
                {category.name}
              </button>
            );
          })}
          {categoriesLoading && (
            <span className="self-center text-sm text-slate-500">
              Loading categories...
            </span>
          )}
          {categoriesError && (
            <button
              className="self-center text-sm font-semibold text-red-600 hover:text-red-700"
              onClick={reloadCategories}
              type="button"
            >
              Could not load categories — retry
            </button>
          )}
        </div>
      </div>
      
      <div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-surface-dim pb-4"}>
        <h1 className={"text-2xl md:text-3xl font-bold text-ink-black"}>
          Product Categories
        </h1>
        <div className={"flex items-center gap-2"}>
          <label className={"font-label-md text-on-surface-variant"} htmlFor={"sort"}>
            Filter:
          </label>
          <div className={"relative"}>
            <select id={"sort"} value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className={"appearance-none bg-white border border-ink-black rounded py-2 pl-3 pr-10 text-sm text-ink-black focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"}>
              <option value={"newest"}>Newest</option>
              <option value={"price-asc"}>Price: Low to High</option>
              <option value={"price-desc"}>Price: High to Low</option>
            </select>
            <span className={"material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-ink-black"} style={{ "fontSize": "20px" }}>
              expand_more
            </span>
          </div>
        </div>
      </div>
      
      <div className={"grid grid-cols-2 md:grid-cols-4 gap-x-gutter gap-y-8"}>
        {loading && (
          <CatalogState
            className="min-h-96"
            message="Loading products..."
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
        {!loading && !error && visibleProducts.length === 0 && (
          <CatalogState
            message="Try another category or check back later."
            title="No products found"
          />
        )}
        {!loading &&
          !error &&
          visibleProducts.map((product) => (
            <ProductCard
              categories={categories}
              key={product._id || product.id}
              product={product}
            />
          ))}
      </div>
    </main><footer className={"w-full py-12 px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-2 gap-gutter bg-ink-black border-t-4 border-primary mt-auto"}>
      <div className={"flex flex-col gap-4"}>
        <div className={"font-label-md text-primary"}>DIECAST ZONE</div>
        <div className={"text-sm text-white"}>
          © 2024 DIECAST ZONE. ENGINEERED FOR COLLECTORS.
        </div>
      </div>
      <div className={"flex flex-col sm:flex-row gap-6 md:justify-end items-start text-sm"}>
        <Link className={"text-slate-400 hover:text-white transition-colors"} to="/pages/about">
          About Us
        </Link>
        <a className={"text-slate-400 hover:text-white transition-colors"} href={"#"}>
          Shipping Policy
        </a>
        <a className={"text-slate-400 hover:text-white transition-colors"} href={"#"}>
          Technical Specs
        </a>
        <a className={"text-slate-400 hover:text-white transition-colors"} href={"#"}>
          Contact Support
        </a>
      </div>
    </footer>
      </div>
    </>
  );
}

export default ProductsPage;
