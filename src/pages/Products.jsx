import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
    FaStar,
    FaChevronLeft,
    FaChevronRight,
    FaFilter,
    FaTimes,
    FaSearch,
} from "react-icons/fa";

import ProductCard from "../components/ProductCard";
import ProductGridSkeleton from "../components/ProductSkeleton";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";

import {
    getProducts,
    getProductCategories,
    setCategory,
    setPriceRange,
    setRating,
    setBrand,
    setSort,
    clearFilters,
    MAX_PRICE,
} from "../store/productSlice";
import { formatCategory } from "../utils/format";

import "../styles/Product.scss";

const LIMIT = 16;

const priceRanges = [
    { label: "Any price", min: 0, max: MAX_PRICE },
    { label: "Under $25", min: 0, max: 25 },
    { label: "$25 – $100", min: 25, max: 100 },
    { label: "$100 – $500", min: 100, max: 500 },
    { label: "$500 – $1,000", min: 500, max: 1000 },
    { label: "Over $1,000", min: 1000, max: MAX_PRICE },
];

const sortOptions = [
    { value: "default", label: "Featured", sortBy: "", order: "asc" },
    { value: "price-asc", label: "Price: Low to High", sortBy: "price", order: "asc" },
    { value: "price-desc", label: "Price: High to Low", sortBy: "price", order: "desc" },
    { value: "rating", label: "Highest Rated", sortBy: "rating", order: "desc" },
    { value: "discount", label: "Biggest Discount", sortBy: "discount", order: "desc" },
    { value: "title", label: "Name: A to Z", sortBy: "title", order: "asc" },
];

function pageList(current, total) {
    const pages = new Set([1, total, current - 1, current, current + 1]);
    const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);

    const result = [];
    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) result.push(`gap-${page}`);
        result.push(page);
    });
    return result;
}

