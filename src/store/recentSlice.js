import { createSlice } from "@reduxjs/toolkit";
import { readJSON, writeJSON } from "../utils/storage";

const RECENT_KEY = "shopstream-recent";
const MAX_RECENT = 12;

function loadRecent() {
    const items = readJSON(RECENT_KEY, []);
    return Array.isArray(items) ? items : [];
}

const recentSlice = createSlice({
    name: "recent",

    initialState: { items: loadRecent() },

    reducers: {
        addRecentlyViewed: (state, action) => {
            const p = action.payload;
            const item = {
                id: p.id,
                title: p.title,
                price: p.price,
                thumbnail: p.thumbnail,
                category: p.category,
                brand: p.brand || "",
                rating: p.rating,
                stock: p.stock,
                discountPercentage: p.discountPercentage || 0,
            };

            state.items = [item, ...state.items.filter((entry) => entry.id !== p.id)].slice(0, MAX_RECENT);
            writeJSON(RECENT_KEY, state.items);
        },

        clearRecentlyViewed: (state) => {
            state.items = [];
            writeJSON(RECENT_KEY, []);
        },
    },
});

export const { addRecentlyViewed, clearRecentlyViewed } = recentSlice.actions;
export default recentSlice.reducer;
