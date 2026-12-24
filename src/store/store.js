import { configureStore } from "@reduxjs/toolkit";
import productReducer from "./productSlice";
import cartReducer from "./cartSlice";
import authReducer from "./authSlice";
import wishlistReducer from "./wishlistSlice";
import ordersReducer from "./ordersSlice";
import uiReducer from "./uiSlice";
import recentReducer from "./recentSlice";

export const store = configureStore({
    reducer: {
        products: productReducer,
        cart: cartReducer,
        auth: authReducer,
        wishlist: wishlistReducer,
        orders: ordersReducer,
        ui: uiReducer,
        recent: recentReducer,
    },
});
