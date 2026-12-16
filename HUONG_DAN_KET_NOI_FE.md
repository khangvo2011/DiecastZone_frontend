# HƯỚNG DẪN TÍCH HỢP FRONTEND (REACT) VỚI BACKEND SHOP API
> *Tài liệu toàn diện hướng dẫn lập trình viên Frontend (React 18 / Vite / React Router DOM v6) cách kết nối API, cấu hình Interceptor, quản lý Token JWT, giỏ hàng LocalStorage, bộ lọc URL SearchParams và xử lý trọn vẹn nghiệp vụ từ Buổi 6 đến Buổi 10.*

---

## MỤC LỤC
1. [Cấu Hình Kết Nối & HTTP Client Chuẩn Hoá (Axios / Fetch)](#1-cấu-hình-kết-nối--http-client-chuẩn-hoá)
2. [Quản Lý Xác Thực & Phân Quyền (AuthContext & Route Guards - Buổi 8)](#2-quản-lý-xác-thực--phân-quyền-buổi-8)
3. [Danh Sách Sản Phẩm, Tìm Kiếm, Phân Trang & Bộ Lọc (Products - Buổi 6, 7 & 10)](#3-danh-sách-sản-phẩm-tìm-kiếm-phân-trang--bộ-lọc-buổi-6-7--10)
4. [Quản Lý Giỏ Hàng Phía Trình Duyệt (CartContext & LocalStorage - Buổi 9)](#4-quản-lý-giỏ-hàng-phía-trình-duyệt-buổi-9)
5. [Quy Trình Đặt Hàng & Quản Lý Đơn Hàng (Checkout & Order Lifecycle - Buổi 9)](#5-quy-trình-đặt-hàng--quản-lý-đơn-hàng-buổi-9)
6. [Quản Trị Viên (Admin CRUD Sản Phẩm, Upload Ảnh Cloudinary & Quản Lý Đơn)](#6-quản-trị-viên-admin-crud-upload-ảnh--quản-lý-đơn)
7. [Bảng Tra Cứu Tổng Hợp Các Endpoint API (API Cheat Sheet)](#7-bảng-tra-cứu-tổng-hợp-các-endpoint-api)

---

## 1. CẤU HÌNH KẾT NỐI & HTTP CLIENT CHUẨN HOÁ

### 1.1. Cấu hình biến môi trường (`.env` tại thư mục gốc Frontend)
Tạo file `.env` trong dự án React (Vite):
```env
VITE_API_URL=http://localhost:3000
```

### 1.2. Tạo Module HTTP Client (`src/services/api.js`)
Sử dụng `axios` (hoặc `fetch`) để tự động gắn Token và xử lý tập trung lỗi `401 Unauthorized`:

```javascript
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. Request Interceptor: Tự động đính kèm Bearer Token nếu có
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor: Đón bắt lỗi tập trung (401, 403, 400, 500)
api.interceptors.response.use(
  (response) => response.data, // Chỉ lấy data từ response { success, data, ... }
  (error) => {
    const status = error.response ? error.response.status : null;
    const message = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại';

    // Token hết hạn hoặc không hợp lệ -> Tự động đăng xuất
    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
      }
    }

    // Ném lỗi để component try/catch hiển thị thông báo
    return Promise.reject(new Error(message));
  }
);

export default api;
```

---

## 2. QUẢN LÝ XÁC THỰC & PHÂN QUYỀN (BUỔI 8)

Backend quy định rõ:
* Đăng ký: `POST /auth/register` (Role luôn là `user`, không để lộ mật khẩu).
* Đăng nhập: `POST /auth/login` (Trả về `token` và thông tin `user`).
* Thông tin hiện tại: `GET /auth/me` (Cần Bearer Token).

### 2.1. Tạo Context Quản Lý Đăng Nhập (`src/contexts/AuthContext.jsx`)
```jsx
// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  // Khi tải lại trang (F5): Xác minh lại token với backend
  useEffect(() => {
    const verifyToken = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    verifyToken();
  }, [token]);

  // Đăng nhập
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    return res.user;
  };

  // Đăng ký
  const register = async ({ fullName, email, password, phone }) => {
    return await api.post('/auth/register', { fullName, email, password, phone });
  };

  // Đăng xuất
  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, isAdmin, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

### 2.2. Bảo Vệ Route Trong React Router (`src/components/RouteGuards.jsx`)
```jsx
// src/components/RouteGuards.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Bắt buộc phải đăng nhập mới được vào (ví dụ: /checkout, /my-orders)
export const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return children;
};

// Bắt buộc phải có quyền Admin (ví dụ: /admin/products, /admin/orders)
export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />; // Không phải admin -> đẩy về trang chủ
  }
  return children;
};
```

---

## 3. DANH SÁCH SẢN PHẨM, TÌM KIẾM, PHÂN TRANG & BỘ LỌC (BUỔI 6, 7 & 10)

Backend endpoint:
`GET /products?page=1&limit=12&search=ao&category=...&minPrice=100000&maxPrice=500000&sort=price_desc`

Cấu trúc Response trả về:
```json
{
  "success": true,
  "items": [ /* danh sách sản phẩm */ ],
  "total": 45,
  "page": 1,
  "limit": 12,
  "totalPages": 4
}
```

### 3.1. Hook Tự Tạo: `useDebounce.js` (Chống Spam API Khi Gõ Tìm Kiếm)
```javascript
// src/hooks/useDebounce.js
import { useState, useEffect } from 'react';

export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}
```

### 3.2. Trang Danh Sách Sản Phẩm Đồng Bộ URL (`src/pages/ProductListPage.jsx`)
Lưu trạng thái bộ lọc vào URL SearchParams giúp người dùng F5 hoặc chia sẻ link mà không mất kết quả tìm kiếm:

```jsx
// src/pages/ProductListPage.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useCart } from '../contexts/CartContext';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  // Đọc giá trị từ URL SearchParams
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const currentCategory = searchParams.get('category') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);

  // 1. Lấy danh mục sản phẩm (chỉ load 1 lần)
  useEffect(() => {
    api.get('/categories')
      .then(res => setCategories(res.data || []))
      .catch(console.error);
  }, []);

  // 2. Cập nhật URL khi từ khoá search thay đổi
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      newParams.set('search', debouncedSearch.trim());
      newParams.set('page', '1'); // Reset về trang 1 khi tìm kiếm
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  }, [debouncedSearch]);

  // 3. Gọi API lấy danh sách sản phẩm khi URL params thay đổi
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryObj = Object.fromEntries([...searchParams]);
        const res = await api.get('/products', { params: queryObj });
        setProducts(res.items || []);
        setTotalPages(res.totalPages || 1);
        setTotalItems(res.total || 0);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  // Cập nhật tham số URL
  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1'); // Reset về trang 1 khi đổi bộ lọc
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage);
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="product-container">
      {/* THANH TÌM KIẾM & BỘ LỌC */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Tìm sản phẩm theo tên..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select value={currentCategory} onChange={(e) => updateFilter('category', e.target.value)}>
          <option value="">-- Tất cả danh mục --</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <select value={currentSort} onChange={(e) => updateFilter('sort', e.target.value)}>
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá: Thấp đến Cao</option>
          <option value="price_desc">Giá: Cao đến Thấp</option>
          <option value="name_asc">Tên: A - Z</option>
        </select>
      </div>

      {/* DANH SÁCH SẢN PHẨM */}
      {loading ? (
        <p>Đang tải danh sách sản phẩm...</p>
      ) : products.length === 0 ? (
        <p>Không tìm thấy sản phẩm nào phù hợp.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <div key={p._id} className="product-card">
              <img src={p.image || '/placeholder.png'} alt={p.name} />
              <h3>{p.name}</h3>
              <p className="price">{p.price.toLocaleString('vi-VN')} đ</p>
              <p className="stock">
                {p.stock > 0 ? `Còn hàng: ${p.stock}` : <span style={{ color: 'red' }}>Hết hàng</span>}
              </p>
              <button
                disabled={p.stock <= 0}
                onClick={() => addToCart(p, 1)}
              >
                {p.stock > 0 ? 'Thêm vào giỏ' : 'Tạm hết hàng'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* THANH PHÂN TRANG */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage <= 1} onClick={() => handlePageChange(currentPage - 1)}>
            &larr; Trước
          </button>
          <span>Trang {currentPage} / {totalPages} (Tổng {totalItems} sản phẩm)</span>
          <button disabled={currentPage >= totalPages} onClick={() => handlePageChange(currentPage + 1)}>
            Sau &rarr;
          </button>
        </div>
      )}
    </div>
  );
}
```

---

## 4. QUẢN LÝ GIỎ HÀNG PHÍA TRÌNH DUYỆT (BUỔI 9)

Nguyên tắc cốt lõi:
* Giỏ hàng lưu tại **React State** và đồng bộ với **LocalStorage** để khách không bị mất khi F5.
* **Kiểm tra tồn kho tại chỗ:** Không cho khách thêm quá số lượng `stock` của sản phẩm.

```jsx
// src/contexts/CartContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const { product, quantity } = action.payload;
      const existing = state.find((item) => item.product._id === product._id);

      if (existing) {
        // Kiểm tra không cho vượt quá tồn kho (stock)
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return state.map((item) =>
          item.product._id === product._id ? { ...item, quantity: newQty } : item
        );
      }
      return [...state, { product, quantity: Math.min(quantity, product.stock) }];
    }

    case 'UPDATE_QUANTITY': {
      const { productId, quantity, maxStock } = action.payload;
      if (quantity <= 0) {
        return state.filter((item) => item.product._id !== productId);
      }
      return state.map((item) =>
        item.product._id === productId
          ? { ...item, quantity: Math.min(quantity, maxStock) }
          : item
      );
    }

    case 'REMOVE_FROM_CART':
      return state.filter((item) => item.product._id !== action.payload.productId);

    case 'CLEAR_CART':
      return [];

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(cartReducer, [], () => {
    const saved = localStorage.getItem('shopping_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Tự động lưu vào localStorage mỗi khi giỏ hàng đổi
  useEffect(() => {
    localStorage.setItem('shopping_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1) => {
    if (product.stock <= 0) {
      alert('Sản phẩm đã hết hàng trong kho!');
      return;
    }
    dispatch({ type: 'ADD_TO_CART', payload: { product, quantity } });
  };

  const updateQuantity = (productId, quantity, maxStock) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity, maxStock } });
  };

  const removeFromCart = (productId) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: { productId } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  // Tính nhẩm hiển thị cho Badge giỏ hàng và thanh toán
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
```

---

## 5. QUY TRÌNH ĐẶT HÀNG & QUẢN LÝ ĐƠN HÀNG (BUỔI 9)

Backend quy định:
1. `POST /orders`:
   * **Bắt buộc:** Khách chỉ gửi `productId` và `quantity`. Giá tiền và tên sản phẩm do Server đọc từ Database (Chống hack giá 1 đồng).
   * Headers: `Authorization: Bearer <token>`.
2. `GET /orders/mine`: Lấy danh sách đơn của chính mình.
3. `PATCH /orders/:id/cancel`: Khách huỷ đơn (Chỉ huỷ được khi `status === 'pending'`).

### 5.1. Trang Thanh Toán (`src/pages/CheckoutPage.jsx`)
```jsx
// src/pages/CheckoutPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setErrorMessage('Giỏ hàng của bạn đang trống!');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      // ĐỊNH DẠNG BODY CHUẨN GỬI LÊN SERVER:
      // Tuyệt đối không gửi price lên, Server tự đọc DB và tính toán
      const orderPayload = {
        items: cart.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
        })),
        shipping,
        paymentMethod,
      };

      const res = await api.post('/orders', orderPayload);

      // Đặt hàng thành công -> Xoá giỏ hàng và chuyển sang trang danh sách đơn
      clearCart();
      alert(`Đặt hàng thành công! Mã đơn: ${res.data._id}`);
      navigate('/my-orders');
    } catch (err) {
      // Bắt lỗi hết hàng hoặc không đủ số lượng (Lỗi 400 từ Backend)
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-container">
      <h2>Xác Nhận Đơn Hàng & Thanh Toán</h2>

      {errorMessage && <div className="alert-danger">{errorMessage}</div>}

      <div className="checkout-grid">
        {/* THÔNG TIN GIAO HÀNG */}
        <form onSubmit={handleSubmit} className="shipping-form">
          <h3>Thông tin người nhận</h3>
          <input
            type="text"
            placeholder="Họ và tên"
            required
            value={shipping.fullName}
            onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
          />
          <input
            type="tel"
            placeholder="Số điện thoại"
            required
            value={shipping.phone}
            onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
          />
          <textarea
            placeholder="Địa chỉ giao hàng chi tiết"
            required
            value={shipping.address}
            onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
          />

          <h3>Phương thức thanh toán</h3>
          <label>
            <input
              type="radio"
              name="payment"
              value="cod"
              checked={paymentMethod === 'cod'}
              onChange={() => setPaymentMethod('cod')}
            />
            Thanh toán khi nhận hàng (COD)
          </label>
          <label>
            <input
              type="radio"
              name="payment"
              value="bank_transfer"
              checked={paymentMethod === 'bank_transfer'}
              onChange={() => setPaymentMethod('bank_transfer')}
            />
            Chuyển khoản ngân hàng
          </label>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Đang tạo đơn...' : `Thanh toán (${totalPrice.toLocaleString('vi-VN')} đ)`}
          </button>
        </form>

        {/* TÓM TẮT ĐƠN HÀNG */}
        <div className="order-summary">
          <h3>Đơn hàng của bạn ({cart.length} món)</h3>
          {cart.map((item) => (
            <div key={item.product._id} className="summary-item">
              <span>{item.product.name} (x{item.quantity})</span>
              <span>{(item.product.price * item.quantity).toLocaleString('vi-VN')} đ</span>
            </div>
          ))}
          <hr />
          <h4>Tổng tiền: {totalPrice.toLocaleString('vi-VN')} đ</h4>
        </div>
      </div>
    </div>
  );
}
```

### 5.2. Trang Lịch Sử Đơn Hàng Của Tôi (`src/pages/MyOrdersPage.jsx`)
```jsx
// src/pages/MyOrdersPage.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';

