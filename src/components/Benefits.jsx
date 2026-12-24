import { FaTruck, FaUndo, FaLock, FaHeadset } from "react-icons/fa";

const benefits = [
    { icon: FaTruck, title: "Free shipping", text: "On every order over $100" },
    { icon: FaUndo, title: "30-day returns", text: "Changed your mind? No problem" },
    { icon: FaLock, title: "Secure checkout", text: "Validated, protected forms" },
    { icon: FaHeadset, title: "Friendly support", text: "We're here 7 days a week" },
];

export default function Benefits() {
    return (
        <section className="benefits" aria-label="Why shop with us">
            {benefits.map(({ icon: Icon, title, text }) => (
                <div className="benefit-item" key={title}>
                    <span className="benefit-icon">
                        <Icon />
                    </span>
                    <div>
                        <strong>{title}</strong>
                        <span>{text}</span>
                    </div>
                </div>
            ))}
        </section>
    );
}
