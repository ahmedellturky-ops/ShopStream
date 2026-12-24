import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { FaEnvelope, FaClock, FaMapMarkerAlt, FaPaperPlane, FaCheckCircle } from "react-icons/fa";

import PageHeader from "../components/PageHeader";
import { readJSON, writeJSON } from "../utils/storage";

import "../styles/Pages.scss";

const schema = Yup.object({
    name: Yup.string().trim().min(2, "Please enter your name").required("Name is required"),
    email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
    subject: Yup.string().required("Choose a topic"),
    message: Yup.string().trim().min(10, "Tell us a little more (10+ characters)").required("Message is required"),
});

function FieldBox({ name, label, children }) {
    return (
        <Field name={name}>
            {({ meta }) => (
                <div className={`form-field ${meta.touched && meta.error ? "has-error" : ""}`}>
                    <label htmlFor={name}>{label}</label>
                    {children}
                    <ErrorMessage name={name} component="span" className="field-error" />
                </div>
            )}
        </Field>
    );
}

export default function Contact() {
    const [sentTo, setSentTo] = useState("");

    return (
        <main className="page">
            <PageHeader
                crumbs={[{ label: "Contact" }]}
                eyebrow="We're here to help"
                title="Contact us"
                subtitle="Questions about an order, a product or the store? Send us a message and we'll get back to you."
            />

            <div className="contact-layout">
                <section className="surface-card">
                    {sentTo ? (
                        <div className="state-box">
                            <span className="state-icon success">
                                <FaCheckCircle />
                            </span>
                            <h3>Message received</h3>
                            <p>
                                Thanks! We'll reply to <strong>{sentTo}</strong> as soon as possible.
                            </p>
                            <button type="button" className="btn-ghost-ss sm" onClick={() => setSentTo("")}>
                                Send another message
                            </button>
                        </div>
                    ) : (
                        <Formik
                            initialValues={{ name: "", email: "", subject: "", message: "" }}
                            validationSchema={schema}
                            onSubmit={(values, { resetForm }) => {
                                // Front-end only: keep the message in this browser.
                                const inbox = readJSON("shopstream-messages", []);
                                writeJSON("shopstream-messages", [
                                    { ...values, sentAt: new Date().toISOString() },
                                    ...(Array.isArray(inbox) ? inbox : []),
                                ]);
                                setSentTo(values.email.trim());
                                resetForm();
                                toast.success("Your message has been sent");
                            }}
                        >
                            <Form className="form-grid" noValidate>
                                <FieldBox name="name" label="Full name">
                                    <Field id="name" name="name" placeholder="Your name" autoComplete="name" />
                                </FieldBox>
                                <FieldBox name="email" label="Email">
                                    <Field id="email" name="email" type="email" placeholder="name@example.com" autoComplete="email" />
                                </FieldBox>
                                <div className="full">
                                    <FieldBox name="subject" label="Topic">
                                        <Field as="select" id="subject" name="subject">
                                            <option value="">Select a topic…</option>
                                            <option value="order">An existing order</option>
                                            <option value="product">A product question</option>
                                            <option value="returns">Returns & refunds</option>
                                            <option value="other">Something else</option>
                                        </Field>
                                    </FieldBox>
                                </div>
                                <div className="full">
                                    <FieldBox name="message" label="Message">
                                        <Field as="textarea" id="message" name="message" placeholder="How can we help?" />
                                    </FieldBox>
                                </div>
                                <div className="full">
                                    <button type="submit" className="btn-primary-ss">
                                        Send message
                                        <FaPaperPlane />
                                    </button>
                                </div>
                            </Form>
                        </Formik>
                    )}
                </section>

                <aside className="contact-info">
                    <div className="surface-card contact-info-item">
                        <span className="feature-icon"><FaEnvelope /></span>
                        <div>
                            <strong>Email support</strong>
                            <span>Replies within one business day</span>
                        </div>
                    </div>
                    <div className="surface-card contact-info-item">
                        <span className="feature-icon"><FaClock /></span>
                        <div>
                            <strong>Opening hours</strong>
                            <span>Every day · 9:00 – 21:00</span>
                        </div>
                    </div>
                    <div className="surface-card contact-info-item">
                        <span className="feature-icon"><FaMapMarkerAlt /></span>
                        <div>
                            <strong>Ships from</strong>
                            <span>Cairo, Egypt</span>
                        </div>
                    </div>
                </aside>
            </div>
        </main>
    );
}
