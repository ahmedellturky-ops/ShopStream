import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowRight, FaSearch } from "react-icons/fa";

import { searchProducts } from "../services/productServices";
import { formatCategory, formatPrice } from "../utils/format";

const MIN_CHARS = 2;
const MAX_RESULTS = 6;

/**
 * Search box with live product suggestions.
 * `onSearch(value)` runs for a plain submit; picking a suggestion opens that product.
 */
export default function SearchSuggest({ value, onChange, onSearch, className = "", placeholder = "Search products..." }) {
    const navigate = useNavigate();
    const listId = useId();
    const boxRef = useRef(null);

    const [focused, setFocused] = useState(false);
    const [results, setResults] = useState({ query: "", items: [], total: 0 });
    const [active, setActive] = useState(-1);

    const query = value.trim();
    const ready = query.length >= MIN_CHARS;

    useEffect(() => {
        if (!ready) return undefined;

        let alive = true;
        const timer = setTimeout(() => {
            searchProducts(query)
                .then((data) => {
                    if (!alive) return;
                    const items = data.products || [];
                    setResults({ query, items: items.slice(0, MAX_RESULTS), total: items.length });
                    setActive(-1);
                })
                .catch(() => alive && setResults({ query, items: [], total: 0 }));
        }, 220);

        return () => {
            alive = false;
            clearTimeout(timer);
        };
    }, [query, ready]);

    const loading = ready && results.query !== query;
    const open = focused && ready;
    const items = results.query === query ? results.items : [];

    function close() {
        setFocused(false);
        setActive(-1);
    }

    function pick(product) {
        close();
        navigate(`/products/${product.id}`);
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (active >= 0 && items[active]) {
            pick(items[active]);
            return;
        }
        close();
        onSearch(query);
    }

    function handleKeyDown(event) {
        if (!open) return;

        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((index) => (items.length ? (index + 1) % items.length : -1));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((index) => (items.length ? (index <= 0 ? items.length - 1 : index - 1) : -1));
        } else if (event.key === "Escape") {
            close();
        }
    }

    function highlight(title) {
        const index = title.toLowerCase().indexOf(query.toLowerCase());
        if (index < 0) return title;
        return (
            <>
                {title.slice(0, index)}
                <mark>{title.slice(index, index + query.length)}</mark>
                {title.slice(index + query.length)}
            </>
        );
    }

    return (
        <form
            ref={boxRef}
            className={`search-suggest ${className} ${open ? "is-open" : ""}`}
            onSubmit={handleSubmit}
            role="search"
            onBlur={(event) => {
                if (!boxRef.current?.contains(event.relatedTarget)) close();
            }}
        >
            <button type="submit" aria-label="Search products">
                <FaSearch />
            </button>
            <input
                type="search"
                placeholder={placeholder}
                aria-label="Search products"
                value={value}
                onChange={(event) => {
                    onChange(event.target.value);
                    setFocused(true);
                }}
                onFocus={() => setFocused(true)}
                onKeyDown={handleKeyDown}
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                autoComplete="off"
            />

            {open && (
                <div className="suggest-panel">
                    {loading && items.length === 0 ? (
                        <p className="suggest-status">Searching…</p>
                    ) : items.length === 0 ? (
                        <p className="suggest-status">
                            No products match <strong>“{query}”</strong>
                        </p>
                    ) : (
                        <ul id={listId} role="listbox" aria-label="Suggestions">
                            {items.map((product, index) => (
                                <li
                                    key={product.id}
                                    id={`${listId}-${index}`}
                                    role="option"
                                    aria-selected={index === active}
                                    className={index === active ? "active" : ""}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => pick(product)}
                                    onMouseEnter={() => setActive(index)}
                                >
                                    <img src={product.thumbnail} alt="" loading="lazy" />
                                    <span className="suggest-text">
                                        <span className="suggest-title">{highlight(product.title)}</span>
                                        <span className="suggest-meta">{formatCategory(product.category)}</span>
                                    </span>
                                    <span className="suggest-price">{formatPrice(product.price)}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {items.length > 0 && (
                        <button
                            type="button"
                            className="suggest-all"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                                close();
                                onSearch(query);
                            }}
                        >
                            {results.total === 1 ? "See the result" : `See all ${results.total} results`} for “{query}”
                            <FaArrowRight />
                        </button>
                    )}
                </div>
            )}
        </form>
    );
}
