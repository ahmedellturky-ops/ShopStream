import { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";

import PageHeader from "../components/PageHeader";

import "../styles/Pages.scss";

const faqs = [
    {
        q: "Is this a real store?",
        a: "ShopStream is a front-end demo storefront. Products come from the public DummyJSON API, and no real payments or deliveries take place.",
    },
    {
        q: "How do I sign in?",
        a: "Create an account on the Register page, or use one of the demo accounts shown on the sign-in page (customer or admin).",
    },
    {
        q: "Where are my cart, wishlist and orders saved?",
        a: "Everything is saved in your browser's local storage, so it stays there when you refresh or come back later on the same device.",
    },
    {
        q: "Is there a discount code?",
        a: "Yes — use STREAM10 in your cart for 10% off, or WELCOME20 for 20% off orders over $200.",
    },
    {
        q: "How much is shipping?",
        a: "Standard shipping is free on orders over $100. Below that it's a flat $9.99, and express delivery is available at checkout.",
    },
    {
        q: "How does order tracking work?",
        a: "Once you place an order, it moves from Processing to Shipped to Delivered over time. You can follow it on the Orders page.",
    },
];

export default function Faq() {
    const [open, setOpen] = useState(0);

    return (
        <main className="page narrow">
            <PageHeader
                crumbs={[{ label: "FAQ" }]}
                eyebrow="Help center"
                title="Frequently asked questions"
                subtitle="Quick answers about accounts, orders, shipping and discounts."
            />

            <div className="faq-list">
                {faqs.map((item, index) => {
                    const isOpen = open === index;
                    return (
                        <div key={item.q} className={`faq-item surface-card ${isOpen ? "open" : ""}`}>
                            <button
                                type="button"
                                className="faq-question"
                                aria-expanded={isOpen}
                                aria-controls={`faq-${index}`}
                                onClick={() => setOpen(isOpen ? -1 : index)}
                            >
                                {item.q}
                                <FaChevronDown aria-hidden="true" />
                            </button>
                            <div id={`faq-${index}`} className="faq-answer" role="region" hidden={!isOpen}>
                                <p>{item.a}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <p className="faq-more">
                Still need help? <Link to="/contact">Contact us</Link>.
            </p>
        </main>
    );
}
