import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import ModelPreview from "../components/ModelPreview.jsx";
import CatalogState from "../components/CatalogState.jsx";
import { getProduct, getProducts } from "../services/catalogApi.js";
import {
  formatPrice,
  getCategoryName,
  getProductImage,
} from "../utils/catalog.js";
import { addToCart } from "../utils/cart.js";

function ProductDetailPage() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("id");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    document.title = "DiecastZone - Product Detail";
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const loadProduct = async () => {
      setLoading(true);
      setError("");

      try {
        const result = productId
          ? await getProduct(productId, { signal: controller.signal })
          : (await getProducts({ signal: controller.signal }))[0];
        if (!result) throw new Error("No products are available.");
        setProduct(result);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to load this product.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadProduct();
    return () => controller.abort();
  }, [productId, retryCount]);

  const image = getProductImage(product);
  const productName = product?.name || "";
  const isOutOfStock =
    product?.status === "out_of_stock" ||
    Number(product?.stock ?? product?.quantity) === 0;

  return (
    <>
      <style key="0">{"\n      .material-symbols-outlined {\n        font-variation-settings:\n          \"FILL\" 0,\n          \"wght\" 400,\n          \"GRAD\" 0,\n          \"opsz\" 24;\n      }\n\n      .material-symbols-outlined.filled {\n        font-variation-settings:\n          \"FILL\" 1,\n          \"wght\" 400,\n          \"GRAD\" 0,\n          \"opsz\" 24;\n      }\n    "}</style>
      <div className={"bg-surface text-on-surface font-body-md text-body-md antialiased"}>
        <Header />
        <div className={"fixed inset-y-0 left-0 w-80 bg-surface-white border-r-4 border-ink-black flex flex-col h-full p-base z-[60] transform -translate-x-full transition-transform duration-300 ease-in-out"} id={"nav-drawer"}>
      <div className={"flex justify-between items-center mb-6 px-4 pt-4"}>
        <h2 className={"font-headline-md text-headline-md text-ink-black"}>
          COLLECTIONS
        </h2>

        <button className={"text-ink-black hover:text-primary focus:outline-none"} id={"close-drawer"}>
          <span className={"material-symbols-outlined"}>close</span>
        </button>
      </div>

      <nav className={"flex flex-col gap-2 font-label-md text-label-md"}>
        <a className={"flex items-center gap-3 px-4 py-3 text-ink-black hover:bg-secondary-container transition-all"} href={"#"}>
          <span className={"material-symbols-outlined"}>
            precision_manufacturing
          </span>
          Lego Technic
        </a>

        <a className={"flex items-center gap-3 px-4 py-3 text-ink-black hover:bg-secondary-container transition-all"} href={"#"}>
          <span className={"material-symbols-outlined"}>rocket_launch</span>
          Star Wars
        </a>

        <a className={"flex items-center gap-3 px-4 py-3 text-ink-black hover:bg-secondary-container transition-all"} href={"#"}>
          <span className={"material-symbols-outlined"}>directions_car</span>
          Speed Champions
        </a>

        <a className={"flex items-center gap-3 px-4 py-3 text-ink-black hover:bg-secondary-container transition-all"} href={"#"}>
          <span className={"material-symbols-outlined"}>directions_car</span>
          Cars
        </a>

        <a className={"flex items-center gap-3 px-4 py-3 bg-primary text-on-primary font-bold rounded-DEFAULT"} href={"#"}>
          <span className={"material-symbols-outlined"}>motorcycle</span>
          Motorcycles
        </a>
      </nav>
    </div><div className={"fixed inset-0 bg-ink-black/50 z-[55] hidden opacity-0 transition-opacity duration-300"} id={"drawer-overlay"}></div><main className={"max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop py-8 pb-24"}>
      

      <nav aria-label={"Breadcrumb"} className={"flex text-secondary font-label-sm text-label-sm mb-6"}>
        <ol className={"inline-flex items-center space-x-1 md:space-x-2"}>
          <li>
            <Link className={"hover:text-primary transition-colors"} to="/pages/home">
              Home
            </Link>
          </li>

          <li>
            <div className={"flex items-center"}>
              <span className={"material-symbols-outlined text-[16px] mx-1"}>
                chevron_right
              </span>

              <Link className={"hover:text-primary transition-colors"} to="/pages/product">
                All Product
              </Link>
            </div>
          </li>

          <li aria-current={"page"}>
            <div className={"flex items-center"}>
              <span className={"material-symbols-outlined text-[16px] mx-1"}>
                chevron_right
              </span>

              <span className={"text-ink-black font-semibold"}> Product Detail </span>
            </div>
          </li>
        </ol>
      </nav>

      

      {loading && (
        <CatalogState
          className="mb-16"
          message="Loading product details..."
          title="Loading product"
        />
      )}
      {!loading && error && (
        <CatalogState
          className="mb-16"
          message={error}
          onRetry={() => setRetryCount((count) => count + 1)}
          title="Product could not be loaded"
        />
      )}
      {!loading && !error && product && (
      <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter mb-16"}>
        

        <div className={"lg:col-span-7 flex flex-col gap-4"}>
          <div className={"relative bg-surface-white border border-surface-container-high rounded-DEFAULT overflow-hidden group aspect-[4/3] md:aspect-[16/9]"}>
            {image ? (
              <img
                alt={productName}
                className="h-full min-h-[320px] w-full object-contain p-8 md:min-h-[480px]"
                src={image}
              />
            ) : (
              <ModelPreview
                className="h-full min-h-[320px] w-full bg-gradient-to-br from-orange-100 via-slate-100 to-slate-300 md:min-h-[480px]"
                name={productName}
              />
            )}
          </div>
        </div>

        

        <div className={"lg:col-span-5 flex flex-col pt-4 md:pt-0"}>
          <div className={"flex flex-col gap-6 sticky top-28"}>
            <div>
              <h1 id={"product-title"} className={"font-display-lg text-headline-lg-mobile md:text-headline-lg text-ink-black mb-2 uppercase tracking-tight"}>
                {productName}
              </h1>

              <p id={"product-brand"} className={"font-label-md text-label-md text-secondary tracking-widest uppercase"}>
                {getCategoryName(product)}
              </p>
            </div>

            <div className={"flex items-end gap-3"}>
              <span id={"product-price"} className={"font-headline-lg text-[36px] font-bold text-primary leading-none"}>
                {formatPrice(product.price)}
              </span>
            </div>

            <div className={"w-full h-px bg-surface-container-high"}></div>

            <p id={"product-description"} className={"font-body-lg text-body-lg text-on-surface-variant"}>
              {product.description || "A precision scale model, carefully selected for collectors."}
            </p>

            <div className={"flex flex-col gap-4 mt-4"}>
              <div className={"flex items-center justify-between p-4 border border-surface-container-high rounded-DEFAULT bg-surface-white"}>
                <span className={"font-label-md text-label-md font-semibold text-ink-black"}>
                  Availability
                </span>

                <div className={"flex items-center gap-2 text-primary-container"}>
                  <span className={"material-symbols-outlined text-[18px] filled"}>
                    check_circle
                  </span>

                  <span id={"product-stock"} className={"font-label-sm text-label-sm uppercase font-bold"}>
                    {isOutOfStock ? "Out of stock" : "In stock"}
                  </span>
                </div>
              </div>

              <button
                id={"add-to-cart"}
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  try {
                    addToCart(product);
                    setCartMessage("Added to your cart.");
                  } catch (cartError) {
                    setCartMessage(cartError.message);
                  }
                }}
                className={"w-full bg-primary hover:bg-surface-tint text-surface-white font-label-md text-label-md h-14 rounded-DEFAULT transition-colors duration-200 uppercase tracking-widest flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"}
              >
                <span className={"material-symbols-outlined"}> shopping_cart </span>

                Add to Collection
              </button>
              {cartMessage && (
                <p className="text-sm text-slate-600" role="status">
                  {cartMessage}
                </p>
              )}

              <button id={"add-to-wishlist"} className={"w-full border-2 border-ink-black text-ink-black hover:bg-surface-container h-14 rounded-DEFAULT transition-colors duration-200 font-label-md text-label-md uppercase tracking-widest focus:outline-none"}>
                Save to Wishlist
              </button>
            </div>

            <div className={"grid grid-cols-2 gap-4 mt-6"}>
              <div className={"flex items-center gap-3 text-secondary"}>
                <span className={"material-symbols-outlined"}> local_shipping </span>

                <span className={"font-label-sm text-label-sm uppercase"}>
                  Fast Shipping
                </span>
              </div>

              <div className={"flex items-center gap-3 text-secondary"}>
                <span className={"material-symbols-outlined"}>verified</span>

                <span className={"font-label-sm text-label-sm uppercase"}>
                  Verified Product
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      

      <section className={"mt-24 border-t-2 border-ink-black pt-12"}>
        <h2 className={"font-headline-md text-headline-md text-ink-black uppercase tracking-tight mb-8"}>
          Technical Specifications
        </h2>

        <div className={"bg-surface-white border border-surface-container-high rounded-DEFAULT overflow-hidden"}>
          <table className={"w-full text-left border-collapse"}><tbody className={"font-body-md text-body-md text-on-surface"}><tr className={"border-b border-surface-container-high hover:bg-surface-container-low transition-colors"}><th className={"py-4 px-6 font-label-sm text-label-sm text-secondary uppercase w-1/3"}>
                  Scale
                </th><td id={"product-scale"} className={"py-4 px-6 font-label-md text-label-md text-ink-black"}>
                  {product?.scale || "—"}
                </td></tr><tr className={"border-b border-surface-container-high hover:bg-surface-container-low transition-colors bg-surface-bright"}><th className={"py-4 px-6 font-label-sm text-label-sm text-secondary uppercase w-1/3"}>
                  Manufacturer
                </th><td id={"product-manufacturer"} className={"py-4 px-6 font-bold text-ink-black"}>
                  {product?.manufacturer || product?.brand || "—"}
                </td></tr><tr className={"border-b border-surface-container-high hover:bg-surface-container-low transition-colors"}><th className={"py-4 px-6 font-label-sm text-label-sm text-secondary uppercase w-1/3"}>
                  Material
                </th><td id={"product-material"} className={"py-4 px-6 text-ink-black"}>
                  {product?.material || "—"}
                </td></tr><tr className={"border-b border-surface-container-high hover:bg-surface-container-low transition-colors bg-surface-bright"}><th className={"py-4 px-6 font-label-sm text-label-sm text-secondary uppercase w-1/3"}>
                  Dimensions
                </th><td id={"product-dimensions"} className={"py-4 px-6 font-label-md text-label-md text-ink-black"}>
                  {product?.dimensions || "—"}
                </td></tr><tr className={"hover:bg-surface-container-low transition-colors"}><th className={"py-4 px-6 font-label-sm text-label-sm text-secondary uppercase w-1/3"}>
                  Features
                </th><td id={"product-features"} className={"py-4 px-6 text-ink-black"}>
                  {product?.features || "—"}
                </td></tr></tbody></table>
        </div>
      </section>
    </main><footer className={"bg-ink-black text-surface-white border-t-4 border-primary w-full py-12 px-margin-desktop grid grid-cols-1 md:grid-cols-2 gap-gutter mt-20"}>
      <div className={"flex flex-col gap-4"}>
        <div className={"font-label-md text-label-md text-primary tracking-widest uppercase mb-2"}>
          DIECAST ZONE
        </div>

        <p className={"text-secondary-fixed-dim text-sm max-w-md"}>
          The premier destination for high-fidelity diecast models. Engineered
          for collectors who demand precision and authenticity.
        </p>

        <div className={"mt-auto pt-8 text-xs text-secondary"}>
          © 2024 DIECAST ZONE. ENGINEERED FOR COLLECTORS.
        </div>
      </div>

      <div className={"grid grid-cols-2 gap-8 md:justify-items-end"}>
        <nav className={"flex flex-col gap-3"}>
          <span className={"font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-2"}>
            Information
          </span>

          <Link className={"text-secondary-fixed-dim hover:text-surface-white transition-colors"} to="/pages/about">
            About Us
          </Link>

          <a className={"text-secondary-fixed-dim hover:text-surface-white transition-colors"} href={"#"}>
            Shipping Policy
          </a>

          <a className={"text-secondary-fixed-dim hover:text-surface-white transition-colors"} href={"#"}>
            Technical Specs
          </a>
        </nav>

        <nav className={"flex flex-col gap-3"}>
          <span className={"font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-2"}>
            Support
          </span>

          <a className={"text-secondary-fixed-dim hover:text-surface-white transition-colors"} href={"#"}>
            Contact Support
          </a>

          <a className={"text-secondary-fixed-dim hover:text-surface-white transition-colors"} href={"#"}>
            Returns
          </a>
        </nav>
      </div>
    </footer>
      </div>
    </>
  );
}

export default ProductDetailPage;
