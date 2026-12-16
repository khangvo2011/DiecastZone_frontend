import { useState } from "react";
import { Link } from "react-router-dom";
import ModelPreview from "./ModelPreview.jsx";
import {
  formatPrice,
  getCategoryName,
  getItemId,
  getProductImage,
} from "../utils/catalog.js";
import { addToCart } from "../utils/cart.js";

function ProductCard({
  product,
  categories = [],
}) {
  const [cartMessage, setCartMessage] = useState("");
  const id = getItemId(product);
  const name = product?.name || "Unnamed model";
  const image = getProductImage(product);
  const detailUrl = id
    ? `/pages/productDetail?id=${encodeURIComponent(id)}`
    : "/pages/productDetail";
  const isOutOfStock =
    product?.status === "out_of_stock" ||
    Number(product?.stock ?? product?.quantity) === 0;

  function handleAddToCart() {
    try {
      addToCart(product);
      setCartMessage("Added to your cart.");
    } catch (error) {
      setCartMessage(error.message || "Unable to add this product to your cart.");
    }
  }

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link aria-label={`View ${name}`} to={detailUrl}>
        {image ? (
          <div className="aspect-square overflow-hidden bg-slate-100">
            <img
              alt={name}
              className="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105"
              loading="lazy"
              src={image}
            />
          </div>
        ) : (
          <ModelPreview
            className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 p-8 transition duration-500 group-hover:scale-[1.02]"
            name={name}
          />
        )}
      </Link>

      <div className="min-h-[125px] p-5">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
          {getCategoryName(product, categories)}
        </p>
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900">
          <Link to={detailUrl}>
          {name}
          </Link>
        </h3>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-lg font-black text-red-600">
            {formatPrice(product?.price)}
          </p>
          <button
            aria-label={`Add ${name} to cart`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white transition hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            title={isOutOfStock ? "Out of stock" : "Add to cart"}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
              <path d="M14 8v5m-2.5-2.5h5" />
            </svg>
          </button>
        </div>
        {cartMessage && (
          <p className="mt-2 text-xs text-slate-600" role="status">
            {cartMessage}
          </p>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
