import { Link } from "react-router-dom";
import {
    FaGithub,
    FaEnvelope,
    FaQuestionCircle,
    FaCcVisa,
    FaCcMastercard,
    FaCcPaypal,
    FaCcApplePay,
} from "react-icons/fa";

import "../styles/Footer.scss";

const columns = [
    {
        title: "Shop",
        links: [
            { to: "/products", label: "All products" },
            { to: "/categories", label: "Categories" },
            { to: "/deals", label: "Today's deals" },
            { to: "/wishlist", label: "Wishlist" },
        ],
    },
    {
        title: "Account",
        links: [
            { to: "/profile", label: "My profile" },
            { to: "/orders", label: "Order history" },
            { to: "/cart", label: "Shopping cart" },
            { to: "/login", label: "Sign in" },
        ],
    },
    {
        title: "Company",
        links: [
            { to: "/about", label: "About" },
            { to: "/contact", label: "Contact" },
            { to: "/faq", label: "FAQ" },
        ],
    },
    {
        title: "Legal",
        links: [
            { to: "/privacy", label: "Privacy policy" },
            { to: "/terms", label: "Terms & conditions" },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-brand">
                    <Link to="/" className="footer-logo">
                        <span className="footer-logo-mark" aria-hidden="true">
                            <svg viewBox="0 0 64 64">
                                <path d="M20 24h28l-3 18a4 4 0 0 1-4 3.4H27a4 4 0 0 1-4-3.4L20 24Z" />
                                <path d="M26 24v-2a6 6 0 0 1 12 0v2" />
                            </svg>
                        </span>
                        ShopStream
                    </Link>

                    <p>
                        Your destination for modern technology, quality products and
                        everyday essentials, all in one smooth shopping experience.
                    </p>

                    <div className="footer-social">
                        <a
                            href="https://github.com/ahmedellturky-ops/ShopStream"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="ShopStream source code on GitHub"
                        >
                            <FaGithub />
                        </a>
                        <Link to="/contact" aria-label="Contact us">
                            <FaEnvelope />
                        </Link>
                        <Link to="/faq" aria-label="Frequently asked questions">
                            <FaQuestionCircle />
                        </Link>
                    </div>
                </div>

                <div className="footer-links">
                    {columns.map((column) => (
                        <div key={column.title}>
                            <h3>{column.title}</h3>
                            {column.links.map((link) => (
                                <Link key={link.to} to={link.to}>
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <div className="footer-bottom">
                <span>© {new Date().getFullYear()} ShopStream. Demo storefront — no real payments are processed.</span>

                <div className="footer-payments" aria-label="Accepted payment methods">
                    <FaCcVisa title="Visa" />
                    <FaCcMastercard title="Mastercard" />
                    <FaCcPaypal title="PayPal" />
                    <FaCcApplePay title="Apple Pay" />
                </div>
            </div>
        </footer>
    );
}
