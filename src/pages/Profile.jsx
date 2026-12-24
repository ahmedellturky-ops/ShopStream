import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
    FaUser,
    FaHistory,
    FaHeart,
    FaSignOutAlt,
    FaEdit,
    FaShoppingBag,
    FaWallet,
    FaShoppingCart,
    FaBox,
    FaUserShield,
    FaMoon,
    FaChevronRight,
} from "react-icons/fa";

import { logout, updateProfile } from "../store/authSlice";
import { getOrderStatus, selectUserOrders } from "../store/ordersSlice";
import { updateRegisteredUser } from "../utils/users";
import { formatDate, formatPrice } from "../utils/format";
import { useTheme } from "../context/useTheme";

import "../styles/Profile.scss";

const profileSchema = Yup.object({
    name: Yup.string().trim().min(3, "At least 3 characters").max(40, "40 characters max").required("Name is required"),
    phone: Yup.string().matches(/^\+?[0-9\s-]{8,16}$/, { message: "Enter a valid phone number", excludeEmptyString: true }),
    city: Yup.string().trim().max(40, "40 characters max"),
});

export default function Profile() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const user = useSelector((state) => state.auth.user);
    const orders = useSelector(selectUserOrders);
    const wishlistCount = useSelector((state) => state.wishlist.items.length);
    const cartCount = useSelector((state) => state.cart.items.reduce((total, item) => total + item.quantity, 0));

    const [editing, setEditing] = useState(false);
    const [confirmLogout, setConfirmLogout] = useState(false);

    useEffect(() => {
        if (!confirmLogout) return undefined;
        function onKey(event) {
            if (event.key === "Escape") setConfirmLogout(false);
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [confirmLogout]);

    if (!user) return null;

    const initials = user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const activeOrders = orders.filter((order) => !order.cancelled);
    const spent = activeOrders.reduce((total, order) => total + order.totals.total, 0);
    const isAdmin = user.role === "admin";

    function handleLogout() {
        dispatch(logout());
        setConfirmLogout(false);
        toast.success("You've been signed out");
        navigate("/login");
    }

    const stats = [
        { icon: FaShoppingBag, label: "Orders", value: activeOrders.length, tone: "purple" },
        { icon: FaWallet, label: "Total spent", value: formatPrice(spent), tone: "green" },
        { icon: FaHeart, label: "Wishlist", value: wishlistCount, tone: "pink", to: "/wishlist" },
        { icon: FaShoppingCart, label: "In cart", value: cartCount, tone: "blue", to: "/cart" },
    ];

    return (
        <main className="page profile-page">
            <div className="profile-layout">
                <aside className="profile-sidebar">
                    <div className="profile-sidebar-user">
                        <span className="profile-avatar small">{initials}</span>
                        <div>
                            <strong>{user.name}</strong>
                            <span>{user.emailOrUsername}</span>
                        </div>
                    </div>

                    <nav className="profile-nav" aria-label="Account">
                        <Link to="/profile" className="profile-nav-item active">
                            <FaUser /> Overview
                        </Link>
                        <Link to="/orders" className="profile-nav-item">
                            <FaHistory /> Order history
                        </Link>
                        <Link to="/wishlist" className="profile-nav-item">
                            <FaHeart /> Wishlist
                        </Link>
                        {isAdmin && (
                            <Link to="/admin" className="profile-nav-item">
                                <FaUserShield /> Admin panel
                            </Link>
                        )}
                    </nav>

                    <button type="button" className="profile-signout" onClick={() => setConfirmLogout(true)}>
                        <FaSignOutAlt /> Sign out
                    </button>
                </aside>

                <section className="profile-content">
                    <div className="profile-header-card">
                        <div className="profile-user">
                            <span className="profile-avatar">{initials}</span>
                            <div className="profile-user-info">
                                <h1>{user.name}</h1>
                                <p>{user.emailOrUsername}</p>
                                <div className="profile-badges">
                                    <span className="role-badge">{isAdmin ? "Administrator" : "Customer"}</span>
                                    <span className="member-badge">Member since {formatDate(user.createdAt)}</span>
                                </div>
                            </div>
                        </div>

                        {!editing && (
                            <button type="button" className="btn-ghost-ss sm" onClick={() => setEditing(true)}>
                                <FaEdit /> Edit profile
                            </button>
                        )}
                    </div>

                    {editing && (
                        <div className="surface-card profile-edit">
                            <h2>Edit profile</h2>
                            <Formik
                                initialValues={{ name: user.name, phone: user.phone || "", city: user.city || "" }}
                                validationSchema={profileSchema}
                                onSubmit={(values) => {
                                    const changes = {
                                        name: values.name.trim(),
                                        phone: values.phone.trim(),
                                        city: values.city.trim(),
                                    };
                                    dispatch(updateProfile(changes));
                                    updateRegisteredUser(user.id, changes);
                                    setEditing(false);
                                    toast.success("Profile updated");
                                }}
                            >
                                <Form className="form-grid" noValidate>
                                    <div className="form-field full">
                                        <label htmlFor="name">Full name</label>
                                        <Field id="name" name="name" autoComplete="name" />
                                        <ErrorMessage name="name" component="span" className="field-error" />
                                    </div>
                                    <div className="form-field">
                                        <label htmlFor="phone">Phone</label>
                                        <Field id="phone" name="phone" type="tel" placeholder="+20 100 000 0000" autoComplete="tel" />
                                        <ErrorMessage name="phone" component="span" className="field-error" />
                                    </div>
                                    <div className="form-field">
                                        <label htmlFor="city">City</label>
                                        <Field id="city" name="city" placeholder="Cairo" autoComplete="address-level2" />
                                        <ErrorMessage name="city" component="span" className="field-error" />
                                    </div>
                                    <div className="full profile-edit-actions">
                                        <button type="button" className="btn-ghost-ss sm" onClick={() => setEditing(false)}>
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn-primary-ss sm">
                                            Save changes
                                        </button>
                                    </div>
                                </Form>
                            </Formik>
                        </div>
                    )}

                    <div className="profile-stats">
                        {stats.map(({ icon: Icon, label, value, tone, to }) => {
                            const body = (
                                <>
                                    <span className={`stat-icon ${tone}`}>
                                        <Icon />
                                    </span>
                                    <span className="stat-info">
                                        <span>{label}</span>
                                        <strong>{value}</strong>
                                    </span>
                                </>
                            );
                            return to ? (
                                <Link key={label} to={to} className="profile-stat-card">
                                    {body}
                                </Link>
                            ) : (
                                <div key={label} className="profile-stat-card">
                                    {body}
                                </div>
                            );
                        })}
                    </div>

                    <div className="profile-grid">
                        <div className="surface-card recent-orders-card">
                            <div className="recent-orders-header">
                                <h2>Recent orders</h2>
                                {orders.length > 0 && <Link to="/orders">View all</Link>}
                            </div>

                            {orders.length === 0 ? (
                                <div className="recent-empty">
                                    <FaBox />
                                    <p>You haven't placed any orders yet.</p>
                                    <Link to="/products" className="btn-primary-ss sm">
                                        Start shopping
                                    </Link>
                                </div>
                            ) : (
                                <ul className="recent-orders-list">
                                    {orders.slice(0, 4).map((order) => {
                                        const status = getOrderStatus(order);
                                        return (
                                            <li key={order.id}>
                                                <Link to="/orders" className="recent-order">
                                                    <img src={order.items[0]?.thumbnail} alt="" />
                                                    <span className="recent-order-info">
                                                        <strong>
                                                            {order.items[0]?.title}
                                                            {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                                                        </strong>
                                                        <small>
                                                            {order.id} · {formatDate(order.createdAt)}
                                                        </small>
                                                    </span>
                                                    <span className={`status-badge ${status.toLowerCase()}`}>{status}</span>
                                                    <strong className="recent-order-price">{formatPrice(order.totals.total)}</strong>
                                                    <FaChevronRight className="recent-order-arrow" />
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        <div className="surface-card preferences-card">
                            <h2>Preferences</h2>
                            <div className="pref-row">
                                <span>
                                    <FaMoon />
                                    <span>
                                        <strong>Dark mode</strong>
                                        <small>Easier on the eyes at night</small>
                                    </span>
                                </span>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={theme === "dark"}
                                    aria-label="Dark mode"
                                    className={`switch ${theme === "dark" ? "on" : ""}`}
                                    onClick={toggleTheme}
                                >
                                    <span />
                                </button>
                            </div>
                            <div className="pref-info">
                                <strong>Your data</strong>
                                <p>Your account, cart, wishlist and orders are stored only in this browser.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {confirmLogout && (
                <div className="logout-modal-overlay" onClick={() => setConfirmLogout(false)}>
                    <div
                        className="logout-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <span className="logout-modal-icon">
                            <FaSignOutAlt />
                        </span>
                        <h2 id="logout-title">Sign out?</h2>
                        <p>Your cart and wishlist will stay saved on this device.</p>
                        <div className="logout-modal-actions">
                            <button type="button" className="btn-ghost-ss" onClick={() => setConfirmLogout(false)} autoFocus>
                                Cancel
                            </button>
                            <button type="button" className="btn-danger-ss" onClick={handleLogout}>
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
