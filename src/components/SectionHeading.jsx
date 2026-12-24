import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";

export default function SectionHeading({ eyebrow, title, text, linkTo, linkLabel = "View all", children }) {
    return (
        <div className="section-heading">
            <div className="section-title">
                {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
                <h2>{title}</h2>
                {text && <p>{text}</p>}
            </div>

            {children}

            {linkTo && (
                <Link to={linkTo} className="section-link">
                    {linkLabel}
                    <FaArrowRight />
                </Link>
            )}
        </div>
    );
}
