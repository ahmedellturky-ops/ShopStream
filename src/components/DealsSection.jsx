import { useMemo } from "react";

import ProductCard from "./ProductCard";
import { ProductCardSkeleton } from "./ProductSkeleton";
import SectionHeading from "./SectionHeading";
import { useCatalog } from "../hooks/useCatalog";
import { useCountdown } from "../hooks/useCountdown";

export function Countdown() {
    const { hours, minutes, seconds } = useCountdown();

    return (
        <div className="countdown" aria-label={`Deals end in ${hours} hours ${minutes} minutes`}>
            <span className="countdown-label">Ends in</span>
            {[hours, minutes, seconds].map((value, index) => (
                <span key={index} className="countdown-box">
                    {value}
                </span>
            ))}
        </div>
    );
}

export default function DealsSection() {
    const { products, loading, error } = useCatalog();

    const deals = useMemo(
        () =>
            [...products]
                .filter((product) => product.stock > 0)
                .sort((a, b) => b.discountPercentage - a.discountPercentage)
                .slice(0, 4),
        [products]
    );

    if (error) return null;

    return (
        <section className="home-section deals-section">
            <SectionHeading
                eyebrow="Limited time"
                title="Deals of the Day"
                text="The biggest discounts in the store, refreshed every day."
                linkTo="/deals"
                linkLabel="All deals"
            >
                <Countdown />
            </SectionHeading>

            <div className="deals-grid">
                {loading
                    ? Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)
                    : deals.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
        </section>
    );
}
