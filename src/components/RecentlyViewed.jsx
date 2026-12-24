import { useDispatch, useSelector } from "react-redux";

import ProductCard from "./ProductCard";
import SectionHeading from "./SectionHeading";
import { clearRecentlyViewed } from "../store/recentSlice";

// Products the shopper opened lately, saved in the browser.
export default function RecentlyViewed({ excludeId, className = "home-section" }) {
    const dispatch = useDispatch();
    const items = useSelector((state) => state.recent.items)
        .filter((item) => String(item.id) !== String(excludeId))
        .slice(0, 4);

    if (items.length === 0) return null;

    return (
        <section className={`${className} recent-section`}>
            <SectionHeading eyebrow="Pick up where you left off" title="Recently viewed">
                <button type="button" className="recent-clear" onClick={() => dispatch(clearRecentlyViewed())}>
                    Clear history
                </button>
            </SectionHeading>

            <div className="recent-grid">
                {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </section>
    );
}
