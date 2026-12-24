import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import { store } from "./store/store.js";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/Theme.scss";
import "./styles/UI.scss";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <Provider store={store}>
            <BrowserRouter>
                <ThemeProvider>
                    <App />
                </ThemeProvider>
            </BrowserRouter>
        </Provider>
    </StrictMode>
);
