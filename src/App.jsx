import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const CartPage = lazy(() => import("./pages/CartPage.jsx"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage.jsx"));
const CheckoutReviewPage = lazy(() =>
  import("./pages/CheckoutReviewPage.jsx"),
);
const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const OrderStatusPage = lazy(() => import("./pages/OrderStatusPage.jsx"));
const ProductDetailPage = lazy(() =>
  import("./pages/ProductDetailPage.jsx"),
);
const ProductsPage = lazy(() => import("./pages/ProductsPage.jsx"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/pages/home" replace />}
          />
          <Route
            path="/home"
            element={<Navigate to="/pages/home" replace />}
          />
          <Route path="/pages/home" element={<HomePage />} />
          <Route path="/pages/product" element={<ProductsPage />} />
          <Route
            path="/pages/productDetail"
            element={<ProductDetailPage />}
          />
          <Route path="/pages/about" element={<AboutPage />} />
          <Route path="/pages/LoginRegister" element={<LoginPage />} />
          <Route path="/pages/admin1" element={<AdminPage />} />
          <Route path="/pages/cart" element={<CartPage />} />
          <Route path="/pages/checkout" element={<CheckoutPage />} />
          <Route
            path="/pages/checkout-review"
            element={<CheckoutReviewPage />}
          />
          <Route path="/pages/order-status" element={<OrderStatusPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
