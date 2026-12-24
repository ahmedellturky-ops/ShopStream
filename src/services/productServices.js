import { api } from "./axios";

// In-memory cache so filters, pages and revisits do not refetch the same data.
const cache = new Map();

async function cachedGet(url) {
    if (cache.has(url)) {
        return cache.get(url);
    }

    const request = api.get(url).then((response) => response.data);
    cache.set(url, request);

    try {
        return await request;
    } catch (error) {
        cache.delete(url);
        throw error;
    }
}

// All products (limit=0 returns the whole catalogue).
export function fetchAllProducts() {
    return cachedGet("/products?limit=0");
}

export function fetchProducts(limit = 15, skip = 0) {
    return cachedGet(`/products?limit=${limit}&skip=${skip}`);
}

export function fetchProductById(id) {
    return cachedGet(`/products/${encodeURIComponent(id)}`);
}

export function searchProducts(search) {
    return cachedGet(`/products/search?q=${encodeURIComponent(search)}&limit=0`);
}

export function fetchProductsByCategory(category, limit = 0) {
    return cachedGet(`/products/category/${encodeURIComponent(category)}?limit=${limit}`);
}

export function fetchProductCategories() {
    return cachedGet("/products/category-list");
}
