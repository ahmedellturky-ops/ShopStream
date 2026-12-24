import { Link } from "react-router-dom";

export default function EmptyState({ icon: Icon, title, text, actionTo, actionLabel, children }) {
    return (
        <div className="state-box">
            {Icon && (
                <span className="state-icon">
                    <Icon />
                </span>
            )}
            <h3>{title}</h3>
            {text && <p>{text}</p>}
            {actionTo && (
                <Link to={actionTo} className="btn-primary-ss">
                    {actionLabel}
                </Link>
            )}
            {children}
        </div>
    );
}
