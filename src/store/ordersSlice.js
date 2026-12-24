import { createSelector, createSlice } from "@reduxjs/toolkit";
import { readJSON, writeJSON } from "../utils/storage";

const ORDERS_KEY = "shopstream-orders";

function loadOrders() {
    const orders = readJSON(ORDERS_KEY, []);
    return Array.isArray(orders) ? orders : [];
}

const ordersSlice = createSlice({
    name: "orders",

    initialState: {
        items: loadOrders(),
    },

    reducers: {
        placeOrder: (state, action) => {
            state.items.unshift(action.payload);
            writeJSON(ORDERS_KEY, state.items);
        },

        cancelOrder: (state, action) => {
            const order = state.items.find((item) => item.id === action.payload);
            if (order) {
                order.cancelled = true;
                writeJSON(ORDERS_KEY, state.items);
            }
        },
    },
});

export const { placeOrder, cancelOrder } = ordersSlice.actions;

// Orders are tracked locally, so the status moves forward with time:
// under 1 hour → Processing, under 1 day → Shipped, then Delivered.
export function getOrderStatus(order, now = Date.now()) {
    if (order.cancelled) return "Cancelled";

    const age = now - new Date(order.createdAt).getTime();

    if (age < 60 * 60 * 1000) return "Processing";
    if (age < 24 * 60 * 60 * 1000) return "Shipped";
    return "Delivered";
}

export const selectUserOrders = createSelector(
    [(state) => state.auth.user, (state) => state.orders.items],
    (user, orders) =>
        user ? orders.filter((order) => order.userId === user.id) : []
);

export default ordersSlice.reducer;
