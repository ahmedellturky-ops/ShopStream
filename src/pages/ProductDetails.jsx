import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
    FaHeart,
    FaRegHeart,
    FaMinus,
    FaPlus,
    FaStar,
    FaTruck,
    FaUndo,
    FaShieldAlt,
    FaCheckCircle,
    FaShareAlt,
    FaShoppingCart,
    FaBolt,
} from "react-icons/fa";

import { fetchProductById, fetchProductsByCategory } from "../services/productServices";
import { addToCart } from "../store/cartSlice";
import { toggleWishlist } from "../store/wishlistSlice";
import { formatCategory, formatDate, formatPrice, originalPrice } from "../utils/format";

import PageHeader from "../components/PageHeader";
import ProductCard from "../components/ProductCard";
import RecentlyViewed from "../components/RecentlyViewed";
import { openCartDrawer } from "../store/uiSlice";
import { addRecentlyViewed } from "../store/recentSlice";
import ErrorState from "../components/ErrorState";
import NotFound from "./NotFound";

import "../styles/ProductDetails.scss";

function Stars({ value }) {
    return (
        <span className="stars" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((star) => (
                <FaStar key={star} className={star <= Math.round(value) ? "filled" : ""} />
            ))}
        </span>
    );
}

function DetailsSkeleton() {
    return (
        <main className="product-details-page" aria-busy="true">
            <div className="product-details">
                <div className="skeleton details-skeleton-image" />
                <div className="product-info">
                    <div className="skeleton skeleton-line" style={{ width: "30%", height: 14 }} />
                    <div className="skeleton skeleton-line" style={{ width: "80%", height: 36, marginTop: 16 }} />
                    <div className="skeleton skeleton-line" style={{ width: "40%", height: 18, marginTop: 16 }} />
                    <div className="skeleton skeleton-line" style={{ width: "35%", height: 40, marginTop: 24 }} />
                    <div className="skeleton skeleton-line" style={{ width: "100%", height: 80, marginTop: 24 }} />
                    <div className="skeleton skeleton-line" style={{ width: "100%", height: 52, marginTop: 24 }} />
                </div>
            </div>
        </main>
    );
}

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [result, setResult] = useState({ id: null, product: null, error: null, notFound: false });
    const [activeImage, setActiveImage] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [tab, setTab] = useState("description");
    const [related, setRelated] = useState([]);
    const [attempt, setAttempt] = useState(0);

    const product = result.id === id ? result.product : null;
    const isLoading = result.id !== id;

    const isInWishlist = useSelector((state) =>
        state.wishlist.items.some((item) => String(item.id) === String(id))
    );
    const inCart = useSelector(
        (state) => state.cart.items.find((item) => String(item.id) === String(id))?.quantity || 0
    );

    useEffect(() => {
        let active = true;

        fetchProductById(id)
            .then((data) => {
                if (!active) return;
                setResult({ id, product: data, error: null, notFound: false });
                setActiveImage(data.images?.[0] || data.thumbnail);
                setQuantity(1);
                setTab("description");
                dispatch(addRecentlyViewed(data));
                document.title = `${data.title} — ShopStream`;
            })
            .catch((error) => {
                if (!active) return;
                setResult({
                    id,
                    product: null,
                    notFound: error.response?.status === 404 || error.response?.status === 400,
                    error: "We couldn't load this product. Please check your connection and try again.",
                });
            });

        return () => {
            active = false;
            document.title = "ShopStream — Modern Electronics Store";
        };
    }, [id, attempt, dispatch]);

    useEffect(() => {
        if (!product?.category) return;
        let active = true;

        fetchProductsByCategory(product.category)
            .then((data) => {
                if (active) {
                    setRelated((data.products || []).filter((item) => item.id !== product.id).slice(0, 4));
                }
            })
            .catch(() => active && setRelated([]));

        return () => {
            active = false;
        };
    }, [product]);

    const images = useMemo(
        () => (product?.images?.length ? product.images : product ? [product.thumbnail] : []),
        [product]
    );

    if (isLoading) return <DetailsSkeleton />;

    if (result.notFound) return <NotFound />;

    if (result.error || !product) {
        return (
            <main className="product-details-page">
                <ErrorState message={result.error} onRetry={() => {
                    setResult({ id: null, product: null, error: null, notFound: false });
                    setAttempt((value) => value + 1);
                }} />
            </main>
        );
    }

    const before = originalPrice(product);
    const stock = product.stock ?? 0;
    const maxQty = Math.max(0, Math.min(stock, 99) - inCart);
    const outOfStock = stock <= 0;
    const lowStock = stock > 0 && stock <= 10;

    function changeQuantity(delta) {
        setQuantity((current) => Math.min(Math.max(1, current + delta), Math.max(1, maxQty)));
    }

    function handleAddToCart(goToCart = false) {
        if (maxQty <= 0) {
            toast.error("You already have the maximum available quantity in your cart.");
            return;
        }

        dispatch(addToCart({ ...product, quantity: Math.min(quantity, maxQty) }));

        setQuantity(1);

        if (goToCart) {
            navigate("/cart");
        } else {
            dispatch(openCartDrawer(product.id));
        }
    }

    function handleWishlist() {
        dispatch(toggleWishlist(product));
        toast.success(isInWishlist ? "Removed from your wishlist" : "Saved to your wishlist", {
            id: `wish-${product.id}`,
            icon: isInWishlist ? "💔" : "❤️",
        });
    }

    async function handleShare() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            toast.success("Link copied to clipboard");
        } catch {
            toast.error("Couldn't copy the link");
        }
    }

    const reviews = product.reviews || [];

    const specs = [
        ["Brand", product.brand],
        ["Category", formatCategory(product.category)],
        ["SKU", product.sku],
        ["Weight", product.weight ? `${product.weight} g` : null],
        [
            "Dimensions",
            product.dimensions
                ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`
                : null,
        ],
        ["Warranty", product.warrantyInformation],
        ["Shipping", product.shippingInformation],
        ["Returns", product.returnPolicy],
        ["Minimum order", product.minimumOrderQuantity ? `${product.minimumOrderQuantity} unit(s)` : null],
    ].filter(([, value]) => value);

    return (
        <main className="product-details-page">
            <PageHeader
                crumbs={[
                    { label: "Products", to: "/products" },
                    { label: formatCategory(product.category), to: `/products?category=${product.category}` },
                    { label: product.title },
                ]}
                title=""
            />

            <section className="product-details">
                <div className="product-gallery">
                    <div className="product-main-image">
                        {before && (
                            <span className="details-discount">-{Math.round(product.discountPercentage)}%</span>
                        )}
                        <img src={activeImage || product.thumbnail} alt={product.title} />
                    </div>

                    {images.length > 1 && (
                        <div className="product-thumbnails">
                            {images.map((image, index) => (
                                <button
                                    type="button"
                                    key={image}
                                    className={`thumbnail-button ${activeImage === image ? "active" : ""}`}
                                    onClick={() => setActiveImage(image)}
                                    aria-label={`View image ${index + 1}`}
                                >
                                    <img src={image} alt="" loading="lazy" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="product-info">
                    <div className="product-info-top">
                        <Link to={`/products?category=${product.category}`} className="product-category">
                            {formatCategory(product.category)}
                        </Link>
                        {product.brand && <span className="product-brand-tag">{product.brand}</span>}
                    </div>

                    <h1>{product.title}</h1>

                    <div className="product-rating">
                        <Stars value={product.rating} />
                        <strong>{Number(product.rating).toFixed(1)}</strong>
                        <button type="button" className="link-btn" onClick={() => setTab("reviews")}>
                            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                        </button>
                    </div>

                    <div className="product-price-box">
                        <span className="product-price">{formatPrice(product.price)}</span>
                        {before && <span className="old-price">{formatPrice(before)}</span>}
                        {before && (
                            <span className="discount">
                                Save {formatPrice(before - product.price)}
                            </span>
                        )}
                    </div>

                    <p className="product-description">{product.description}</p>

                    <div className={`stock-status ${outOfStock ? "out" : lowStock ? "low" : "in"}`}>
                        <span className="stock-dot" />
                        {outOfStock
                            ? "Out of stock"
                            : lowStock
                                ? `Only ${stock} left — order soon`
                                : `In stock (${stock} available)`}
                    </div>

                    <div className="purchase-row">
                        <div className="quantity-control" aria-label="Quantity">
                            <button
                                type="button"
                                onClick={() => changeQuantity(-1)}
                                disabled={quantity <= 1}
                                aria-label="Decrease quantity"
                            >
                                <FaMinus />
                            </button>
                            <span aria-live="polite">{quantity}</span>
                            <button
                                type="button"
                                onClick={() => changeQuantity(1)}
                                disabled={quantity >= maxQty}
                                aria-label="Increase quantity"
                            >
                                <FaPlus />
                            </button>
                        </div>

                        <button
                            type="button"
                            className="btn-primary-ss add-to-cart-btn"
                            onClick={() => handleAddToCart(false)}
                            disabled={outOfStock}
                        >
                            <FaShoppingCart />
                            Add to cart
                        </button>

                        <button
                            type="button"
                            className={`icon-square ${isInWishlist ? "active" : ""}`}
                            onClick={handleWishlist}
                            aria-pressed={isInWishlist}
                            aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                        >
                            {isInWishlist ? <FaHeart /> : <FaRegHeart />}
                        </button>

                        <button type="button" className="icon-square" onClick={handleShare} aria-label="Copy product link">
                            <FaShareAlt />
                        </button>
                    </div>

                    <button
                        type="button"
                        className="btn-ghost-ss block buy-now-btn"
                        onClick={() => handleAddToCart(true)}
                        disabled={outOfStock}
                    >
                        <FaBolt />
                        Buy now
                    </button>

                    {inCart > 0 && (
                        <p className="in-cart-note">
                            <FaCheckCircle /> {inCart} already in your <Link to="/cart">cart</Link>
                        </p>
                    )}

                    <div className="product-benefits">
                        <div className="benefit">
                            <FaTruck />
                            <div>
                                <strong>Delivery</strong>
                                <span>{product.shippingInformation || "Ships in 3–5 days"}</span>
                            </div>
                        </div>
                        <div className="benefit">
                            <FaUndo />
                            <div>
                                <strong>Returns</strong>
                                <span>{product.returnPolicy || "30-day returns"}</span>
                            </div>
                        </div>
                        <div className="benefit">
                            <FaShieldAlt />
                            <div>
                                <strong>Warranty</strong>
                                <span>{product.warrantyInformation || "Manufacturer warranty"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="details-tabs">
                <div className="details-tab-list" role="tablist">
                    {[
                        ["description", "Description"],
                        ["specs", "Specifications"],
                        ["reviews", `Reviews (${reviews.length})`],
                    ].map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={tab === key}
                            className={tab === key ? "active" : ""}
                            onClick={() => setTab(key)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="details-tab-panel" role="tabpanel">
                    {tab === "description" && (
                        <div className="tab-description">
                            <p>{product.description}</p>
                            {product.tags?.length > 0 && (
                                <div className="tag-list">
                                    {product.tags.map((tagName) => (
                                        <span key={tagName}>#{tagName}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {tab === "specs" && (
                        <dl className="spec-table">
                            {specs.map(([label, value]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}

                    {tab === "reviews" && (
                        <div className="reviews">
                            {reviews.length === 0 ? (
                                <p className="muted">No reviews yet.</p>
                            ) : (
                                <>
                                    <div className="reviews-summary">
                                        <strong>{Number(product.rating).toFixed(1)}</strong>
                                        <div>
                                            <Stars value={product.rating} />
                                            <span>Based on {reviews.length} reviews</span>
                                        </div>
                                    </div>
                                    {reviews.map((review, index) => (
                                        <article className="review" key={`${review.reviewerName}-${index}`}>
                                            <div className="review-avatar" aria-hidden="true">
                                                {review.reviewerName?.[0] || "?"}
                                            </div>
                                            <div>
                                                <div className="review-head">
                                                    <strong>{review.reviewerName}</strong>
                                                    <span>{formatDate(review.date)}</span>
                                                </div>
                                                <Stars value={review.rating} />
                                                <p>{review.comment}</p>
                                            </div>
                                        </article>
                                    ))}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {related.length > 0 && (
                <section className="related-products">
                    <div className="section-heading-inline">
                        <h2>You may also like</h2>
                        <Link to={`/products?category=${product.category}`}>See more in {formatCategory(product.category)}</Link>
                    </div>
                    <div className="related-grid">
                        {related.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </section>
            )}

            <RecentlyViewed excludeId={product.id} className="" />
        </main>
    );
}
