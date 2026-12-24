import { useCallback, useEffect, useState } from "react";
import { fetchAllProducts } from "../services/productServices";

// Loads the full DummyJSON catalogue once (the service caches it for the session).
export function useCatalog() {
    const [state, setState] = useState({ products: [], loading: true, error: null });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        fetchAllProducts()
            .then((data) => {
                if (active) setState({ products: data.products || [], loading: false, error: null });
            })
            .catch(() => {
                if (active) {
                    setState({
                        products: [],
                        loading: false,
                        error: "We couldn't load products right now.",
                    });
                }
            });

        return () => {
            active = false;
        };
    }, [attempt]);

    const retry = useCallback(() => {
        setState((current) => ({ ...current, loading: true, error: null }));
        setAttempt((value) => value + 1);
    }, []);

    return { ...state, retry };
}
