import { useMemo, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, A11y } from "swiper/modules";

import ProductCard from "./ProductCard";
import { ProductCardSkeleton } from "./ProductSkeleton";
import SectionHeading from "./SectionHeading";
import ErrorState from "./ErrorState";
import { useCatalog } from "../hooks/useCatalog";

import "swiper/css";
import "swiper/css/navigation";

const tabs = [
    { label: "Smartphones", category: "smartphones" },
    { label: "Laptops", category: "laptops" },
    { label: "Tablets", category: "tablets" },
    { label: "Accessories", category: "mobile-accessories" },
    { label: "Watches", category: "mens-watches" },
];

export default function FeaturedProducts() {
    const { products, loading, error, retry } = useCatalog();
    const [active, setActive] = useState(tabs[0].category);

    const featured = useMemo(
        () =>
            products
                .filter((product) => product.category === active)
                .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || b.rating - a.rating)
                .slice(0, 10),
        [products, active]
    );

    return (
        <section className="home-section featured-products">
            <SectionHeading
                eyebrow="Trending now"
                title="Featured Products"
                text="Top-rated picks from our most popular categories."
                linkTo={`/products?category=${active}`}
                linkLabel="View all"
            />

            <div className="featured-tabs" role="tablist" aria-label="Featured categories">
                {tabs.map((tab) => (
                    <button
                        key={tab.category}
                        type="button"
                        role="tab"
                        aria-selected={active === tab.category}
                        className={active === tab.category ? "active" : ""}
                        onClick={() => setActive(tab.category)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {error ? (
                <ErrorState message={error} onRetry={retry} />
            ) : (
                <Swiper
                    key={active}
                    modules={[Navigation, A11y]}
                    navigation
                    spaceBetween={16}
                    breakpoints={{
                        0: { slidesPerView: 1.15 },
                        480: { slidesPerView: 1.6 },
                        640: { slidesPerView: 2.2 },
                        900: { slidesPerView: 3 },
                        1200: { slidesPerView: 4 },
                    }}
                    className="featured-swiper"
                >
                    {loading
                        ? Array.from({ length: 4 }, (_, index) => (
                              <SwiperSlide key={index}>
                                  <ProductCardSkeleton />
                              </SwiperSlide>
                          ))
                        : featured.map((product) => (
                              <SwiperSlide key={product.id}>
                                  <ProductCard product={product} />
                              </SwiperSlide>
                          ))}
                </Swiper>
            )}
        </section>
    );
}
