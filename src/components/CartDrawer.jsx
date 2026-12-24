import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaCheckCircle, FaMinus, FaPlus, FaShoppingBag, FaTimes, FaTrashAlt, FaTruck } from "react-icons/fa";

import { decreaseQuantity, getCartMax, increaseQuantity, removeFromCart } from "../store/cartSlice";
import { closeCartDrawer } from "../store/uiSlice";
import { calculateTotals, FREE_SHIPPING_THRESHOLD } from "../utils/pricing";
import { formatPrice } from "../utils/format";

import "../styles/Overlays.scss";

export default function CartDrawer() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const closeRef = useRef(null);

    const open = useSelector((state) => state.ui.cartDrawer);
    const lastAddedId = useSelector((state) => state.ui.lastAddedId);
    const { items, promoCode } = useSelector((state) => state.cart);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

    const totals = calculateTotals(items, promoCode);
    const progress = Math.min(100, ((FREE_SHIPPING_THRESHOLD - totals.freeShippingLeft) / FREE_SHIPPING_THRESHOLD) * 100);
    const justAdded = items.find((item) => item.id === lastAddedId);

    // Close when the route changes.
    const [prevPath, setPrevPath] = useState(location.pathname);
    if (prevPath !== location.pathname) {
        setPrevPath(location.pathname);
        if (open) dispatch(closeCartDrawer());
    }

    useEffect(() => {
        if (!open) return undefined;

        document.body.classList.add("overlay-open");
        closeRef.current?.focus();

        function onKey(event) {
            if (event.key === "Escape") dispatch(closeCartDrawer());
        }
        window.addEventListener("keydown", onKey);

        return () => {
            document.body.classList.remove("overlay-open");
            window.removeEventListener("keydown", onKey);
        };
    }, [open, dispatch]);

    function goToCheckout() {
        dispatch(closeCartDrawer());
        if (isAuthenticated) navigate("/checkout");
        else navigate("/login", { state: { from: "/checkout" } });
    }

    return (
        <>
            <div
                className={`overlay-backdrop ${open ? "open" : ""}`}
                onClick={() => dispatch(closeCartDrawer())}
                aria-hidden="true"
            />

            <aside
                className={`cart-drawer ${open ? "open" : ""}`}
                role="dialog"
                aria-modal="true"
                aria-label="Shopping cart"
                aria-hidden={!open}
                inert={!open}
                onClick={(event) => {
                    if (event.target.closest("a")) dispatch(closeCartDrawer());
                }}
            >
                <header className="cart-drawer-head">
                    <div>
                        <h2>Your cart</h2>
                        <span>
                            {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
                        </span>
                    </div>
                    <button
                        ref={closeRef}
                        type="button"
                        className="overlay-close"
                        onClick={() => dispatch(closeCartDrawer())}
                        aria-label="Close cart"
                    >
                        <FaTimes />
                    </button>
                </header>

                {justAdded && (
                    <div className="cart-drawer-added">
                        <FaCheckCircle />
                        <span>
                            <strong>{justAdded.title}</strong> was added to your cart
                        </span>
                    </div>
                )}

                {items.length === 0 ? (
                    <div className="cart-drawer-empty">
                        <span className="cart-drawer-empty-icon">
                            <FaShoppingBag />
                        </span>
                        <h3>Your cart is empty</h3>
                        <p>Find something you love and it will show up here.</p>
                        <Link to="/products" className="btn-primary-ss">
                            Start shopping
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="cart-drawer-shipping">
                            <FaTruck />
                            <div>
                                <p>
                                    {totals.freeShippingLeft > 0 ? (
                                        <>
                                            Add <strong>{formatPrice(totals.freeShippingLeft)}</strong> more for free shipping
                                        </>
                                    ) : (
                                        <>
                                            You've unlocked <strong>free shipping</strong>
                                        </>
                                    )}
                                </p>
                                <div className="shipping-track">
                                    <span style={{ width: `${progress}%` }} />
                                </div>
                            </div>
                        </div>

                        <ul className="cart-drawer-items">
                            {items.map((item) => (
                                <li key={item.id} className={item.id === lastAddedId ? "is-new" : ""}>
                                    <Link to={`/products/${item.id}`} className="cart-drawer-thumb">
                                        <img src={item.thumbnail} alt="" loading="lazy" />
                                    </Link>

                                    <div className="cart-drawer-info">
                                        <Link to={`/products/${item.id}`} className="cart-drawer-title">
                                            {item.title}
                                        </Link>
                                        <span className="cart-drawer-price">{formatPrice(item.price)}</span>

                                        <div className="cart-drawer-row">
                                            <div className="mini-qty" aria-label={`Quantity of ${item.title}`}>
                                                <button
                                                    type="button"
                                                    onClick={() => dispatch(decreaseQuantity(item.id))}
                                                    disabled={item.quantity <= 1}
                                                    aria-label="Decrease quantity"
                                                >
                                                    <FaMinus />
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => dispatch(increaseQuantity(item.id))}
                                                    disabled={item.quantity >= getCartMax(item)}
                                                    aria-label="Increase quantity"
                                                >
                                                    <FaPlus />
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                className="cart-drawer-remove"
                                                onClick={() => dispatch(removeFromCart(item.id))}
                                                aria-label={`Remove ${item.title}`}
                                            >
                                                <FaTrashAlt />
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <footer className="cart-drawer-foot">
                            {totals.discount > 0 && (
                                <div className="cart-drawer-line discount">
                                    <span>Discount ({totals.promo})</span>
                                    <span>-{formatPrice(totals.discount)}</span>
                                </div>
                            )}
                            <div className="cart-drawer-line total">
                                <span>Subtotal</span>
                                <strong>{formatPrice(totals.subtotal - totals.discount)}</strong>
                            </div>
                            <p className="cart-drawer-note">Shipping and taxes are calculated at checkout.</p>

                            <button type="button" className="btn-primary-ss block" onClick={goToCheckout}>
                                {isAuthenticated ? "Checkout" : "Sign in to checkout"}
                            </button>
                            <Link to="/cart" className="btn-ghost-ss block">
                                View full cart
                            </Link>
                        </footer>
                    </>
                )}
            </aside>
        </>
    );
}