const STATUS_LABELS = {
  pending: { text: 'Chờ xử lý', color: '#f59e0b' },
  confirmed: { text: 'Đã xác nhận', color: '#38bdf8' },
  shipping: { text: 'Đang giao hàng', color: '#818cf8' },
  done: { text: 'Hoàn tất', color: '#10b981' },
  cancelled: { text: 'Đã huỷ', color: '#f43f5e' },
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/mine');
      setOrders(res.data || []);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Huỷ đơn hàng (Chỉ được huỷ khi đơn còn ở trạng thái pending)
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Bạn có chắc chắn muốn huỷ đơn hàng này? Tồn kho sẽ được hoàn lại.')) {
      return;
    }

    try {
      await api.patch(`/orders/${orderId}/cancel`);
      alert('Đã huỷ đơn hàng thành công!');
      fetchOrders(); // Tải lại danh sách
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Đang tải đơn hàng của bạn...</p>;

  return (
    <div className="my-orders-container">
      <h2>Lịch Sử Đơn Hàng Của Tôi</h2>
      {orders.length === 0 ? (
        <p>Bạn chưa có đơn hàng nào.</p>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <div key={o._id} className="order-box">
              <div className="order-header">
                <span><strong>Mã đơn:</strong> {o._id}</span>
                <span><strong>Ngày đặt:</strong> {new Date(o.createdAt).toLocaleDateString('vi-VN')}</span>
                <span style={{ color: STATUS_LABELS[o.status]?.color, fontWeight: 'bold' }}>
                  {STATUS_LABELS[o.status]?.text || o.status}
                </span>
              </div>

              <div className="order-items">
                {o.items.map((it, idx) => (
                  <div key={idx} className="item-row">
                    <span>{it.name} x {it.quantity}</span>
                    <span>{(it.unitPrice * it.quantity).toLocaleString('vi-VN')} đ</span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <span className="total">Tổng tiền: {o.total.toLocaleString('vi-VN')} đ</span>

                {/* NÚT HUỶ ĐƠN: CHỈ HIỂN THỊ KHI STATUS LÀ PENDING */}
                {o.status === 'pending' && (
                  <button className="btn-cancel" onClick={() => handleCancelOrder(o._id)}>
                    Huỷ Đơn Hàng
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## 6. QUẢN TRỊ VIÊN (ADMIN CRUD, UPLOAD ẢNH & QUẢN LÝ ĐƠN)

Các endpoint yêu cầu quyền Admin:
* `POST /products`: Multipart Form-Data (kèm file ảnh `image`).
* `PUT /products/:id`: Cập nhật thông tin hoặc thay ảnh mới.
* `DELETE /products/:id`: Xoá sản phẩm (tự dọn ảnh trên Cloudinary).
* `GET /orders?page=1&limit=20&status=pending`: Xem toàn bộ đơn hàng.
* `PATCH /orders/:id/status`: Đổi trạng thái (`pending` ➔ `confirmed` ➔ `shipping` ➔ `done` / `cancelled`).

### 6.1. Form Thêm / Sửa Sản Phẩm Upload Ảnh Cloudinary (`FormData`)
```jsx
// src/pages/admin/AdminProductForm.jsx
import React, { useState } from 'react';
import api from '../../services/api';

export default function AdminProductForm({ editingProduct, onSuccess }) {
  const [formData, setFormData] = useState({
    name: editingProduct?.name || '',
    price: editingProduct?.price || '',
    stock: editingProduct?.stock || '',
    category: editingProduct?.category?._id || editingProduct?.category || '',
    description: editingProduct?.description || '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(editingProduct?.image || '');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Giới hạn dung lượng dưới 5MB ở client
      if (file.size > 5 * 1024 * 1024) {
        alert('File ảnh không được vượt quá 5MB!');
        return;
      }
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // DÙNG FORMDATA ĐỂ UPLOAD FILE LÊN SERVER & CLOUDINARY
      const body = new FormData();
      body.append('name', formData.name);
      body.append('price', formData.price);
      body.append('stock', formData.stock);
      body.append('category', formData.category);
      body.append('description', formData.description);

      if (imageFile) {
        body.append('image', imageFile); // Trùng tên trường upload.single('image')
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        alert('Cập nhật sản phẩm thành công!');
      } else {
        await api.post('/products', body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        alert('Thêm sản phẩm mới thành công!');
      }
      onSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="admin-form">
      <input
        type="text"
        placeholder="Tên sản phẩm"
        required
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      <input
        type="number"
        placeholder="Giá bán"
        required
        min="0"
        value={formData.price}
        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
      />
      <input
        type="number"
        placeholder="Tồn kho (Stock)"
        required
        min="0"
        value={formData.stock}
        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
      />
      
      {/* Ô TẢI ẢNH */}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
      {previewUrl && <img src={previewUrl} alt="Preview" width="100" />}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Đang lưu...' : 'Lưu Sản Phẩm'}
      </button>
    </form>
  );
}
```

### 6.2. Cập Nhật Trạng Thái Đơn Hàng Theo Máy Trạng Thái (Admin)
```javascript
// Hàm cập nhật trạng thái đơn (chỉ cho phép các bước hợp lệ)
const updateOrderStatus = async (orderId, currentStatus, newStatus) => {
  // Máy trạng thái phía FE để hiển thị nút phù hợp:
  // pending -> confirmed -> shipping -> done
  try {
    await api.patch(`/orders/${orderId}/status`, { status: newStatus });
    alert(`Đã chuyển trạng thái sang "${newStatus}"!`);
  } catch (err) {
    alert(err.message); // Nếu nhảy cóc (ví dụ pending sang done), server sẽ báo lỗi 400
  }
};
```

---

## 7. BẢNG TRA CỨU TỔNG HỢP CÁC ENDPOINT API

| Module | Method | Endpoint | Quyền (Auth) | Body / Params | Ghi chú nghiệp vụ |
|:---|:---:|:---|:---:|:---|:---|
| **Auth** | `POST` | `/auth/register` | Công khai | `{ fullName, email, password, phone }` | Role mặc định là `user`. |
| **Auth** | `POST` | `/auth/login` | Công khai | `{ email, password }` | Trả về `{ token, user }`. |
| **Auth** | `GET` | `/auth/me` | Bearer Token | Không | Lấy thông tin user hiện tại. |
| **Products** | `GET` | `/products` | Công khai | Query: `page, limit, search, category, minPrice, maxPrice, sort` | Trả về `{ items, total, totalPages }`. |
| **Products** | `GET` | `/products/:id` | Công khai | Param: `id` | Chi tiết 1 sản phẩm. |
| **Products** | `POST` | `/products` | **Admin** | `FormData` (name, price, stock, category, `image`) | Upload ảnh Cloudinary. |
| **Products** | `PUT` | `/products/:id` | **Admin** | `FormData` (hỗ trợ đổi ảnh mới) | Tự xoá ảnh cũ trên Cloudinary. |
| **Products** | `DELETE`| `/products/:id` | **Admin** | Param: `id` | Xoá cả ảnh trên Cloudinary. |
| **Categories**| `GET` | `/categories` | Công khai | Query: `search` | Danh sách danh mục. |
| **Categories**| `POST`| `/categories` | **Admin** | `{ name, description }` | Tạo danh mục mới. |
| **Categories**| `PUT` | `/categories/:id` | **Admin** | `{ name, description }` | Cập nhật danh mục. |
| **Categories**| `DELETE`| `/categories/:id` | **Admin** | Param: `id` | Xoá danh mục; không thể xoá khi đang có sản phẩm sử dụng. |
| **Admin Users** | `GET` | `/admin/users` | **Admin** | Query: `page, limit, search, role, isActive` | Danh sách tài khoản có phân trang và bộ lọc. |
| **Admin Users** | `PATCH` | `/admin/users/:id/active` | **Admin** | `{ isActive: boolean }` | Khoá/mở khoá tài khoản; không thể tự khoá tài khoản đang đăng nhập. |
| **Orders** | `POST` | `/orders` | Bearer Token | `{ items: [{ productId, quantity }], shipping, paymentMethod }` | Trừ kho nguyên tử, bù trừ lỗi. |
| **Orders** | `GET` | `/orders/mine` | Bearer Token | Không | Lấy đơn của chính mình. |
| **Orders** | `GET` | `/orders/:id` | Bearer Token | Param: `id` | User chỉ xem đơn mình, Admin xem tất cả. |
| **Orders** | `PATCH`| `/orders/:id/cancel`| Bearer Token| Param: `id` | Chỉ huỷ khi `pending`, hoàn kho. |
| **Orders** | `GET` | `/orders` | **Admin** | Query: `page, limit, status` | Danh sách toàn bộ đơn hàng. |
| **Orders** | `PATCH`| `/orders/:id/status`| **Admin** | `{ status }` | Chuyển trạng thái theo Máy trạng thái. |
