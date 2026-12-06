export function getItemId(item) {
  return item?._id || item?.id || item?.slug || "";
}

export function getCategoryId(category) {
  return typeof category === "object" && category !== null
    ? getItemId(category)
    : category || "";
}

export function getCategoryName(product, categories = []) {
  const productCategory = product?.category;
  if (typeof productCategory === "object" && productCategory !== null) {
    return productCategory.name || "Uncategorized";
  }

  const categoryId = productCategory || product?.categoryId;
  const matchedCategory = categories.find(
    (category) => String(getItemId(category)) === String(categoryId),
  );
  return matchedCategory?.name || categoryId || "Uncategorized";
}

export function getProductImage(product) {
  return (
    product?.image ||
    product?.images ||
    product?.image_url ||
    product?.imageUrl ||
    ""
  );
}

export function formatPrice(price) {
  const value = Number(price);
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}
