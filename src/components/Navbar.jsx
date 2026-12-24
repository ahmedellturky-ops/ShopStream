import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
    FaSearch,
    FaShoppingCart,
    FaUserCircle,
    FaHeart,
    FaUserShield,
    FaMoon,
    FaSun,
    FaBars,
    FaTimes,
    FaBolt,
} from "react-icons/fa";

import { useTheme } from "../context/useTheme";
import { setCategory } from "../store/productSlice";

import "../styles/Navbar.scss";

const links = [
    { to: "/", label: "Home", end: true },
    { to: "/products", label: "Products" },
    { to: "/categories", label: "Categories" },
    { to: "/deals", label: "Deals" },
    { to: "/about", label: "About" },
];

function Navbar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const urlSearch = location.pathname === "/products" ? searchParams.get("search") || "" : "";

    const [search, setSearch] = useState(urlSearch);
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [prevPath, setPrevPath] = useState(location.pathname + location.search);

    const { theme, toggleTheme } = useTheme();

    const cartCount = useSelector((state) =>
        state.cart.items.reduce((total, item) => total + item.quantity, 0)
    );
    const wishlistCount = useSelector((state) => state.wishlist.items.length);
    const { isAuthenticated, user } = useSelector((state) => state.auth);

    const isAdmin = isAuthenticated && user?.role === "admin";

    // Keep the search box in step with the URL and close the menu on navigation.
    const currentPath = location.pathname + location.search;
    if (currentPath !== prevPath) {
        setPrevPath(currentPath);
        setSearch(urlSearch);
        setMenuOpen(false);
    }

    useEffect(() => {
        function onScroll() {
            setScrolled(window.scrollY > 8);
        }
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        document.body.classList.toggle("menu-open", menuOpen);

        function onKey(event) {
            if (event.key === "Escape") setMenuOpen(false);
        }
        window.addEventListener("keydown", onKey);

        return () => {
            document.body.classList.remove("menu-open");
            window.removeEventListener("keydown", onKey);
        };
    }, [menuOpen]);

    function handleSearch(event) {
        event.preventDefault();
        const value = search.trim();
        // A new search looks across the whole store.
        if (value) dispatch(setCategory(""));
        navigate(value ? `/products?search=${encodeURIComponent(value)}` : "/products");
        setMenuOpen(false);
    }

    const themeLabel = theme === "light" ? "Switch to dark mode" : "Switch to light mode";
    const initials = (user?.name || "")
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <>
            <div className="announcement-bar">
                <FaBolt aria-hidden="true" />
                <span className="announce-long">
                    Free express delivery on orders over $100 · Use code <strong>STREAM10</strong> for 10% off
                </span>
                <span className="announce-short">
                    Use code <strong>STREAM10</strong> for 10% off
                </span>
            </div>

            <nav className={`navbar-custom ${scrolled ? "is-scrolled" : ""}`} aria-label="Main">
                <div className="navbar-container">
                    <button
                        type="button"
                        className="navbar-icon navbar-burger"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                    >
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </button>

                    <Link to="/" className="navbar-brand" aria-label="ShopStream home">
                        <span className="navbar-logo" aria-hidden="true">
                            <svg viewBox="0 0 64 64">
                                <path d="M20 24h28l-3 18a4 4 0 0 1-4 3.4H27a4 4 0 0 1-4-3.4L20 24Z" />
                                <path d="M26 24v-2a6 6 0 0 1 12 0v2" />
                            </svg>
                        </span>
                        ShopStream
                    </Link>

                    <div className="navbar-links">
                        {links.map((link) => (
                            <NavLink key={link.to} to={link.to} end={link.end}>
                                {link.label}
                            </NavLink>
                        ))}

                        {isAdmin && (
                            <NavLink to="/admin" className="navbar-admin-link">
                                <FaUserShield />
                                Admin
                            </NavLink>
                        )}
                    </div>

                    <div className="navbar-actions">
                        <form className="navbar-search" onSubmit={handleSearch} role="search">
                            <button type="submit" aria-label="Search products">
                                <FaSearch />
                            </button>
                            <input
                                type="search"
                                placeholder="Search products..."
                                aria-label="Search products"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </form>

                        <button
                            type="button"
                            className="navbar-icon"
                            onClick={toggleTheme}
                            title={themeLabel}
                            aria-label={themeLabel}
                        >
                            {theme === "light" ? <FaMoon /> : <FaSun />}
                        </button>

                        <Link to="/wishlist" className="navbar-icon" aria-label={`Wishlist (${wishlistCount})`}>
                            <FaHeart />
                            {wishlistCount > 0 && <span className="navbar-count">{wishlistCount}</span>}
                        </Link>

                        <Link to="/cart" className="navbar-icon" aria-label={`Cart (${cartCount})`}>
                            <FaShoppingCart />
                            {cartCount > 0 && (
                                <span className="navbar-count">{cartCount > 99 ? "99+" : cartCount}</span>
                            )}
                        </Link>

                        {isAuthenticated ? (
                            <Link to="/profile" className="navbar-avatar" aria-label="My profile" title={user?.name}>
                                {initials || <FaUserCircle />}
                            </Link>
                        ) : (
                            <Link to="/login" className="navbar-signin">
                                <FaUserCircle />
                                <span>Sign in</span>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile menu */}
            <div
                className={`mobile-menu-backdrop ${menuOpen ? "open" : ""}`}
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
            />
            <aside id="mobile-menu" className={`mobile-menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen} inert={!menuOpen}>
                <form className="mobile-search" onSubmit={handleSearch} role="search">
                    <FaSearch aria-hidden="true" />
                    <input
                        type="search"
                        placeholder="Search products..."
                        aria-label="Search products"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </form>

                <nav className="mobile-links" aria-label="Mobile">
                    {links.map((link) => (
                        <NavLink key={link.to} to={link.to} end={link.end}>
                            {link.label}
                        </NavLink>
                    ))}
                    <NavLink to="/wishlist">Wishlist ({wishlistCount})</NavLink>
                    <NavLink to="/cart">Cart ({cartCount})</NavLink>
                    {isAuthenticated && <NavLink to="/orders">My Orders</NavLink>}
                    {isAdmin && <NavLink to="/admin">Admin Panel</NavLink>}
                </nav>

                <div className="mobile-menu-footer">
                    {isAuthenticated ? (
                        <Link to="/profile" className="mobile-menu-btn">
                            Signed in as {user?.name}
                        </Link>
                    ) : (
                        <Link to="/login" className="mobile-menu-btn primary">
                            Sign in
                        </Link>
                    )}
                </div>
            </aside>
        </>
    );
}

export default Navbar;