export default function Products() {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();

    const {
        products,
        total,
        brands,
        isLoading,
        error,
        categories,
        categoriesLoading,
        categoriesError,
        category,
        sortBy,
        order,
        minPrice,
        maxPrice,
        minRating,
        brand,
    } = useSelector((state) => state.products);

    const [currentPage, setCurrentPage] = useState(1);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const urlSearch = searchParams.get("search") || "";
    const urlCategory = searchParams.get("category") || "";

    const totalPages = Math.max(1, Math.ceil(total / LIMIT));
    const firstProduct = total === 0 ? 0 : (currentPage - 1) * LIMIT + 1;
    const lastProduct = Math.min(currentPage * LIMIT, total);

    // A ?category= link (from Home or Categories) selects that category once.
    useEffect(() => {
        if (!urlCategory) return;

        dispatch(setCategory(urlCategory));
        setSearchParams(
            (params) => {
                params.delete("category");
                return params;
            },
            { replace: true }
        );
    }, [urlCategory, dispatch, setSearchParams]);

    // Back to page 1 whenever the result set changes.
    const filterKey = [urlSearch, category, sortBy, order, minPrice, maxPrice, minRating, brand].join("|");
    const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
    if (filterKey !== prevFilterKey) {
        setPrevFilterKey(filterKey);
        setCurrentPage(1);
    }

    useEffect(() => {
        dispatch(getProductCategories());
    }, [dispatch]);

    useEffect(() => {
        if (urlCategory) return; // wait until the URL category is applied

        dispatch(
            getProducts({
                limit: LIMIT,
                skip: (currentPage - 1) * LIMIT,
                search: urlSearch,
                category,
                sortBy,
                order,
                minPrice,
                maxPrice,
                minRating,
                brand,
            })
        );
    }, [dispatch, currentPage, urlSearch, urlCategory, category, sortBy, order, minPrice, maxPrice, minRating, brand, attempt]);

    useEffect(() => {
        document.body.classList.toggle("menu-open", filtersOpen);
        return () => document.body.classList.remove("menu-open");
    }, [filtersOpen]);

    function handlePageChange(page) {
        setCurrentPage(Math.min(Math.max(page, 1), totalPages));
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function handleCategoryChange(selected) {
        dispatch(setCategory(category === selected ? "" : selected));
    }

    function clearSearch() {
        setSearchParams({});
    }

    function handleClearFilters() {
        dispatch(clearFilters());
        setSearchParams({});
    }

    const currentSort =
        sortOptions.find((option) => option.sortBy === sortBy && (option.sortBy === "" || option.order === order))
            ?.value || "default";

    const activeRange = priceRanges.findIndex((range) => range.min === minPrice && range.max === maxPrice);

    const chips = [];
    if (urlSearch) chips.push({ key: "search", label: `“${urlSearch}”`, onRemove: clearSearch });
    if (category) chips.push({ key: "category", label: formatCategory(category), onRemove: () => dispatch(setCategory("")) });
    if (activeRange > 0) {
        chips.push({
            key: "price",
            label: priceRanges[activeRange].label,
            onRemove: () => dispatch(setPriceRange({ minPrice: 0, maxPrice: MAX_PRICE })),
        });
    }
    if (minRating > 0) chips.push({ key: "rating", label: `${minRating}★ & up`, onRemove: () => dispatch(setRating(0)) });
    if (brand) chips.push({ key: "brand", label: brand, onRemove: () => dispatch(setBrand("")) });

    const title = urlSearch
        ? `Results for “${urlSearch}”`
        : category
            ? formatCategory(category)
            : "All Products";

    return (
        <main className="products-page">
            <PageHeader
                crumbs={[{ label: "Products", to: category || urlSearch ? "/products" : undefined }, ...(category ? [{ label: formatCategory(category) }] : [])]}
                eyebrow="Shop"
                title={title}
                subtitle={
                    isLoading
                        ? "Loading products…"
                        : `Showing ${firstProduct}–${lastProduct} of ${total} ${total === 1 ? "result" : "results"}`
                }
            />

            <div className="products-toolbar">
                <button type="button" className="filters-toggle" onClick={() => setFiltersOpen(true)}>
                    <FaFilter />
                    Filters
                    {chips.length > 0 && <span className="filters-count">{chips.length}</span>}
                </button>

                <div className="active-chips">
                    {chips.length === 0 && (
                        <span className="toolbar-hint">{isLoading ? "Loading…" : `${total} products`}</span>
                    )}
                    {chips.map((chip) => (
                        <button key={chip.key} type="button" className="filter-chip" onClick={chip.onRemove}>
                            {chip.label}
                            <FaTimes aria-label="Remove filter" />
                        </button>
                    ))}
                    {chips.length > 1 && (
                        <button type="button" className="filter-chip-clear" onClick={handleClearFilters}>
                            Clear all
                        </button>
                    )}
                </div>

                <label className="products-sort">
                    <span>Sort by</span>
                    <select
                        value={currentSort}
                        onChange={(event) => {
                            const option = sortOptions.find((item) => item.value === event.target.value);
                            dispatch(setSort({ sortBy: option.sortBy, order: option.order }));
                        }}
                    >
                        {sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            <div className="products-layout">
                <div
                    className={`filters-backdrop ${filtersOpen ? "open" : ""}`}
                    onClick={() => setFiltersOpen(false)}
                    aria-hidden="true"
                />

                <aside className={`products-sidebar ${filtersOpen ? "open" : ""}`} aria-label="Filters">
                    <div className="sidebar-mobile-head">
                        <strong>Filters</strong>
                        <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="filter-section">
                        <h3 className="filter-title">Category</h3>

                        <div className="filter-options category-scroll">
                            {categoriesLoading && <span className="filter-note">Loading categories…</span>}
                            {categoriesError && <span className="filter-note">Couldn't load categories.</span>}

                            {!categoriesLoading &&
                                !categoriesError &&
                                categories.map((item) => (
                                    <label className="filter-option" key={item}>
                                        <input
                                            type="checkbox"
                                            checked={category === item}
                                            onChange={() => handleCategoryChange(item)}
                                        />
                                        <span>{formatCategory(item)}</span>
                                    </label>
                                ))}
                        </div>
                    </div>

                    <div className="filter-section">
                        <h3 className="filter-title">Price</h3>
                        <div className="filter-options">
                            {priceRanges.map((range, index) => (
                                <label className="filter-option" key={range.label}>
                                    <input
                                        type="radio"
                                        name="price"
                                        checked={activeRange === index || (index === 0 && activeRange === -1)}
                                        onChange={() => dispatch(setPriceRange({ minPrice: range.min, maxPrice: range.max }))}
                                    />
                                    <span>{range.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="filter-section">
                        <h3 className="filter-title">Customer rating</h3>
                        <div className="filter-options">
                            {[0, 4, 3, 2].map((rating) => (
                                <label className="filter-option" key={rating}>
                                    <input
                                        type="radio"
                                        name="rating"
                                        checked={minRating === rating}
                                        onChange={() => dispatch(setRating(rating))}
                                    />
                                    {rating === 0 ? (
                                        <span>Any rating</span>
                                    ) : (
                                        <span className="rating-stars">
                                            {Array.from({ length: 5 }, (_, star) => (
                                                <FaStar key={star} className={star < rating ? "on" : ""} />
                                            ))}
                                            <em>& up</em>
                                        </span>
                                    )}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="filter-section">
                        <h3 className="filter-title">Brand</h3>
                        <select
                            className="brand-select"
                            value={brand}
                            onChange={(event) => dispatch(setBrand(event.target.value))}
                            aria-label="Brand"
                        >
                            <option value="">All brands ({brands.length})</option>
                            {brand && !brands.includes(brand) && <option value={brand}>{brand}</option>}
                            {brands.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="sidebar-actions">
                        <button type="button" className="btn-ghost-ss sm block" onClick={handleClearFilters}>
                            Clear filters
                        </button>
                        <button type="button" className="btn-primary-ss sm block sidebar-apply" onClick={() => setFiltersOpen(false)}>
                            Show {total} results
                        </button>
                    </div>
                </aside>

                <section className="products-content" aria-live="polite" aria-busy={isLoading}>
                    {error ? (
                        <ErrorState message={error} onRetry={() => setAttempt((value) => value + 1)} />
                    ) : isLoading && products.length === 0 ? (
                        <ProductGridSkeleton count={8} />
                    ) : products.length === 0 ? (
                        <EmptyState
                            icon={FaSearch}
                            title="No products found"
                            text="Try a different search term or remove some filters."
                        >
                            <button type="button" className="btn-primary-ss" onClick={handleClearFilters}>
                                Clear all filters
                            </button>
                        </EmptyState>
                    ) : (
                        <div className={`products-grid ${isLoading ? "is-refreshing" : ""}`}>
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}

                    {!error && products.length > 0 && totalPages > 1 && (
                        <nav className="products-pagination" aria-label="Pagination">
                            <button
                                type="button"
                                className="products-page-btn"
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                aria-label="Previous page"
                            >
                                <FaChevronLeft />
                            </button>

                            {pageList(currentPage, totalPages).map((page) =>
                                typeof page === "string" ? (
                                    <span key={page} className="products-pagination-dots">
                                        …
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        key={page}
                                        className={`products-page-btn ${currentPage === page ? "active" : ""}`}
                                        onClick={() => handlePageChange(page)}
                                        aria-current={currentPage === page ? "page" : undefined}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                className="products-page-btn"
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                aria-label="Next page"
                            >
                                <FaChevronRight />
                            </button>
                        </nav>
                    )}
                </section>
            </div>
        </main>
    );
}
