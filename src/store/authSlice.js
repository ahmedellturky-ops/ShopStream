import { createSlice } from "@reduxjs/toolkit";
import { readJSON, writeJSON } from "../utils/storage";

const savedUser = readJSON("user", null);

const authSlice = createSlice({
    name: "auth",

    initialState: {
        user: savedUser,
        isAuthenticated: Boolean(savedUser),
    },

    reducers: {
        login: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            writeJSON("user", action.payload);
        },

        updateProfile: (state, action) => {
            if (!state.user) return;
            state.user = { ...state.user, ...action.payload };
            writeJSON("user", state.user);
        },

        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            try {
                localStorage.removeItem("user");
            } catch {
                // ignore
            }
        },
    },
});

export const { login, logout, updateProfile } = authSlice.actions;

export default authSlice.reducer;
