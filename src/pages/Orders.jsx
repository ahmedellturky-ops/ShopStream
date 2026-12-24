import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
    FaBox,
    FaCheck,
    FaClock,
    FaTruck,
    FaMapMarkerAlt,
    FaCreditCard,
    FaChevronDown,
    FaRedo,
    FaTimesCircle,
} from "react-icons/fa";

import { cancelOrder, getOrderStatus, selectUserOrders } from "../store/ordersSlice";
import { addToCart } from "../store/cartSlice";
import { formatDate, formatPrice } from "../utils/format";

import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";

import "../styles/Orders.scss";

const steps = [
    { key: "Placed", icon: FaCheck },
    { key: "Processing", icon: FaClock },
    { key: "Shipped", icon: FaTruck },
    { key: "Delivered", icon: FaBox },
];

const filters = ["All", "Processing", "Shipped", "Delivered", "Cancelled"];

function OrderCard({ order, now }) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);

    const status = getOrderStatus(order, now);
    const stepIndex = status === "Cancelled" ? 0 : steps.findIndex((step) => step.key === status);
    const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

    const eta = new Date(order.createdAt);
    eta.setDate(eta.getDate() + (order.delivery?.id === "express" ? 2 : 5));

    function handleBuyAgain() {
        order.items.forEach((item) => dispatch(addToCart(item)));
        toast.success("Items added to your cart");
    }

    return (
        <article className={`order-card ${status === "Cancelled" ? "is-cancelled" : ""}`}>
            <header className="order-card-header">
                <div>
                    <span className="order-number">Order {order.id}</span>
                    <p>
                        Placed {formatDate(order.createdAt)} · {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                        <strong>{formatPrice(order.totals.total)}</strong>
                    </p>
                </div>

                <span className={`order-status ${status.toLowerCase()}`}>{status}</span>
            </header>

            {status !== "Cancelled" ? (
                <ol className="order-tracking" aria-label={`Order status: ${status}`}>
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <li
                                key={step.key}
                                className={`tracking-step ${index <= stepIndex ? "completed" : ""} ${index === stepIndex ? "current" : ""}`}
                            >
                                <span className="tracking-icon">
                                    <Icon />
                                </span>
                                <span className="tracking-label">{step.key}</span>
                            </li>
                        );
                    })}
                </ol>
            ) : (
                <p className="order-cancelled-note">
                    <FaTimesCircle /> This order was cancelled. No payment was taken.
                </p>
            )}

            <div className="order-thumbs">
                {order.items.slice(0, 5).map((item) => (
                    <Link key={item.id} to={`/products/${item.id}`} className="order-thumb" title={item.title}>
                        <img src={item.thumbnail} alt={item.title} loading="lazy" />
                        {item.quantity > 1 && <em>×{item.quantity}</em>}
                    </Link>
                ))}
                {order.items.length > 5 && <span className="order-thumb more">+{order.items.length - 5}</span>}

                {status !== "Cancelled" && status !== "Delivered" && (
                    <span className="order-eta">
                        <FaTruck /> Estimated delivery <strong>{formatDate(eta)}</strong>
                    </span>
                )}
            </div>

            {open && (
                <div className="order-details">
                    <ul className="order-lines">
                        {order.items.map((item) => (
                            <li key={item.id}>
                                <span>
                                    {item.title} <small>× {item.quantity}</small>
                                </span>
                                <strong>{formatPrice(item.price * item.quantity)}</strong>
                            </li>
                        ))}
                        {order.totals.discount > 0 && (
                            <li className="discount">
                                <span>Discount ({order.totals.promo})</span>
                                <strong>−{formatPrice(order.totals.discount)}</strong>
                            </li>
                        )}
                        <li>
                            <span>Shipping</span>
                            <strong>{order.totals.shipping === 0 ? "Free" : formatPrice(order.totals.shipping)}</strong>
                        </li>
                        <li>
                            <span>Tax</span>
                            <strong>{formatPrice(order.totals.tax)}</strong>
                        </li>
                        <li className="total">
                            <span>Total</span>
                            <strong>{formatPrice(order.totals.total)}</strong>
                        </li>
                    </ul>

                    <div className="order-details-grid">
                        <div className="order-detail">
                            <FaMapMarkerAlt />
                            <div>
                                <span>Shipping to</span>
                                <strong>
                                    {order.shipping.firstName} {order.shipping.lastName}
                                </strong>
                                <small>
                                    {order.shipping.address}, {order.shipping.city} {order.shipping.zipCode}
                                </small>
                            </div>
                        </div>
                        <div className="order-detail">
                            <FaCreditCard />
                            <div>
                                <span>Payment</span>
                                <strong>{order.payment.label}</strong>
                                <small>{order.delivery.label}</small>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <footer className="order-card-footer">
                <button type="button" className="order-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
                    {open ? "Hide details" : "View details"}
                    <FaChevronDown className={open ? "flipped" : ""} />
                </button>

                <div className="order-footer-actions">
                    {status === "Processing" && (
                        <button
                            type="button"
                            className="btn-ghost-ss sm"
                            onClick={() => {
                                dispatch(cancelOrder(order.id));
                                toast.success(`Order ${order.id} cancelled`);
                            }}
                        >
                            Cancel order
                        </button>
                    )}
                    <button type="button" className="btn-primary-ss sm" onClick={handleBuyAgain}>
                        <FaRedo />
                        Buy again
                    </button>
                </div>
            </footer>
        </article>
    );
}

export default function Orders() {
    const orders = useSelector(selectUserOrders);
    const [filter, setFilter] = useState("All");
    const [now, setNow] = useState(() => Date.now());

    // Re-evaluate statuses every minute while the page is open.
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60000);
        return () => clearInterval(timer);
    }, []);

    const visible = orders.filter((order) => filter === "All" || getOrderStatus(order, now) === filter);
    const spent = orders
        .filter((order) => !order.cancelled)
        .reduce((total, order) => total + order.totals.total, 0);

    return (
        <main className="page orders-page">
            <PageHeader
                crumbs={[{ label: "My account", to: "/profile" }, { label: "Orders" }]}
                eyebrow="My account"
                title="Order history"
                subtitle={
                    orders.length
                        ? `${orders.length} ${orders.length === 1 ? "order" : "orders"} · ${formatPrice(spent)} spent`
                        : "Track and manage all your orders in one place."
                }
                action={
                    <Link to="/products" className="btn-ghost-ss sm">
                        Continue shopping
                    </Link>
                }
            />

            {orders.length === 0 ? (
                <div className="surface-card">
                    <EmptyState
                        icon={FaBox}
                        title="No orders yet"
                        text="When you place an order it will show up here, with live tracking from processing to delivery."
                        actionTo="/products"
                        actionLabel="Start shopping"
                    />
                </div>
            ) : (
                <>
                    <div className="featured-tabs orders-filters" role="tablist" aria-label="Filter orders">
                        {filters.map((item) => (
                            <button
                                key={item}
                                type="button"
                                role="tab"
                                aria-selected={filter === item}
                                className={filter === item ? "active" : ""}
                                onClick={() => setFilter(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <div className="orders-list">
                        {visible.length === 0 ? (
                            <p className="orders-none">No {filter.toLowerCase()} orders.</p>
                        ) : (
                            visible.map((order) => <OrderCard key={order.id} order={order} now={now} />)
                        )}
                    </div>
                </>
            )}
        </main>
    );
}
