import { memo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaEye, FaFire, FaHeart, FaRegHeart, FaShoppingCart, FaStar } from "react-icons/fa";

import { addToCart } from "../store/cartSlice";
import { toggleWishlist } from "../store/wishlistSlice";
import { openCartDrawer, openQuickView } from "../store/uiSlice";
import { formatCategory, formatPrice, originalPrice } from "../utils/format";

import "../styles/ProductCard.scss";

function ProductCard({ product }) {
    const dispatch = useDispatch();

    const isInWishlist = useSelector((state) =>
        state.wishlist.items.some((item) => item.id === product.id)
    );

    const outOfStock = product.stock !== undefined && product.stock <= 0;
    const before = originalPrice(product);
    const discount = Math.round(product.discountPercentage || 0);
    const lowStock = !outOfStock && product.stock !== undefined && product.stock <= 10;

    function handleAddToCart() {
        dispatch(addToCart({ ...product, quantity: 1 }));
        dispatch(openCartDrawer(product.id));
    }

    function handleToggleWishlist() {
        dispatch(toggleWishlist(product));
        toast.success(
            isInWishlist ? "Removed from your wishlist" : "Saved to your wishlist",
            { id: `wish-${product.id}`, icon: isInWishlist ? "💔" : "❤️" }
        );
    }

    return (
        <article className="product-card">
            <div className="product-image-wrapper">
                {discount >= 1 && <span className="product-badge-discount">-{discount}%</span>}

                <button
                    type="button"
                    className={`wishlist-btn ${isInWishlist ? "active" : ""}`}
                    aria-label={isInWishlist ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
                    aria-pressed={isInWishlist}
                    onClick={handleToggleWishlist}
                >
                    {isInWishlist ? <FaHeart /> : <FaRegHeart />}
                </button>

                <Link to={`/products/${product.id}`} className="product-image-link" tabIndex={-1} aria-hidden="true">
                    <img
                        className="product-image"
                        src={product.thumbnail}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width="300"
                        height="300"
                    />
                </Link>

                <button
                    type="button"
                    className="quick-view-btn"
                    onClick={() => dispatch(openQuickView(product))}
                    aria-label={`Quick view ${product.title}`}
                >
                    <FaEye />
                    Quick view
                </button>
            </div>

            <div className="product-content">
                <span className="product-category">{formatCategory(product.category)}</span>

                <Link to={`/products/${product.id}`} className="product-title">
                    {product.title}
                </Link>

                <div className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
                    <FaStar />
                    <span>{Number(product.rating).toFixed(1)}</span>
                    {product.brand && <span className="product-brand">· {product.brand}</span>}
                </div>

                {lowStock && (
                    <span className="product-low-stock">
                        <FaFire />
                        Only {product.stock} left
                    </span>
                )}

                <div className="product-bottom">
                    <div className="product-prices">
                        <span className="product-price">{formatPrice(product.price)}</span>
                        {before && <span className="product-old-price">{formatPrice(before)}</span>}
                    </div>

                    <button
                        type="button"
                        className="cart-btn"
                        aria-label={outOfStock ? `${product.title} is out of stock` : `Add ${product.title} to cart`}
                        onClick={handleAddToCart}
                        disabled={outOfStock}
                    >
                        <FaShoppingCart />
                        <span className="Add-btn">{outOfStock ? "Sold out" : "Add"}</span>
                    </button>
                </div>
            </div>
        </article>
    );
}

export default memo(ProductCard);
