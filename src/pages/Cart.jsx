import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
    FaMinus,
    FaPlus,
    FaTrash,
    FaArrowLeft,
    FaShoppingCart,
    FaShieldAlt,
    FaTag,
    FaTimes,
    FaRegHeart,
    FaTruck,
} from "react-icons/fa";

import {
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    dropPromo,
    addToCart,
    getCartMax,
} from "../store/cartSlice";
import { toggleWishlist } from "../store/wishlistSlice";
import { calculateTotals, validatePromo, PROMO_CODES, FREE_SHIPPING_THRESHOLD } from "../utils/pricing";
import { formatCategory, formatPrice } from "../utils/format";

import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";

import "../styles/Cart.scss";

export default function Cart() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { items, promoCode } = useSelector((state) => state.cart);
    const wishlist = useSelector((state) => state.wishlist.items);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

    const [code, setCode] = useState("");
    const [codeError, setCodeError] = useState("");
    const [confirmClear, setConfirmClear] = useState(false);

    const totals = calculateTotals(items, promoCode);
    const promoInvalid = promoCode && !totals.promo;

    function handleApply(event) {
        event.preventDefault();
        const value = code.trim().toUpperCase();
        if (!value) {
            setCodeError("Enter a promo code.");
            return;
        }
        const problem = validatePromo(value, totals.subtotal);
        if (problem) {
            setCodeError(problem);
            return;
        }
        dispatch(applyPromo(value));
        setCode("");
        setCodeError("");
        toast.success(`${value} applied — ${PROMO_CODES[value].label}`);
    }

    function handleRemove(item) {
        dispatch(removeFromCart(item.id));
        toast(
            (t) => (
                <span className="toast-undo">
                    Removed {item.title}
                    <button
                        type="button"
                        onClick={() => {
                            dispatch(addToCart(item));
                            toast.dismiss(t.id);
                        }}
                    >
                        Undo
                    </button>
                </span>
            ),
            { id: `remove-${item.id}`, duration: 4000 }
        );
    }

    function handleSaveForLater(item) {
        if (!wishlist.some((saved) => saved.id === item.id)) {
            dispatch(toggleWishlist(item));
        }
        dispatch(removeFromCart(item.id));
        toast.success("Moved to your wishlist");
    }

    function handleCheckout() {
        if (isAuthenticated) {
            navigate("/checkout");
        } else {
            toast("Please sign in to complete your order", { icon: "🔐" });
            navigate("/login", { state: { from: "/checkout" } });
        }
    }

    if (items.length === 0) {
        return (
            <main className="page cart-page">
                <PageHeader crumbs={[{ label: "Cart" }]} />
                <div className="surface-card">
                    <EmptyState
                        icon={FaShoppingCart}
                        title="Your cart is feeling light"
                        text="Looks like you haven't added anything yet. Let's find something special for you."
                        actionTo="/products"
                        actionLabel="Start shopping"
                    >
                        {wishlist.length > 0 && (
                            <Link to="/wishlist" className="btn-ghost-ss">
                                View saved items ({wishlist.length})
                            </Link>
                        )}
                    </EmptyState>
                </div>
            </main>
        );
    }

    const shippingProgress = Math.min(100, ((totals.subtotal - totals.discount) / FREE_SHIPPING_THRESHOLD) * 100);

    return (
        <main className="page cart-page">
            <PageHeader
                crumbs={[{ label: "Cart" }]}
                title="Shopping cart"
                subtitle={`${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"} in your cart`}
                action={
                    confirmClear ? (
                        <div className="clear-confirm">
                            <span>Remove everything?</span>
                            <button type="button" className="btn-danger-ss sm" onClick={() => {
                                dispatch(clearCart());
                                setConfirmClear(false);
                                toast.success("Your cart is empty");
                            }}>
                                Yes, clear
                            </button>
                            <button type="button" className="btn-ghost-ss sm" onClick={() => setConfirmClear(false)}>
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button type="button" className="btn-ghost-ss sm" onClick={() => setConfirmClear(true)}>
                            <FaTrash />
                            Clear cart
                        </button>
                    )
                }
            />

            <div className="cart-layout">
                <section className="cart-items" aria-label="Cart items">
                    <div className="shipping-progress surface-card">
                        <FaTruck />
                        <div>
                            {totals.freeShippingLeft > 0 ? (
                                <p>
                                    Add <strong>{formatPrice(totals.freeShippingLeft)}</strong> more for <strong>free shipping</strong>
                                </p>
                            ) : (
                                <p>
                                    🎉 You've unlocked <strong>free standard shipping</strong>
                                </p>
                            )}
                            <div className="progress-track">
                                <span style={{ width: `${shippingProgress}%` }} />
                            </div>
                        </div>
                    </div>

                    {items.map((item) => {
                        const max = getCartMax(item);
                        return (
                            <article key={item.id} className="cart-item">
                                <Link to={`/products/${item.id}`} className="cart-item-image">
                                    <img src={item.thumbnail} alt={item.title} loading="lazy" />
                                </Link>

                                <div className="cart-item-info">
                                    <span className="cart-item-category">{formatCategory(item.category)}</span>
                                    <Link to={`/products/${item.id}`} className="cart-item-title">
                                        {item.title}
                                    </Link>
                                    <span className="cart-item-unit">{formatPrice(item.price)} each</span>

                                    <div className="cart-item-links">
                                        <button type="button" onClick={() => handleSaveForLater(item)}>
                                            <FaRegHeart /> Save for later
                                        </button>
                                        <button type="button" className="danger" onClick={() => handleRemove(item)}>
                                            <FaTrash /> Remove
                                        </button>
                                    </div>
                                </div>

                                <div className="cart-item-side">
                                    <div className="quantity-control" aria-label={`Quantity of ${item.title}`}>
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
                                            disabled={item.quantity >= max}
                                            aria-label="Increase quantity"
                                        >
                                            <FaPlus />
                                        </button>
                                    </div>

                                    <strong className="cart-item-total">{formatPrice(item.price * item.quantity)}</strong>
                                    {item.quantity >= max && <small className="cart-item-max">Max available</small>}
                                </div>
                            </article>
                        );
                    })}

                    <Link to="/products" className="continue-shopping">
                        <FaArrowLeft />
                        Continue shopping
                    </Link>
                </section>

                <aside className="order-summary surface-card">
                    <h2>Order summary</h2>

                    <form className="promo-form" onSubmit={handleApply}>
                        <label htmlFor="promo">Promo code</label>
                        {totals.promo ? (
                            <div className="promo-applied">
                                <FaTag />
                                <span>
                                    <strong>{totals.promo}</strong> · {PROMO_CODES[totals.promo].label}
                                </span>
                                <button type="button" onClick={() => dispatch(dropPromo())} aria-label="Remove promo code">
                                    <FaTimes />
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="promo-row">
                                    <input
                                        id="promo"
                                        value={code}
                                        onChange={(event) => {
                                            setCode(event.target.value);
                                            setCodeError("");
                                        }}
                                        placeholder="Try STREAM10"
                                        autoComplete="off"
                                    />
                                    <button type="submit" className="btn-ghost-ss sm">
                                        Apply
                                    </button>
                                </div>
                                {(codeError || promoInvalid) && (
                                    <span className="promo-error">
                                        {codeError || `${promoCode} no longer applies to this cart.`}
                                    </span>
                                )}
                            </>
                        )}
                    </form>

                    <div className="summary-row">
                        <span>Subtotal</span>
                        <strong>{formatPrice(totals.subtotal)}</strong>
                    </div>
                    {totals.discount > 0 && (
                        <div className="summary-row discount">
                            <span>Discount ({totals.promo})</span>
                            <strong>−{formatPrice(totals.discount)}</strong>
                        </div>
                    )}
                    <div className="summary-row">
                        <span>Shipping</span>
                        {totals.shipping === 0 ? <span className="summary-free">Free</span> : <strong>{formatPrice(totals.shipping)}</strong>}
                    </div>
                    <div className="summary-row">
                        <span>Estimated tax (8%)</span>
                        <strong>{formatPrice(totals.tax)}</strong>
                    </div>

                    <div className="summary-total">
                        <span>Total</span>
                        <strong>{formatPrice(totals.total)}</strong>
                    </div>

                    <button type="button" className="btn-primary-ss block" onClick={handleCheckout}>
                        {isAuthenticated ? "Proceed to checkout" : "Sign in to checkout"}
                    </button>

                    <p className="summary-note">
                        <FaShieldAlt /> Secure, validated checkout · 30-day returns
                    </p>
                </aside>
            </div>
        </main>
    );
}
