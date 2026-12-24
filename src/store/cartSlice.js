import { createSlice } from "@reduxjs/toolkit";
import { readJSON, writeJSON } from "../utils/storage";

const CART_KEY = "cart";
const PROMO_KEY = "shopstream-promo";

function loadCart() {
    const items = readJSON(CART_KEY, []);
    return Array.isArray(items) ? items : [];
}

// Keep only what the cart needs, so localStorage stays small.
function toCartItem(product, quantity) {
    return {
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        category: product.category,
        brand: product.brand || "",
        stock: product.stock ?? 99,
        discountPercentage: product.discountPercentage || 0,
        quantity,
    };
}

function maxFor(item) {
    return Math.max(1, Math.min(item.stock ?? 99, 99));
}

const cartSlice = createSlice({
    name: "cart",

    initialState: {
        items: loadCart(),
        promoCode: readJSON(PROMO_KEY, "") || "",
    },

    reducers: {
        addToCart: (state, action) => {
            const product = action.payload;
            const quantity = product.quantity || 1;

            const existing = state.items.find((item) => item.id === product.id);

            if (existing) {
                existing.quantity = Math.min(existing.quantity + quantity, maxFor(existing));
            } else {
                const item = toCartItem(product, quantity);
                item.quantity = Math.min(item.quantity, maxFor(item));
                state.items.push(item);
            }

            writeJSON(CART_KEY, state.items);
        },

        increaseQuantity: (state, action) => {
            const item = state.items.find((product) => product.id === action.payload);
            if (item && item.quantity < maxFor(item)) {
                item.quantity += 1;
            }
            writeJSON(CART_KEY, state.items);
        },

        decreaseQuantity: (state, action) => {
            const item = state.items.find((product) => product.id === action.payload);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
            }
            writeJSON(CART_KEY, state.items);
        },

        removeFromCart: (state, action) => {
            state.items = state.items.filter((product) => product.id !== action.payload);
            writeJSON(CART_KEY, state.items);
        },

        clearCart: (state) => {
            state.items = [];
            state.promoCode = "";
            writeJSON(CART_KEY, state.items);
            writeJSON(PROMO_KEY, "");
        },

        applyPromo: (state, action) => {
            state.promoCode = action.payload;
            writeJSON(PROMO_KEY, action.payload);
        },

        dropPromo: (state) => {
            state.promoCode = "";
            writeJSON(PROMO_KEY, "");
        },
    },
});

export const {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    dropPromo,
} = cartSlice.actions;

export function getCartMax(item) {
    return maxFor(item);
}

export default cartSlice.reducer;
