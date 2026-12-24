import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaHeart, FaMinus, FaPlus, FaRegHeart, FaShoppingCart, FaStar, FaTimes } from "react-icons/fa";

import { addToCart } from "../store/cartSlice";
import { toggleWishlist } from "../store/wishlistSlice";
import { closeQuickView, openCartDrawer } from "../store/uiSlice";
import { fetchProductById } from "../services/productServices";
import { formatCategory, formatPrice, originalPrice } from "../utils/format";

import "../styles/Overlays.scss";

function QuickViewBody({ product: initial }) {
    const dispatch = useDispatch();
    const closeRef = useRef(null);

    // Slim products (wishlist, recently viewed) have no gallery: load the full record.
    const [full, setFull] = useState(initial.images ? initial : null);
    const product = full || initial;

    const [image, setImage] = useState(initial.images?.[0] || initial.thumbnail);
    const [quantity, setQuantity] = useState(1);

    const isInWishlist = useSelector((state) => state.wishlist.items.some((item) => item.id === product.id));
    const inCart = useSelector((state) => state.cart.items.find((item) => item.id === product.id)?.quantity || 0);

    useEffect(() => {
        closeRef.current?.focus();
        if (initial.images) return undefined;

        let active = true;
        fetchProductById(initial.id)
            .then((data) => active && setFull(data))
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [initial]);

    const images = product.images?.length ? product.images.slice(0, 4) : [product.thumbnail];
    const stock = product.stock ?? 0;
    const maxQty = Math.max(0, Math.min(stock, 99) - inCart);
    const outOfStock = stock <= 0;
    const lowStock = stock > 0 && stock <= 10;
    const before = originalPrice(product);
    const discount = Math.round(product.discountPercentage || 0);

    function handleAdd() {
        if (maxQty <= 0) {
            toast.error("You already have the maximum available quantity in your cart.");
            return;
        }
        dispatch(addToCart({ ...product, quantity: Math.min(quantity, maxQty) }));
        dispatch(closeQuickView());
        dispatch(openCartDrawer(product.id));
    }

    function handleWishlist() {
        dispatch(toggleWishlist(product));
        toast.success(isInWishlist ? "Removed from your wishlist" : "Saved to your wishlist", {
            id: `wish-${product.id}`,
            icon: isInWishlist ? "💔" : "❤️",
        });
    }

    return (
        <div className="quick-view" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.title}`}>
            <button
                ref={closeRef}
                type="button"
                className="overlay-close quick-view-close"
                onClick={() => dispatch(closeQuickView())}
                aria-label="Close quick view"
            >
                <FaTimes />
            </button>

            <div className="quick-view-gallery">
                <div className="quick-view-main">
                    {discount >= 1 && <span className="hot-badge">-{discount}%</span>}
                    <img src={image} alt={product.title} />
                </div>
                {images.length > 1 && (
                    <div className="quick-view-thumbs">
                        {images.map((src) => (
                            <button
                                key={src}
                                type="button"
                                className={src === image ? "active" : ""}
                                onClick={() => setImage(src)}
                                aria-label="Show image"
                            >
                                <img src={src} alt="" loading="lazy" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="quick-view-info">
                <span className="quick-view-category">
                    {formatCategory(product.category)}
                    {product.brand && <em>{product.brand}</em>}
                </span>
                <h2>{product.title}</h2>

                <div className="quick-view-rating">
                    <FaStar />
                    <strong>{Number(product.rating || 0).toFixed(1)}</strong>
                    {product.reviews?.length > 0 && <span>· {product.reviews.length} reviews</span>}
                </div>

                <div className="quick-view-price">
                    <strong>{formatPrice(product.price)}</strong>
                    {before && <s>{formatPrice(before)}</s>}
                    {before && <span className="save">Save {formatPrice(before - product.price)}</span>}
                </div>

                {product.description && <p className="quick-view-desc">{product.description}</p>}

                <div className={`quick-view-stock ${outOfStock ? "out" : lowStock ? "low" : "in"}`}>
                    {outOfStock ? "Out of stock" : lowStock ? `Hurry — only ${stock} left` : "In stock, ready to ship"}
                </div>

                <div className="quick-view-actions">
                    <div className="mini-qty large">
                        <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                        >
                            <FaMinus />
                        </button>
                        <span>{quantity}</span>
                        <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(Math.max(1, maxQty), q + 1))}
                            disabled={quantity >= maxQty}
                            aria-label="Increase quantity"
                        >
                            <FaPlus />
                        </button>
                    </div>

                    <button type="button" className="btn-primary-ss quick-view-add" onClick={handleAdd} disabled={outOfStock}>
                        <FaShoppingCart />
                        {outOfStock ? "Sold out" : "Add to cart"}
                    </button>

                    <button
                        type="button"
                        className={`quick-view-wish ${isInWishlist ? "active" : ""}`}
                        onClick={handleWishlist}
                        aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                        aria-pressed={isInWishlist}
                    >
                        {isInWishlist ? <FaHeart /> : <FaRegHeart />}
                    </button>
                </div>

                <Link
                    to={`/products/${product.id}`}
                    className="quick-view-link"
                    onClick={() => dispatch(closeQuickView())}
                >
                    View full details →
                </Link>
            </div>
        </div>
    );
}

export default function QuickView() {
    const dispatch = useDispatch();
    const product = useSelector((state) => state.ui.quickView);

    useEffect(() => {
        if (!product) return undefined;

        document.body.classList.add("overlay-open");
        function onKey(event) {
            if (event.key === "Escape") dispatch(closeQuickView());
        }
        window.addEventListener("keydown", onKey);

        return () => {
            document.body.classList.remove("overlay-open");
            window.removeEventListener("keydown", onKey);
        };
    }, [product, dispatch]);

    if (!product) return null;

    return (
        <div className="quick-view-layer" onMouseDown={(event) => event.target === event.currentTarget && dispatch(closeQuickView())}>
            <QuickViewBody key={product.id} product={product} />
        </div>
    );
}
