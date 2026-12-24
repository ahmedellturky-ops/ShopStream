import { Link } from "react-router-dom";
import { FaReact, FaBolt, FaMobileAlt, FaMoon, FaShieldAlt, FaLayerGroup, FaArrowRight } from "react-icons/fa";

import PageHeader from "../components/PageHeader";

import "../styles/Pages.scss";

const features = [
    { icon: FaReact, title: "React 19 + Redux Toolkit", text: "Cart, wishlist, auth and orders live in typed slices and persist in the browser." },
    { icon: FaBolt, title: "Fast by design", text: "Route-level code splitting, cached API calls and skeleton loading states." },
    { icon: FaMobileAlt, title: "Responsive everywhere", text: "Layouts tuned for phones, tablets and wide desktop screens." },
    { icon: FaMoon, title: "Light & dark themes", text: "A theme toggle that remembers your choice between visits." },
    { icon: FaShieldAlt, title: "Validated forms", text: "Formik + Yup validation for sign-in, registration, checkout and contact." },
    { icon: FaLayerGroup, title: "Admin workspace", text: "Product, user and cart management screens for the store admin." },
];

const stats = [
    { value: "190+", label: "Products from the DummyJSON API" },
    { value: "24", label: "Shoppable categories" },
    { value: "20+", label: "Pages and flows" },
    { value: "100%", label: "Front-end — no backend required" },
];

export default function About() {
    return (
        <main className="page">
            <PageHeader
                crumbs={[{ label: "About" }]}
                eyebrow="About ShopStream"
                title="A modern storefront, built for a smooth shopping flow"
                subtitle="ShopStream is a front-end e-commerce project: browse a real product catalogue, filter and search it, save favourites, check out and track orders — all in the browser."
            />

            <section className="about-stats">
                {stats.map((stat) => (
                    <div key={stat.label} className="surface-card">
                        <strong>{stat.value}</strong>
                        <span>{stat.label}</span>
                    </div>
                ))}
            </section>

            <section className="about-features">
                {features.map(({ icon: Icon, title, text }) => (
                    <article key={title} className="surface-card feature-card">
                        <span className="feature-icon">
                            <Icon />
                        </span>
                        <h2>{title}</h2>
                        <p>{text}</p>
                    </article>
                ))}
            </section>

            <section className="surface-card about-cta">
                <div>
                    <h2>Ready to explore the catalogue?</h2>
                    <p>Search, filter by price, rating and brand, and find something you love.</p>
                </div>
                <Link to="/products" className="btn-primary-ss">
                    Start shopping
                    <FaArrowRight />
                </Link>
            </section>
        </main>
    );
}
