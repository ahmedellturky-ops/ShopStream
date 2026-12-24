import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";

export default function CategoryCard({ image, name, description, slug }) {
    return (
        <Link to={`/products?category=${slug}`} className="category-card">
            <img src={image} alt="" loading="lazy" />

            <div className="category-overlay">
                <div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                </div>

                <span className="category-arrow" aria-hidden="true">
                    <FaArrowRight />
                </span>
            </div>
        </Link>
    );
}
