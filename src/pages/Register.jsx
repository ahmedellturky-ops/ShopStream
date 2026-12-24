import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaGoogle, FaApple, FaArrowRight } from "react-icons/fa";

import { login } from "../store/authSlice";
import { emailExists, registerUser, toSessionUser } from "../utils/users";

import "../styles/Auth.scss";

const registerValidationSchema = Yup.object({
    fullName: Yup.string().trim().required("Full name is required").min(3, "Full name must be at least 3 characters"),
    email: Yup.string()
        .trim()
        .email("Enter a valid email")
        .required("Email is required")
        .test("unique", "An account with this email already exists", (value) => !value || !emailExists(value)),
    password: Yup.string()
        .required("Password is required")
        .min(8, "Use at least 8 characters")
        .matches(/[A-Za-z]/, "Include at least one letter")
        .matches(/\d/, "Include at least one number"),
    confirmPassword: Yup.string()
        .required("Please confirm your password")
        .oneOf([Yup.ref("password")], "Passwords must match"),
    agreeToTerms: Yup.boolean().oneOf([true], "You must accept the terms"),
});

function strength(password) {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
}

const strengthLabels = ["Too weak", "Weak", "Fair", "Good", "Strong"];

function PasswordField({ name, label, show, onToggle, autoComplete }) {
    return (
        <div className="register-field">
            <label htmlFor={name}>{label}</label>
            <div className="register-input-wrapper">
                <FaLock />
                <Field id={name} name={name} type={show ? "text" : "password"} placeholder="••••••••" autoComplete={autoComplete} />
                <button type="button" className="show-password" onClick={onToggle} aria-label={show ? "Hide password" : "Show password"}>
                    {show ? <FaEyeSlash /> : <FaEye />}
                </button>
            </div>
            <ErrorMessage name={name} component="div" className="register-error" />
        </div>
    );
}

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

    if (isAuthenticated) {
        return <Navigate to="/profile" replace />;
    }

    function notAvailable(provider) {
        toast(`${provider} sign-up isn't available in this demo.`, { icon: "ℹ️" });
    }

    return (
        <main className="register-page">
            <section className="register-card">
                <div className="register-header">
                    <h1>Create account</h1>
                    <p>Join ShopStream to save your cart, wishlist and orders.</p>
                </div>

                <Formik
                    initialValues={{ fullName: "", email: "", password: "", confirmPassword: "", agreeToTerms: false }}
                    validationSchema={registerValidationSchema}
                    onSubmit={(values) => {
                        const user = registerUser({ name: values.fullName, email: values.email, password: values.password });
                        dispatch(login(toSessionUser(user)));
                        toast.success(`Welcome to ShopStream, ${user.name.split(" ")[0]}!`);
                        navigate(location.state?.from || "/", { replace: true });
                    }}
                >
                    {({ values }) => {
                        const score = strength(values.password);
                        return (
                            <Form className="register-form" noValidate>
                                <div className="register-field">
                                    <label htmlFor="fullName">Full name</label>
                                    <div className="register-input-wrapper">
                                        <FaUser />
                                        <Field id="fullName" name="fullName" type="text" placeholder="Your full name" autoComplete="name" />
                                    </div>
                                    <ErrorMessage name="fullName" component="div" className="register-error" />
                                </div>

                                <div className="register-field">
                                    <label htmlFor="email">Email</label>
                                    <div className="register-input-wrapper">
                                        <FaEnvelope />
                                        <Field id="email" name="email" type="email" placeholder="name@example.com" autoComplete="email" />
                                    </div>
                                    <ErrorMessage name="email" component="div" className="register-error" />
                                </div>

                                <PasswordField
                                    name="password"
                                    label="Password"
                                    show={showPassword}
                                    onToggle={() => setShowPassword((value) => !value)}
                                    autoComplete="new-password"
                                />

                                {values.password && (
                                    <div className={`password-strength s${score}`} aria-live="polite">
                                        <div className="password-strength-bars">
                                            {[1, 2, 3, 4].map((bar) => (
                                                <span key={bar} className={bar <= score ? "on" : ""} />
                                            ))}
                                        </div>
                                        <small>{strengthLabels[score]}</small>
                                    </div>
                                )}

                                <PasswordField
                                    name="confirmPassword"
                                    label="Confirm password"
                                    show={showConfirmPassword}
                                    onToggle={() => setShowConfirmPassword((value) => !value)}
                                    autoComplete="new-password"
                                />

                                <label className="register-terms">
                                    <Field type="checkbox" name="agreeToTerms" />
                                    <span>
                                        I agree to the{" "}
                                        <Link to="/terms" className="terms-link" target="_blank" rel="noreferrer">
                                            Terms & Conditions
                                        </Link>
                                    </span>
                                </label>
                                <ErrorMessage name="agreeToTerms" component="div" className="register-error register-terms-error" />

                                <button type="submit" className="register-submit">
                                    <span>Create account</span>
                                    <FaArrowRight />
                                </button>
                            </Form>
                        );
                    }}
                </Formik>

                <div className="register-divider">
                    <span></span>
                    <p>Or continue with</p>
                    <span></span>
                </div>

                <div className="social-register">
                    <button type="button" className="social-btn" onClick={() => notAvailable("Google")}>
                        <FaGoogle />
                        <span>Google</span>
                    </button>
                    <button type="button" className="social-btn" onClick={() => notAvailable("Apple")}>
                        <FaApple />
                        <span>Apple</span>
                    </button>
                </div>

                <p className="login-text">
                    Already have an account?{" "}
                    <Link to="/login" state={location.state}>
                        Sign in
                    </Link>
                </p>
            </section>
        </main>
    );
}
