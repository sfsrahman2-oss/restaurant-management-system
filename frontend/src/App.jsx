import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import FoodDetails from "./pages/customer/FoodDetails";
import Menu from "./pages/customer/Menu";
import MyOrders from "./pages/customer/MyOrders";
import OrderDetails from "./pages/customer/OrderDetails";

import AdminDashboard from "./pages/admin/AdminDashboard";
import CategoryManagement from "./pages/admin/CategoryManagement";
import CustomerManagement from "./pages/admin/CustomerManagement";
import FoodManagement from "./pages/admin/FoodManagement";
import OrderManagement from "./pages/admin/OrderManagement";
import PaymentManagement from "./pages/admin/PaymentManagement";
import SalesReport from "./pages/admin/SalesReport";
import TableManagement from "./pages/admin/TableManagement";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
          <main className="container py-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/menu/:id" element={<FoodDetails />} />

              <Route element={<ProtectedRoute roles={["customer"]} />}>
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/my-orders" element={<MyOrders />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route path="/orders/:id" element={<OrderDetails />} />
                <Route path="/profile" element={<Profile />} />
              </Route>

              <Route element={<ProtectedRoute roles={["admin", "staff"]} />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route path="orders" element={<OrderManagement />} />
                  <Route element={<ProtectedRoute roles={["admin"]} />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="categories" element={<CategoryManagement />} />
                    <Route path="foods" element={<FoodManagement />} />
                    <Route path="tables" element={<TableManagement />} />
                    <Route path="customers" element={<CustomerManagement />} />
                    <Route path="payments" element={<PaymentManagement />} />
                    <Route path="reports" element={<SalesReport />} />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
