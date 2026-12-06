const CART_KEY = "diecastzone_cart";

export function getCart() {
  const stored = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  if (!Array.isArray(stored)) {
    throw new Error("The saved cart data is invalid.");
  }
  return stored.map((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      !item.productId ||
      !Number.isFinite(Number(item.quantity)) ||
      Number(item.quantity) < 1
    ) {
      throw new Error("The saved cart contains an invalid item.");
    }
    return {
      ...item,
      price: Number(item.price) || 0,
      quantity: Number(item.quantity),
    };
  });
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("diecastzone-cart-updated"));
}

export function addToCart(product) {
  const productId = product?._id || product?.id;
  if (!productId) throw new Error("This product does not have an ID.");

  const cart = getCart();
  const existing = cart.find((item) => String(item.productId) === String(productId));
  if (existing) {
    existing.quantity = Number(existing.quantity) + 1;
  } else {
    cart.push({
      productId,
      name: product.name || "Unnamed model",
      price: Number(product.price) || 0,
      image: product.image || product.imageUrl || product.image_url || "",
      quantity: 1,
    });
  }
  saveCart(cart);
}
