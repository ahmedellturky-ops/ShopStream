import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
    FaCreditCard,
    FaLock,
    FaTruck,
    FaShieldAlt,
    FaMoneyBillWave,
    FaUser,
    FaShoppingCart,
    FaArrowLeft,
} from "react-icons/fa";

import { clearCart } from "../store/cartSlice";
import { placeOrder } from "../store/ordersSlice";
import { calculateTotals, DELIVERY_OPTIONS, FREE_SHIPPING_THRESHOLD } from "../utils/pricing";
import { formatPrice } from "../utils/format";

import demoUsers from "../data/demoUsers.json";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";

import "../styles/Checkout.scss";

function expiryInFuture(value) {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value || "");
    if (!match) return false;
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);
    return endOfMonth >= new Date();
}

function luhn(number) {
    const digits = number.replace(/\D/g, "");
    let sum = 0;
    let double = false;
    for (let index = digits.length - 1; index >= 0; index -= 1) {
        let digit = Number(digits[index]);
        if (double) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        double = !double;
    }
    return digits.length >= 13 && sum % 10 === 0;
}

function cardBrand(number) {
    const digits = number.replace(/\D/g, "");
    if (/^4/.test(digits)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
    if (/^3[47]/.test(digits)) return "Amex";
    return "Card";
}

const cardRequired = (schema, message) =>
    schema.when("paymentMethod", {
        is: "card",
        then: (rule) => rule.required(message),
        otherwise: (rule) => rule.notRequired(),
    });

const schema = Yup.object({
    firstName: Yup.string().trim().min(2, "At least 2 characters").required("First name is required"),
    lastName: Yup.string().trim().min(2, "At least 2 characters").required("Last name is required"),
    email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
    phone: Yup.string()
        .required("Phone number is required")
        .matches(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number"),
    address: Yup.string().trim().min(5, "Enter your full street address").required("Address is required"),
    city: Yup.string().trim().required("City is required"),
    zipCode: Yup.string().required("Postal code is required").matches(/^[0-9A-Za-z\s-]{3,10}$/, "Enter a valid postal code"),
    delivery: Yup.string().oneOf(DELIVERY_OPTIONS.map((option) => option.id)),
    paymentMethod: Yup.string().oneOf(["card", "cod"]),
    cardholderName: cardRequired(Yup.string().trim(), "Cardholder name is required"),
    cardNumber: cardRequired(Yup.string(), "Card number is required").test(
        "luhn",
        "This card number doesn't look right",
        function check(value) {
            return this.parent.paymentMethod !== "card" || !value || luhn(value);
        }
    ),
    expiryDate: cardRequired(Yup.string(), "Expiry date is required").test(
        "expiry",
        "Use a future date in MM/YY format",
        function check(value) {
            return this.parent.paymentMethod !== "card" || !value || expiryInFuture(value);
        }
    ),
    cvv: cardRequired(Yup.string(), "CVV is required").test(
        "cvv",
        "CVV must be 3 or 4 digits",
        function check(value) {
            return this.parent.paymentMethod !== "card" || !value || /^\d{3,4}$/.test(value);
        }
    ),
});

function TextField({ name, label, full, format, ...props }) {
    return (
        <Field name={name}>
            {({ field, meta, form }) => (
                <div className={`checkout-field ${full ? "checkout-field-full" : ""} ${meta.touched && meta.error ? "has-error" : ""}`}>
                    <label htmlFor={name}>{label}</label>
                    <input
                        id={name}
                        {...field}
                        {...props}
                        onChange={(event) => {
                            const value = format ? format(event.target.value) : event.target.value;
                            form.setFieldValue(name, value);
                        }}
                        aria-invalid={Boolean(meta.touched && meta.error)}
                    />
                    <ErrorMessage name={name} component="div" className="checkout-error" />
                </div>
            )}
        </Field>
    );
}

const formatCard = (value) =>
    value
        .replace(/\D/g, "")
        .slice(0, 19)
        .replace(/(\d{4})(?=\d)/g, "$1 ");

const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const formatDigits = (max) => (value) => value.replace(/\D/g, "").slice(0, max);

export default function Checkout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { items, promoCode } = useSelector((state) => state.cart);
    const user = useSelector((state) => state.auth.user);

    if (items.length === 0) {
        return (
            <main className="page">
                <PageHeader crumbs={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]} />
                <div className="surface-card">
                    <EmptyState
                        icon={FaShoppingCart}
                        title="Nothing to check out yet"
                        text="Your cart is empty. Add a few products and come back here to place your order."
                        actionTo="/products"
                        actionLabel="Browse products"
                    />
                </div>
            </main>
        );
    }

    // Demo accounts have placeholder names, so only registered shoppers get them prefilled.
    const isDemo = demoUsers.some((demo) => demo.id === user?.id);
    const [firstName = "", ...rest] = isDemo ? [] : (user?.name || "").split(" ");
    const isEmail = /@/.test(user?.emailOrUsername || "");

    return (
        <main className="page checkout-page">
            <PageHeader
                crumbs={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]}
                eyebrow="Secure checkout"
                title="Complete your order"
                subtitle="Enter your delivery details and choose how you'd like to pay."
            />

            <div className="checkout-demo-note">
                <FaShieldAlt />
                <span>
                    Demo checkout — nothing is charged and card details are never stored. Test card: <code>4242 4242 4242 4242</code>
                </span>
            </div>

            <Formik
                initialValues={{
                    firstName,
                    lastName: rest.join(" "),
                    email: isEmail ? user.emailOrUsername : "",
                    phone: user?.phone || "",
                    address: "",
                    city: user?.city || "",
                    zipCode: "",
                    delivery: "standard",
                    paymentMethod: "card",
                    cardholderName: "",
                    cardNumber: "",
                    expiryDate: "",
                    cvv: "",
                }}
                validationSchema={schema}
                onSubmit={async (values) => {
                    // Simulate the payment provider round-trip.
                    await new Promise((resolve) => setTimeout(resolve, 1100));

                    const finalTotals = calculateTotals(items, promoCode, values.delivery);
                    const id = `SS-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
                    const digits = values.cardNumber.replace(/\D/g, "");

                    dispatch(
                        placeOrder({
                            id,
                            userId: user.id,
                            createdAt: new Date().toISOString(),
                            items: items.map(({ id: itemId, title, price, thumbnail, quantity, category }) => ({
                                id: itemId,
                                title,
                                price,
                                thumbnail,
                                quantity,
                                category,
                            })),
                            shipping: {
                                firstName: values.firstName.trim(),
                                lastName: values.lastName.trim(),
                                email: values.email.trim(),
                                phone: values.phone.trim(),
                                address: values.address.trim(),
                                city: values.city.trim(),
                                zipCode: values.zipCode.trim(),
                            },
                            delivery: {
                                id: finalTotals.delivery.id,
                                label: finalTotals.delivery.label,
                                eta: finalTotals.delivery.eta,
                            },
                            payment:
                                values.paymentMethod === "card"
                                    ? { method: "card", label: `${cardBrand(digits)} •••• ${digits.slice(-4)}` }
                                    : { method: "cod", label: "Cash on delivery" },
                            totals: {
                                subtotal: finalTotals.subtotal,
                                discount: finalTotals.discount,
                                promo: finalTotals.promo,
                                shipping: finalTotals.shipping,
                                tax: finalTotals.tax,
                                total: finalTotals.total,
                            },
                        })
                    );

                    dispatch(clearCart());
                    toast.success("Order placed successfully!");
                    navigate(`/order-success/${id}`, { replace: true });
                }}
            >
                {({ values, setFieldValue, isSubmitting, submitCount, isValid }) => {
                    const totals = calculateTotals(items, promoCode, values.delivery);
                    return (
                    <Form className="checkout-layout" noValidate>
                        <div className="checkout-main">
                            <section className="checkout-section">
                                <div className="section-title">
                                    <div className="section-icon">
                                        <FaUser />
                                    </div>
                                    <div>
                                        <h2>Contact & shipping</h2>
                                        <p>Where should we deliver your order?</p>
                                    </div>
                                </div>

                                <div className="checkout-grid">
                                    <TextField name="firstName" label="First name" placeholder="Ahmed" autoComplete="given-name" />
                                    <TextField name="lastName" label="Last name" placeholder="Magdy" autoComplete="family-name" />
                                    <TextField name="email" label="Email" type="email" placeholder="name@example.com" autoComplete="email" />
                                    <TextField name="phone" label="Phone" type="tel" placeholder="+20 100 000 0000" autoComplete="tel" />
                                    <TextField name="address" label="Street address" full placeholder="12 Nile Street, Apt 4" autoComplete="street-address" />
                                    <TextField name="city" label="City" placeholder="Cairo" autoComplete="address-level2" />
                                    <TextField name="zipCode" label="Postal code" placeholder="11511" autoComplete="postal-code" />
                                </div>
                            </section>

                            <section className="checkout-section">
                                <div className="section-title">
                                    <div className="section-icon">
                                        <FaTruck />
                                    </div>
                                    <div>
                                        <h2>Delivery method</h2>
                                        <p>Standard shipping is free over {formatPrice(FREE_SHIPPING_THRESHOLD)}.</p>
                                    </div>
                                </div>

                                <div className="choice-grid">
                                    {DELIVERY_OPTIONS.map((option) => {
                                        const price = calculateTotals(items, promoCode, option.id).shipping;
                                        return (
                                            <label key={option.id} className={`choice-card ${values.delivery === option.id ? "active" : ""}`}>
                                                <input
                                                    type="radio"
                                                    name="delivery"
                                                    value={option.id}
                                                    checked={values.delivery === option.id}
                                                    onChange={() => setFieldValue("delivery", option.id)}
                                                />
                                                <span className="choice-body">
                                                    <strong>{option.label}</strong>
                                                    <small>{option.eta}</small>
                                                </span>
                                                <span className="choice-price">{price === 0 ? "Free" : formatPrice(price)}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </section>

                            <section className="checkout-section">
                                <div className="section-title">
                                    <div className="section-icon">
                                        <FaCreditCard />
                                    </div>
                                    <div>
                                        <h2>Payment</h2>
                                        <p>All transactions are simulated in this demo.</p>
                                    </div>
                                </div>

                                <div className="choice-grid">
                                    <label className={`choice-card ${values.paymentMethod === "card" ? "active" : ""}`}>
                                        <Field type="radio" name="paymentMethod" value="card" />
                                        <span className="choice-body">
                                            <strong>Credit / debit card</strong>
                                            <small>Visa, Mastercard, Amex</small>
                                        </span>
                                        <FaCreditCard className="choice-icon" />
                                    </label>
                                    <label className={`choice-card ${values.paymentMethod === "cod" ? "active" : ""}`}>
                                        <Field type="radio" name="paymentMethod" value="cod" />
                                        <span className="choice-body">
                                            <strong>Cash on delivery</strong>
                                            <small>Pay when it arrives</small>
                                        </span>
                                        <FaMoneyBillWave className="choice-icon" />
                                    </label>
                                </div>

                                {values.paymentMethod === "card" && (
                                    <div className="checkout-grid card-fields">
                                        <TextField name="cardholderName" label="Name on card" full placeholder="Ahmed Magdy" autoComplete="cc-name" />
                                        <TextField
                                            name="cardNumber"
                                            label={`Card number${values.cardNumber ? ` · ${cardBrand(values.cardNumber)}` : ""}`}
                                            full
                                            inputMode="numeric"
                                            placeholder="1234 5678 9012 3456"
                                            autoComplete="cc-number"
                                            format={formatCard}
                                        />
                                        <TextField name="expiryDate" label="Expiry" inputMode="numeric" placeholder="MM/YY" autoComplete="cc-exp" format={formatExpiry} />
                                        <TextField name="cvv" label="CVV" type="password" inputMode="numeric" placeholder="•••" autoComplete="cc-csc" format={formatDigits(4)} />
                                    </div>
                                )}
                            </section>

                            <div className="checkout-actions">
                                <Link to="/cart" className="btn-ghost-ss">
                                    <FaArrowLeft />
                                    Back to cart
                                </Link>
                                <button type="submit" className="btn-primary-ss place-order-btn" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <span className="btn-spinner" aria-hidden="true" /> Processing…
                                        </>
                                    ) : (
                                        <>
                                            <FaLock /> Place order · {formatPrice(totals.total)}
                                        </>
                                    )}
                                </button>
                            </div>
                            {submitCount > 0 && !isValid && (
                                <p className="checkout-form-error" role="alert">
                                    Please fix the highlighted fields above.
                                </p>
                            )}
                        </div>

                        <aside className="checkout-summary">
                            <div className="summary-header">
                                <h2>Order summary</h2>
                                <span>
                                    {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
                                </span>
                            </div>

                            <div className="summary-products">
                                {items.map((item) => (
                                    <div key={item.id} className="summary-product">
                                        <span className="summary-thumb">
                                            <img src={item.thumbnail} alt="" />
                                            <em>{item.quantity}</em>
                                        </span>
                                        <div className="summary-product-info">
                                            <h3>{item.title}</h3>
                                            <span>{formatPrice(item.price)} each</span>
                                        </div>
                                        <strong>{formatPrice(item.price * item.quantity)}</strong>
                                    </div>
                                ))}
                            </div>

                            <div className="summary-lines">
                                <div className="summary-line">
                                    <span>Subtotal</span>
                                    <strong>{formatPrice(totals.subtotal)}</strong>
                                </div>
                                {totals.discount > 0 && (
                                    <div className="summary-line discount">
                                        <span>Discount ({totals.promo})</span>
                                        <strong>−{formatPrice(totals.discount)}</strong>
                                    </div>
                                )}
                                <div className="summary-line">
                                    <span>{totals.delivery.label}</span>
                                    <strong>{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</strong>
                                </div>
                                <div className="summary-line">
                                    <span>Tax (8%)</span>
                                    <strong>{formatPrice(totals.tax)}</strong>
                                </div>
                            </div>

                            <div className="summary-grand">
                                <span>Total</span>
                                <strong>{formatPrice(totals.total)}</strong>
                            </div>

                            <div className="summary-security">
                                <FaShieldAlt />
                                <p>Your details are validated in the browser and never sent to a server.</p>
                            </div>
                        </aside>
                    </Form>
                    );
                }}
            </Formik>
        </main>
    );
}
