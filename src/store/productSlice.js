import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
    fetchAllProducts,
    fetchProductsByCategory,
    searchProducts,
    fetchProductCategories,
} from "../services/productServices";

export const MAX_PRICE = 40000;

const defaultFilters = {
    search: "",
    category: "",
    sortBy: "",
    order: "asc",
    minPrice: 0,
    maxPrice: MAX_PRICE,
    minRating: 0,
    brand: "",
};

function errorMessage(error, fallback) {
    if (error?.code === "ECONNABORTED") return "The request timed out. Please try again.";
    if (!error?.response) return "Network error — check your connection and try again.";
    return error.response?.data?.message || fallback;
}

// =====================================================
// GET PRODUCTS — fetch once, then filter, sort and page locally
// =====================================================

export const getProducts = createAsyncThunk(
    "products/getProducts",

    async (
        {
            limit = 16,
            skip = 0,
            search = "",
            category = "",
            sortBy = "",
            order = "asc",
            minPrice = 0,
            maxPrice = MAX_PRICE,
            minRating = 0,
            brand = "",
        },
        { rejectWithValue }
    ) => {
        try {
            let data;

            if (search.trim()) {
                data = await searchProducts(search.trim());
            } else if (category) {
                data = await fetchProductsByCategory(category);
            } else {
                data = await fetchAllProducts();
            }

            let products = (data.products || []).filter((product) =>
                category && search.trim() ? product.category === category : true
            );

            // Brands available before the brand filter is applied.
            const brands = [
                ...new Set(products.map((product) => product.brand).filter(Boolean)),
            ].sort((a, b) => a.localeCompare(b));

            products = products.filter(
                (product) => product.price >= minPrice && product.price <= maxPrice
            );

            if (minRating > 0) {
                products = products.filter((product) => product.rating >= minRating);
            }

            if (brand) {
                products = products.filter((product) => product.brand === brand);
            }

            const direction = order === "desc" ? -1 : 1;

            if (sortBy === "price") {
                products = [...products].sort((a, b) => (a.price - b.price) * direction);
            } else if (sortBy === "rating") {
                products = [...products].sort((a, b) => (a.rating - b.rating) * direction);
            } else if (sortBy === "title") {
                products = [...products].sort((a, b) => a.title.localeCompare(b.title) * direction);
            } else if (sortBy === "discount") {
                products = [...products].sort(
                    (a, b) => (a.discountPercentage - b.discountPercentage) * direction
                );
            }

            return {
                products: products.slice(skip, skip + limit),
                total: products.length,
                brands,
                limit,
                skip,
            };
        } catch (error) {
            return rejectWithValue(errorMessage(error, "Failed to load products."));
        }
    }
);

// =====================================================
// GET PRODUCT CATEGORIES
// =====================================================

export const getProductCategories = createAsyncThunk(
    "products/getProductCategories",

    async (_, { rejectWithValue }) => {
        try {
            return await fetchProductCategories();
        } catch (error) {
            return rejectWithValue(errorMessage(error, "Failed to load categories."));
        }
    },

    {
        // Categories never change during a session.
        condition: (_, { getState }) => {
            const { categories, categoriesLoading } = getState().products;
            return !categoriesLoading && categories.length === 0;
        },
    }
);

// =====================================================
// SLICE
// =====================================================

const productSlice = createSlice({
    name: "products",

    initialState: {
        products: [],
        total: 0,
        limit: 16,
        skip: 0,

        categories: [],
        brands: [],

        ...defaultFilters,

        isLoading: false,
        error: null,
        requestId: null,

        categoriesLoading: false,
        categoriesError: null,
    },

    reducers: {
        setSearch: (state, action) => {
            state.search = action.payload;
        },

        setCategory: (state, action) => {
            state.category = action.payload;
            state.brand = "";
        },

        setSort: (state, action) => {
            state.sortBy = action.payload.sortBy;
            state.order = action.payload.order;
        },

        setPriceRange: (state, action) => {
            state.minPrice = action.payload.minPrice;
            state.maxPrice = action.payload.maxPrice;
        },

        setRating: (state, action) => {
            state.minRating = action.payload;
        },

        setBrand: (state, action) => {
            state.brand = action.payload;
        },

        clearFilters: (state) => {
            Object.assign(state, defaultFilters);
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(getProducts.pending, (state, action) => {
                state.isLoading = true;
                state.error = null;
                state.requestId = action.meta.requestId;
            })
            .addCase(getProducts.fulfilled, (state, action) => {
                // Ignore responses from requests that were superseded.
                if (state.requestId !== action.meta.requestId) return;

                state.isLoading = false;
                state.products = action.payload.products;
                state.total = action.payload.total;
                state.brands = action.payload.brands;
                state.limit = action.payload.limit;
                state.skip = action.payload.skip;
            })
            .addCase(getProducts.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;

                state.isLoading = false;
                state.error = action.payload || "Failed to load products.";
            });

        builder
            .addCase(getProductCategories.pending, (state) => {
                state.categoriesLoading = true;
                state.categoriesError = null;
            })
            .addCase(getProductCategories.fulfilled, (state, action) => {
                state.categoriesLoading = false;
                state.categories = action.payload;
            })
            .addCase(getProductCategories.rejected, (state, action) => {
                state.categoriesLoading = false;
                state.categoriesError = action.payload;
            });
    },
});

export const {
    setSearch,
    setCategory,
    setSort,
    setPriceRange,
    setRating,
    setBrand,
    clearFilters,
} = productSlice.actions;

export default productSlice.reducer;
