import { Routes, Route } from 'react-router-dom';
import { Layout } from './Layout';
import { Protected } from './components';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import { OrderList, OrderDetail } from './pages/Orders';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Protected><Checkout /></Protected>} />
        <Route path="orders" element={<Protected><OrderList /></Protected>} />
        <Route path="orders/:id" element={<Protected><OrderDetail /></Protected>} />
        <Route path="admin" element={<Protected admin><Admin /></Protected>} />
        <Route path="login" element={<Auth key="login" mode="login" />} />
        <Route path="register" element={<Auth key="register" mode="register" />} />
        <Route path="*" element={<div className="py-32 text-center text-stone-500">Page not found</div>} />
      </Route>
    </Routes>
  );
}