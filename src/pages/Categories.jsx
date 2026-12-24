import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaShoppingBag } from "react-icons/fa";

import { getProductCategories, setCategory } from "../store/productSlice";
import { useCatalog } from "../hooks/useCatalog";
import { formatCategory } from "../utils/format";

import PageHeader from "../components/PageHeader";
import ErrorState from "../components/ErrorState";

import "../styles/Categories.scss";

export default function Categories() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { categories, categoriesLoading, categoriesError } = useSelector((state) => state.products);
    const { products } = useCatalog();

    useEffect(() => {
        dispatch(getProductCategories());
    }, [dispatch]);

    // One preview image and a product count per category.
    const info = useMemo(() => {
        const map = {};
        products.forEach((product) => {
            const entry = map[product.category] || { count: 0, image: product.thumbnail };
            entry.count += 1;
            map[product.category] = entry;
        });
        return map;
    }, [products]);

    function openCategory(category) {
        dispatch(setCategory(category));
        navigate("/products");
    }

    return (
        <main className="page">
            <PageHeader
                crumbs={[{ label: "Categories" }]}
                eyebrow="Explore ShopStream"
                title="Shop by category"
                subtitle="Find exactly what you're looking for, from smartphones to home decoration."
            />

            {categoriesError ? (
                <ErrorState message={categoriesError} onRetry={() => dispatch(getProductCategories())} />
            ) : (
                <div className="categories-grid">
                    <Link to="/products" className="category-tile all" onClick={() => dispatch(setCategory(""))}>
                        <span className="category-tile-icon">
                            <FaShoppingBag />
                        </span>
                        <span className="category-tile-text">
                            <strong>All products</strong>
                            <small>{products.length ? `${products.length} products` : "Browse everything"}</small>
                        </span>
                        <FaArrowRight className="category-tile-arrow" />
                    </Link>

                    {categoriesLoading
                        ? Array.from({ length: 11 }, (_, index) => (
                              <div key={index} className="category-tile skeleton-tile">
                                  <span className="skeleton" />
                              </div>
                          ))
                        : categories.map((category) => (
                              <button key={category} type="button" className="category-tile" onClick={() => openCategory(category)}>
                                  <span className="category-tile-image">
                                      {info[category]?.image && <img src={info[category].image} alt="" loading="lazy" />}
                                  </span>
                                  <span className="category-tile-text">
                                      <strong>{formatCategory(category)}</strong>
                                      <small>{info[category] ? `${info[category].count} products` : "Explore products"}</small>
                                  </span>
                                  <FaArrowRight className="category-tile-arrow" />
                              </button>
                          ))}
                </div>
            )}
        </main>
    );
}
