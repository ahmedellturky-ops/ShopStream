import { useMemo, useState } from "react";
import { FaFire } from "react-icons/fa";

import PageHeader from "../components/PageHeader";
import ProductCard from "../components/ProductCard";
import ProductGridSkeleton from "../components/ProductSkeleton";
import ErrorState from "../components/ErrorState";
import { Countdown } from "../components/DealsSection";
import { useCatalog } from "../hooks/useCatalog";

import "../styles/Pages.scss";

const thresholds = [
    { label: "All deals", min: 10 },
    { label: "15% +", min: 15 },
    { label: "18% +", min: 18 },
];

export default function Deals() {
    const { products, loading, error, retry } = useCatalog();
    const [min, setMin] = useState(10);

    const deals = useMemo(
        () =>
            products
                .filter((product) => product.discountPercentage >= min && product.stock > 0)
                .sort((a, b) => b.discountPercentage - a.discountPercentage),
        [products, min]
    );

    return (
        <main className="page">
            <PageHeader
                crumbs={[{ label: "Deals" }]}
                eyebrow="Today only"
                title="Deals of the day"
                subtitle="Hand-picked discounts across the whole store. Prices reset at midnight."
                action={<Countdown />}
            />

            <div className="deals-toolbar">
                <div className="featured-tabs" role="tablist" aria-label="Discount level">
                    {thresholds.map((item) => (
                        <button
                            key={item.min}
                            type="button"
                            role="tab"
                            aria-selected={min === item.min}
                            className={min === item.min ? "active" : ""}
                            onClick={() => setMin(item.min)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                {!loading && !error && (
                    <span className="deals-count">
                        <FaFire /> {deals.length} deals
                    </span>
                )}
            </div>

            {error ? (
                <ErrorState message={error} onRetry={retry} />
            ) : loading ? (
                <ProductGridSkeleton count={8} className="deals-page-grid" />
            ) : (
                <div className="deals-page-grid">
                    {deals.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </main>
    );
}
