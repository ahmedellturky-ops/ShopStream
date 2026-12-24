import { Link } from "react-router-dom";
import { FaArrowLeft, FaCompass } from "react-icons/fa";

import "../styles/Pages.scss";

export default function NotFound() {
    return (
        <main className="page not-found-page">
            <div className="not-found-code" aria-hidden="true">404</div>
            <span className="state-icon">
                <FaCompass />
            </span>
            <h1>This page took a wrong turn</h1>
            <p>The page you're looking for doesn't exist or may have been moved.</p>
            <div className="not-found-actions">
                <Link to="/" className="btn-primary-ss">
                    <FaArrowLeft />
                    Back to home
                </Link>
                <Link to="/products" className="btn-ghost-ss">
                    Browse products
                </Link>
            </div>
        </main>
    );
}
