import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaGoogle,
    FaApple,
    FaArrowRight,
    FaUserShield,
    FaUser,
} from "react-icons/fa";

import { login } from "../store/authSlice";
import demoUsers from "../data/demoUsers.json";
import { findUser, toSessionUser } from "../utils/users";

import "../styles/Auth.scss";

const loginValidationSchema = Yup.object({
    emailOrUsername: Yup.string().trim().required("Email is required"),
    password: Yup.string().required("Password is required").min(6, "Password must be at least 6 characters"),
});

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [loginError, setLoginError] = useState("");

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

    if (isAuthenticated) {
        return <Navigate to={location.state?.from || "/profile"} replace />;
    }

    function notAvailable(provider) {
        toast(`${provider} sign-in isn't available in this demo. Use a demo account below.`, { icon: "ℹ️" });
    }

    return (
        <main className="login-page">
            <section className="login-card">
                <div className="login-header">
                    <h1>Welcome back</h1>
                    <p>Sign in to check out faster and track your orders.</p>
                </div>

                <Formik
                    initialValues={{ emailOrUsername: "", password: "" }}
                    validationSchema={loginValidationSchema}
                    onSubmit={(values) => {
                        setLoginError("");

                        const matchedUser = findUser(values.emailOrUsername, values.password);

                        if (!matchedUser) {
                            setLoginError("Invalid email or password. Please try again.");
                            return;
                        }

                        // The password never goes into Redux or localStorage.
                        dispatch(login(toSessionUser(matchedUser)));
                        toast.success(`Signed in as ${matchedUser.name}`);

                        const from = location.state?.from;

                        if (matchedUser.role === "admin" && !from) {
                            navigate("/admin", { replace: true });
                            return;
                        }

                        navigate(from || "/", { replace: true });
                    }}
                >
                    {({ setValues }) => (
                        <Form className="login-form" noValidate>
                            <div className="login-field">
                                <label htmlFor="emailOrUsername">Email</label>
                                <div className="login-input-wrapper">
                                    <FaEnvelope />
                                    <Field
                                        id="emailOrUsername"
                                        name="emailOrUsername"
                                        type="text"
                                        placeholder="name@example.com"
                                        autoComplete="username"
                                    />
                                </div>
                                <ErrorMessage name="emailOrUsername" component="div" className="login-error" />
                            </div>

                            <div className="login-field">
                                <div className="login-label-row">
                                    <label htmlFor="password">Password</label>
                                    <button
                                        type="button"
                                        className="forgot-password"
                                        onClick={() =>
                                            toast("Use a demo account below or create a new account.", { icon: "🔑" })
                                        }
                                    >
                                        Forgot?
                                    </button>
                                </div>

                                <div className="login-input-wrapper">
                                    <FaLock />
                                    <Field
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        className="show-password"
                                        onClick={() => setShowPassword((previous) => !previous)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                                <ErrorMessage name="password" component="div" className="login-error" />
                            </div>

                            {loginError && (
                                <div className="login-error login-error-box" role="alert">
                                    {loginError}
                                </div>
                            )}

                            <button type="submit" className="login-submit">
                                <span>Sign in</span>
                                <FaArrowRight />
                            </button>

                            <div className="demo-accounts">
                                <span className="demo-accounts-title">Demo accounts — click to fill</span>
                                {demoUsers.map((demo) => (
                                    <button
                                        key={demo.id}
                                        type="button"
                                        className="demo-account"
                                        onClick={() => {
                                            setLoginError("");
                                            setValues({ emailOrUsername: demo.emailOrUsername, password: demo.password });
                                        }}
                                    >
                                        <span className="demo-account-icon">
                                            {demo.role === "admin" ? <FaUserShield /> : <FaUser />}
                                        </span>
                                        <span className="demo-account-text">
                                            <strong>{demo.role === "admin" ? "Admin" : "Customer"}</strong>
                                            <small>
                                                {demo.emailOrUsername} · {demo.password}
                                            </small>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </Form>
                    )}
                </Formik>

                <div className="login-divider">
                    <span></span>
                    <p>Or continue with</p>
                    <span></span>
                </div>

                <div className="social-login">
                    <button type="button" className="social-btn" onClick={() => notAvailable("Google")}>
                        <FaGoogle />
                        <span>Google</span>
                    </button>
                    <button type="button" className="social-btn" onClick={() => notAvailable("Apple")}>
                        <FaApple />
                        <span>Apple</span>
                    </button>
                </div>

                <p className="register-text">
                    Don't have an account?{" "}
                    <Link to="/register" state={location.state}>
                        Create one
                    </Link>
                </p>
            </section>
        </main>
    );
}
