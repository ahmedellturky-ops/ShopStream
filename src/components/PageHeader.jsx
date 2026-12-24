import { Link } from "react-router-dom";
import { FaChevronRight } from "react-icons/fa";

// Consistent page intro: breadcrumb, eyebrow, title, subtitle and an optional action.
export default function PageHeader({ eyebrow, title, subtitle, crumbs = [], action }) {
    return (
        <header className="page-header">
            {crumbs.length > 0 && (
                <nav className="page-breadcrumb" aria-label="Breadcrumb">
                    <Link to="/">Home</Link>
                    {crumbs.map((crumb) => (
                        <span key={crumb.label} className="page-breadcrumb-item">
                            <FaChevronRight aria-hidden="true" />
                            {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
                        </span>
                    ))}
                </nav>
            )}

            {(title || eyebrow || subtitle || action) && (
                <div className="page-header-row">
                    <div>
                        {eyebrow && <span className="page-eyebrow">{eyebrow}</span>}
                        {title && <h1>{title}</h1>}
                        {subtitle && <p>{subtitle}</p>}
                    </div>
                    {action}
                </div>
            )}
        </header>
    );
}
