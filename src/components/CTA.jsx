import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { FaPaperPlane, FaCheckCircle } from "react-icons/fa";

import { readJSON, writeJSON } from "../utils/storage";

import Vector1 from "../assets/Image/Vector1.png";
import Vector2 from "../assets/Image/Vector2.png";

import "../styles/CTA.scss";

const emailSchema = Yup.object({
    email: Yup.string()
        .trim()
        .email("Please enter a valid email address")
        .required("Email is required"),
});

const KEY = "shopstream-newsletter";

export default function CTA() {
    const [subscribed, setSubscribed] = useState(() => readJSON(KEY, null));

    return (
        <section className="cta-section">
            <div className="cta-content">
                <span className="cta-label">STAY CONNECTED</span>

                <h2>Stay Ahead of the Stream</h2>

                <p>
                    Join our inner circle for early access to product launches, seasonal
                    deals and curated tech trends. No spam, just high-quality updates.
                </p>

                {subscribed ? (
                    <p className="cta-success">
                        <FaCheckCircle /> You're subscribed with <strong>{subscribed}</strong>. Thanks for joining ShopStream!
                    </p>
                ) : (
                    <Formik
                        initialValues={{ email: "" }}
                        validationSchema={emailSchema}
                        onSubmit={(values, { resetForm }) => {
                            const email = values.email.trim().toLowerCase();
                            writeJSON(KEY, email);
                            setSubscribed(email);
                            resetForm();
                            toast.success("Welcome aboard! You're on the list.");
                        }}
                    >
                        <Form className="cta-form" noValidate>
                            <div className="cta-input-wrapper">
                                <Field
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    aria-label="Email address"
                                    autoComplete="email"
                                />
                                <ErrorMessage name="email" component="span" className="cta-error" />
                            </div>

                            <button type="submit">
                                Join now
                                <FaPaperPlane />
                            </button>
                        </Form>
                    </Formik>
                )}
            </div>

            <div className="cta-vectors" aria-hidden="true">
                <img src={Vector2} alt="" className="cta-vector-2" />
                <img src={Vector1} alt="" className="cta-vector-1" />
            </div>
        </section>
    );
}
