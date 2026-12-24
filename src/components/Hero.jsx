import { Link } from "react-router-dom";
import { FaArrowRight, FaFire, FaStar, FaTruck, FaShieldAlt } from "react-icons/fa";

import heroImg from "../assets/Image/heroImg.png";

export default function Hero() {
    return (
        <section className="hero">
            <div className="hero-content">
                <span className="hero-eyebrow">
                    <span className="hero-dot" aria-hidden="true" />
                    New season · 2026 collection
                </span>

                <h1>
                    Experience the future
                    <br />
                    of <span className="hero-highlight">innovation.</span>
                </h1>

                <p>
                    Explore a curated selection of premium electronics, accessories and
                    everyday essentials, with fast delivery and easy returns.
                </p>

                <div className="hero-actions">
                    <Link to="/products" className="btn-primary-ss">
                        Shop now
                        <FaArrowRight />
                    </Link>

                    <Link to="/deals" className="btn-ghost-ss hero-deals-btn">
                        <FaFire />
                        View today's deals
                    </Link>
                </div>

                <dl className="hero-stats">
                    <div>
                        <dt>190+</dt>
                        <dd>Products</dd>
                    </div>
                    <div>
                        <dt>24</dt>
                        <dd>Categories</dd>
                    </div>
                    <div>
                        <dt>30-day</dt>
                        <dd>Easy returns</dd>
                    </div>
                </dl>
            </div>

            <div className="hero-visual">
                <div className="hero-image">
                    <img src={heroImg} alt="Wireless over-ear headphones" fetchPriority="high" />
                </div>

                <div className="hero-chip hero-chip-top">
                    <span className="hero-chip-icon">
                        <FaStar />
                    </span>
                    <div>
                        <strong>4.8 / 5</strong>
                        <small>Average product rating</small>
                    </div>
                </div>

                <div className="hero-chip hero-chip-bottom">
                    <span className="hero-chip-icon green">
                        <FaTruck />
                    </span>
                    <div>
                        <strong>Free delivery</strong>
                        <small>On orders over $100</small>
                    </div>
                </div>

                <div className="hero-chip hero-chip-side">
                    <FaShieldAlt />
                    <small>2-year warranty</small>
                </div>
            </div>
        </section>
    );
}
