import { createSlice } from "@reduxjs/toolkit";

// Overlays that any page can open: the quick-view modal and the mini cart drawer.
const uiSlice = createSlice({
    name: "ui",

    initialState: {
        quickView: null,
        cartDrawer: false,
        lastAddedId: null,
    },

    reducers: {
        openQuickView: (state, action) => {
            state.quickView = action.payload;
        },
        closeQuickView: (state) => {
            state.quickView = null;
        },
        openCartDrawer: (state, action) => {
            state.cartDrawer = true;
            state.lastAddedId = action.payload ?? null;
        },
        closeCartDrawer: (state) => {
            state.cartDrawer = false;
        },
    },
});

export const { openQuickView, closeQuickView, openCartDrawer, closeCartDrawer } = uiSlice.actions;
export default uiSlice.reducer;
