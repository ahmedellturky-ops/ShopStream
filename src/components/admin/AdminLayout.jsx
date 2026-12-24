import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
    FaChartPie,
    FaBoxOpen,
    FaUsers,
    FaShoppingCart,
    FaStore,
    FaMoon,
    FaSun,
    FaSignOutAlt,
    FaBars,
    FaTimes,
} from "react-icons/fa";

import { useTheme } from "../../context/useTheme";
import { logout } from "../../store/authSlice";

import "../../styles/AdminLayout.scss";

const navItems = [
    { title: "Dashboard", path: "/admin", icon: FaChartPie },
    { title: "Products", path: "/admin/products", icon: FaBoxOpen },
    { title: "Users", path: "/admin/users", icon: FaUsers },
    { title: "Carts", path: "/admin/carts", icon: FaShoppingCart },
];

export default function AdminLayout() {
    const { theme, toggleTheme } = useTheme();
    const user = useSelector((state) => state.auth.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const [open, setOpen] = useState(false);
    const [prevPath, setPrevPath] = useState(location.pathname);
    if (prevPath !== location.pathname) {
        setPrevPath(location.pathname);
        setOpen(false);
    }

    const current = navItems.find((item) =>
        item.path === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(item.path)
    );

    function handleLogout() {
        dispatch(logout());
        toast.success("Signed out of the admin panel");
        navigate("/login");
    }

    return (
        <div className="admin-shell">
            <div className={`admin-backdrop ${open ? "open" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />

            <aside className={`admin-sidebar ${open ? "open" : ""}`}>
                <Link to="/admin" className="admin-brand">
                    <span className="admin-brand-mark">
                        <FaStore />
                    </span>
                    <span>
                        ShopStream
                        <small>Admin</small>
                    </span>
                </Link>

                <p className="admin-menu-label">Menu</p>

                <nav className="admin-nav" aria-label="Admin">
                    {navItems.map(({ title, path, icon: Icon }) => (
                        <NavLink key={path} to={path} end={path === "/admin"}>
                            <Icon />
                            <span>{title}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <Link to="/" className="admin-side-link">
                        <FaStore />
                        <span>Back to store</span>
                    </Link>
                    <button type="button" className="admin-side-link danger" onClick={handleLogout}>
                        <FaSignOutAlt />
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <button
                        type="button"
                        className="admin-icon-btn admin-burger"
                        onClick={() => setOpen((value) => !value)}
                        aria-label={open ? "Close menu" : "Open menu"}
                    >
                        {open ? <FaTimes /> : <FaBars />}
                    </button>

                    <div className="admin-topbar-title">
                        <h1>{current?.title || "Admin"}</h1>
                        <small>Manage your ShopStream store</small>
                    </div>

                    <div className="admin-topbar-actions">
                        <button
                            type="button"
                            className="admin-icon-btn"
                            onClick={toggleTheme}
                            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                        >
                            {theme === "light" ? <FaMoon /> : <FaSun />}
                        </button>
                        <span className="admin-user">
                            <span className="admin-user-avatar">{(user?.name || "A")[0]}</span>
                            <span className="admin-user-name">{user?.name}</span>
                        </span>
                    </div>
                </header>

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

