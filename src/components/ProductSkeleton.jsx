export function ProductCardSkeleton() {
    return (
        <div className="product-card product-card-skeleton" aria-hidden="true">
            <div className="skeleton skeleton-image" />
            <div className="product-content">
                <div className="skeleton skeleton-line short" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line tiny" />
                <div className="skeleton-row">
                    <div className="skeleton skeleton-line price" />
                    <div className="skeleton skeleton-button" />
                </div>
            </div>
        </div>
    );
}

export default function ProductGridSkeleton({ count = 8, className = "products-grid" }) {
    return (
        <div className={className} role="status" aria-label="Loading products">
            {Array.from({ length: count }, (_, index) => (
                <ProductCardSkeleton key={index} />
            ))}
        </div>
    );
}
