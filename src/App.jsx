import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import PageLoader from "./components/PageLoader";
import CartDrawer from "./components/CartDrawer";
import QuickView from "./components/QuickView";
import RequireAuth from "./components/RequireAuth";
import AdminRoute from "./components/admin/AdminRoute";
import { useTheme } from "./context/useTheme";

import Home from "./pages/Home";

// Every other page is loaded on demand to keep the first load small.
const Products = lazy(() => import("./pages/Products"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Categories = lazy(() => import("./pages/Categories"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Profile = lazy(() => import("./pages/Profile"));
const Orders = lazy(() => import("./pages/Orders"));
const Deals = lazy(() => import("./pages/Deals"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Faq = lazy(() => import("./pages/Faq"));
const Legal = lazy(() => import("./pages/Legal"));
const NotFound = lazy(() => import("./pages/NotFound"));

const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminCarts = lazy(() => import("./pages/admin/AdminCarts"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));

export default function App() {
    const location = useLocation();
    const { theme } = useTheme();

    const isAdminRoute = location.pathname.startsWith("/admin");

    return (
        <>
            <ScrollToTop />

            <Toaster
                position="top-center"
                containerStyle={{ top: 96 }}
                gutter={10}
                toastOptions={{
                    duration: 2500,
                    style: {
                        borderRadius: "12px",
                        background: theme === "dark" ? "#1b2433" : "#ffffff",
                        color: theme === "dark" ? "#edf2fb" : "#202b40",
                        border: `1px solid ${theme === "dark" ? "#354258" : "#e5e9f2"}`,
                        fontSize: "14px",
                        fontWeight: 500,
                        boxShadow: "0 12px 32px rgba(15, 23, 42, 0.14)",
                    },
                }}
            />

            {!isAdminRoute && <Navbar />}

            <Suspense fallback={<PageLoader />}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:id" element={<ProductDetails />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/deals" element={<Deals />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/faq" element={<Faq />} />
                    <Route path="/privacy" element={<Legal type="privacy" />} />
                    <Route path="/terms" element={<Legal type="terms" />} />

                    {/* Signed-in shoppers */}
                    <Route element={<RequireAuth />}>
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/orders" element={<Orders />} />
                    </Route>

                    {/* Admins only */}
                    <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<AdminDashboard />} />
                            <Route path="products" element={<AdminProducts />} />
                            <Route path="carts" element={<AdminCarts />} />
                            <Route path="users" element={<AdminUsers />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Suspense>

            {!isAdminRoute && <Footer />}
            {!isAdminRoute && <CartDrawer />}
            {!isAdminRoute && <QuickView />}
        </>
    );
}
