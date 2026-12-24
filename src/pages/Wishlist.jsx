import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaHeart, FaShoppingCart, FaTrash } from "react-icons/fa";

import ProductCard from "../components/ProductCard";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";

import { clearWishlist } from "../store/wishlistSlice";
import { addToCart } from "../store/cartSlice";

import "../styles/Wishlist.scss";

export default function Wishlist() {
    const dispatch = useDispatch();
    const items = useSelector((state) => state.wishlist.items);

    const available = items.filter((item) => item.stock === undefined || item.stock > 0);

    function handleMoveAll() {
        available.forEach((item) => dispatch(addToCart({ ...item, quantity: 1 })));
        toast.success(`${available.length} ${available.length === 1 ? "item" : "items"} added to your cart`);
    }

    return (
        <main className="page wishlist-page">
            <PageHeader
                crumbs={[{ label: "Wishlist" }]}
                eyebrow="Saved for later"
                title="My wishlist"
                subtitle={
                    items.length
                        ? `${items.length} ${items.length === 1 ? "item" : "items"} saved — tap the heart to remove one.`
                        : "Your favourite products, all in one place."
                }
                action={
                    items.length > 0 && (
                        <div className="wishlist-actions">
                            <button type="button" className="btn-ghost-ss sm" onClick={() => {
                                dispatch(clearWishlist());
                                toast.success("Wishlist cleared");
                            }}>
                                <FaTrash /> Clear
                            </button>
                            <button type="button" className="btn-primary-ss sm" onClick={handleMoveAll} disabled={available.length === 0}>
                                <FaShoppingCart /> Add all to cart
                            </button>
                        </div>
                    )
                }
            />

            {items.length === 0 ? (
                <div className="surface-card">
                    <EmptyState
                        icon={FaHeart}
                        title="Your wishlist is empty"
                        text="Tap the heart on any product to save it here for later."
                        actionTo="/products"
                        actionLabel="Explore products"
                    />
                </div>
            ) : (
                <div className="wishlist-grid">
                    {items.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </main>
    );
}
