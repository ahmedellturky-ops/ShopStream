import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaCheck, FaBoxOpen, FaArrowRight } from "react-icons/fa";

import { formatDate, formatPrice } from "../utils/format";
import NotFound from "./NotFound";

import "../styles/Pages.scss";

export default function OrderSuccess() {
    const { orderId } = useParams();
    const order = useSelector((state) => state.orders.items.find((item) => item.id === orderId));

    if (!order) return <NotFound />;

    const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

    return (
        <main className="page narrow order-success">
            <div className="success-burst" aria-hidden="true">
                <span className="success-check">
                    <FaCheck />
                </span>
            </div>

            <h1>Thank you, {order.shipping.firstName}!</h1>
            <p className="order-success-lead">
                Your order <strong>{order.id}</strong> has been placed. A confirmation was sent to{" "}
                <strong>{order.shipping.email}</strong>.
            </p>

            <section className="surface-card order-success-card">
                <div className="order-success-meta">
                    <div>
                        <span>Order date</span>
                        <strong>{formatDate(order.createdAt)}</strong>
                    </div>
                    <div>
                        <span>Items</span>
                        <strong>{itemCount}</strong>
                    </div>
                    <div>
                        <span>Delivery</span>
                        <strong>{order.delivery.label}</strong>
                    </div>
                    <div>
                        <span>Total paid</span>
                        <strong>{formatPrice(order.totals.total)}</strong>
                    </div>
                </div>

                <ul className="order-success-items">
                    {order.items.map((item) => (
                        <li key={item.id}>
                            <img src={item.thumbnail} alt="" />
                            <span>
                                {item.title}
                                <small>Qty {item.quantity}</small>
                            </span>
                            <strong>{formatPrice(item.price * item.quantity)}</strong>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="not-found-actions">
                <Link to="/orders" className="btn-primary-ss">
                    <FaBoxOpen />
                    Track my order
                </Link>
                <Link to="/products" className="btn-ghost-ss">
                    Continue shopping
                    <FaArrowRight />
                </Link>
            </div>
        </main>
    );
}
