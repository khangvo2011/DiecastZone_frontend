import { Link } from "react-router-dom";
import ModelPreview from "./ModelPreview.jsx";
import {
  formatPrice,
  getCategoryName,
  getItemId,
  getProductImage,
} from "../utils/catalog.js";

function ProductCard({
  product,
  categories = [],
}) {
  const id = getItemId(product);
  const name = product?.name || "Unnamed model";
  const image = getProductImage(product);
  const detailUrl = id
    ? `/pages/productDetail.html?id=${encodeURIComponent(id)}`
    : "/pages/productDetail.html";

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

      <div className="relative min-h-[125px] p-5 pr-20">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
          {getCategoryName(product, categories)}
        </p>
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900">
          <Link to={detailUrl}>
          {name}
          </Link>
        </h3>
        <p className="mt-3 text-lg font-black text-red-600">
          {formatPrice(product?.price)}
        </p>
      </div>
    </article>
  );
}

export default ProductCard;
