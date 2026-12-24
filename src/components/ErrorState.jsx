import { FaExclamationTriangle, FaRedo } from "react-icons/fa";

export default function ErrorState({ title = "Something went wrong", message, onRetry }) {
    return (
        <div className="state-box" role="alert">
            <span className="state-icon danger">
                <FaExclamationTriangle />
            </span>
            <h3>{title}</h3>
            {message && <p>{message}</p>}
            {onRetry && (
                <button type="button" className="btn-primary-ss" onClick={onRetry}>
                    <FaRedo />
                    Try again
                </button>
            )}
        </div>
    );
}
