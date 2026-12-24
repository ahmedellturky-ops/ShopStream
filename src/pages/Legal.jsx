import PageHeader from "../components/PageHeader";

import "../styles/Pages.scss";

const content = {
    privacy: {
        title: "Privacy policy",
        subtitle: "How ShopStream handles your information.",
        sections: [
            {
                h: "What we store",
                p: "ShopStream runs entirely in your browser. Your account, cart, wishlist, orders, theme and newsletter preference are saved in your browser's local storage on this device only.",
            },
            {
                h: "What we don't collect",
                p: "No information is sent to a ShopStream server. Product data is requested from the public DummyJSON API. Payment fields on the checkout page are only validated, never stored or sent anywhere.",
            },
            {
                h: "Your control",
                p: "You can sign out at any time, and clearing your browser's site data removes everything ShopStream saved.",
            },
        ],
    },
    terms: {
        title: "Terms & conditions",
        subtitle: "The rules for using this demo storefront.",
        sections: [
            {
                h: "Demo service",
                p: "ShopStream is a portfolio project. Products, prices and stock come from a public test API, and no real orders, payments or deliveries take place.",
            },
            {
                h: "Accounts",
                p: "Accounts you register exist only in your browser. Please don't use a password you use anywhere else.",
            },
            {
                h: "Discount codes",
                p: "Promo codes such as STREAM10 and WELCOME20 are for demonstration and can change at any time.",
            },
        ],
    },
};

export default function Legal({ type = "privacy" }) {
    const page = content[type] || content.privacy;

    return (
        <main className="page narrow">
            <PageHeader crumbs={[{ label: page.title }]} eyebrow="Legal" title={page.title} subtitle={page.subtitle} />

            <article className="surface-card legal-card">
                {page.sections.map((section) => (
                    <section key={section.h}>
                        <h2>{section.h}</h2>
                        <p>{section.p}</p>
                    </section>
                ))}
                <p className="legal-updated">Last updated: December 2026</p>
            </article>
        </main>
    );
}
