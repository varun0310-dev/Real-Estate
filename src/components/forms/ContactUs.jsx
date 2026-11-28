import React, { useState } from "react";
import axios from "axios";
import { API_URL } from "../../config";
import { FiPhone, FiMail, FiCheckCircle, FiAlertCircle, FiSend } from "react-icons/fi";

export default function LunarspaceContactForm() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        message: "",
    });
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccessMessage("");
        setErrorMessage("");

        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
            setErrorMessage("Please fill in your name, email, and message.");
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post(`${API_URL}/api/contact`, form);
            setSuccessMessage(res.data?.message || "Thank you for contacting us! We will get back to you shortly.");
            setForm({ name: "", email: "", phone: "", message: "" });
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to send message. Please try again later.";
            setErrorMessage(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full mx-auto min-h-[660px] md:min-h-screen flex font-sans relative bg-white flex-col md:flex-row">
            {/* Left Panel */}
            <div className="relative hidden md:flex flex-col justify-center items-center w-full md:w-1/2 bg-[#4960B2] text-white p-12 z-10 min-h-[320px]">
                {/* Logo / Image */}
                <div className="mb-6 hidden sm:block">
                    <img
                        src="./src/assets/homelogo/formimg.svg"
                        alt="Contact Us"
                        className="w-[200px] md:w-[320px] 2xl:w-[460px] opacity-95"
                    />
                </div>

                <h2 className="text-xs uppercase tracking-[0.25em] font-semibold text-blue-200 mb-1">
                    WELCOME TO
                </h2>
                <h1 className="text-3xl font-extrabold tracking-wide mb-3 text-center">
                    Reliable Authentication
                </h1>
                <p className="text-white text-opacity-85 text-center max-w-sm mb-6 text-sm leading-relaxed">
                    Reach out to us for buying, renting, or selling properties. Whether you have questions about listings, pricing plans, or site visits, our team is here to assist you!
                </p>

                {/* Direct Contact Details */}
                <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 w-full max-w-sm space-y-3">
                    <a
                        href="tel:+917657828466"
                        className="flex items-center gap-3 text-white hover:text-blue-100 transition font-semibold text-sm group"
                    >
                        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition">
                            <FiPhone className="text-blue-100" size={17} />
                        </div>
                        <div>
                            <span className="text-[10px] uppercase text-blue-200 font-bold block tracking-wider">Call us</span>
                            <span>+91 76578 28466</span>
                        </div>
                    </a>

                </div>
            </div>

            {/* SVG Curved Divider */}
            <svg
                className="hidden md:block absolute left-1/2 top-0 h-full z-20 pointer-events-none"
                style={{ transform: "translateX(-50%)" }}
                width="160"
                height="100%"
                viewBox="0 0 160 900"
                fill="none"
                preserveAspectRatio="none"
            >
                <path
                    d="M160 0C160 0 80 200 80 450C80 700 160 900 160 900L0 900L0 0L160 0Z"
                    fill="#4960B2"
                />
            </svg>

            {/* Right Panel */}
            <div className="flex flex-col justify-center items-start w-full md:w-1/2 pl-4 pr-4 py-10 md:pl-24 md:pr-16 md:py-8 z-30 shadow-[0_4px_12px_rgba(0,0,0,0.15)] md:shadow-none">
                <form className="w-full max-w-md mx-auto px-4 sm:px-6 md:px-0" onSubmit={handleSubmit}>
                    <div className="mb-6 text-center md:text-left">
                        <span className="text-xs font-bold text-[#4960B2] uppercase tracking-wider">We'd love to hear from you</span>
                        <h2 className="text-2xl md:text-3xl font-extrabold text-[#1e1e2d] mt-1">Get in Touch</h2>
                    </div>

                    {/* Mobile call link */}
                    <div className="md:hidden mb-6 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                        <span className="text-xs text-gray-500 block mb-1">Direct Helpline:</span>
                        <a
                            href="tel:+917657828466"
                            className="text-[#4960B2] font-bold text-sm flex items-center gap-2 hover:underline"
                        >
                            <FiPhone size={15} /> +91 76578 28466
                        </a>
                    </div>

                    {/* Success Alert */}
                    {successMessage && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm flex items-start gap-2.5">
                            <FiCheckCircle size={18} className="mt-0.5 shrink-0 text-green-600" />
                            <div>
                                <p className="font-semibold">Message Sent!</p>
                                <p className="text-xs text-green-600 mt-0.5">{successMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Error Alert */}
                    {errorMessage && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2.5">
                            <FiAlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
                            <div>
                                <p className="font-semibold">Error</p>
                                <p className="text-xs text-red-600 mt-0.5">{errorMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Name */}
                    <div className="mb-5">
                        <label className="block font-bold mb-1.5 text-xs tracking-wider text-gray-700">FULL NAME *</label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            className="w-full border-0 border-b-2 border-[#4960B2] outline-none py-2 px-1 bg-transparent text-sm placeholder-gray-400 focus:border-[#3b4f98] transition"
                            required
                            disabled={loading}
                        />
                    </div>

                    {/* Email */}
                    <div className="mb-5">
                        <label className="block font-bold mb-1.5 text-xs tracking-wider text-gray-700">E-MAIL ADDRESS *</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="name@example.com"
                            className="w-full border-0 border-b-2 border-[#4960B2] outline-none py-2 px-1 bg-transparent text-sm placeholder-gray-400 focus:border-[#3b4f98] transition"
                            required
                            disabled={loading}
                        />
                    </div>

                    {/* Phone Number */}
                    <div className="mb-5">
                        <label className="block font-bold mb-1.5 text-xs tracking-wider text-gray-700">
                            PHONE NUMBER <span className="text-gray-400 font-normal text-[11px]">(Optional)</span>
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="+91 98765 43210"
                            className="w-full border-0 border-b-2 border-[#4960B2] outline-none py-2 px-1 bg-transparent text-sm placeholder-gray-400 focus:border-[#3b4f98] transition"
                            disabled={loading}
                        />
                    </div>

                    {/* Message */}
                    <div className="mb-6">
                        <label className="block font-bold mb-1.5 text-xs tracking-wider text-gray-700">MESSAGE *</label>
                        <textarea
                            name="message"
                            value={form.message}
                            onChange={handleChange}
                            placeholder="How can we help you today?"
                            className="w-full rounded-xl border border-gray-300 outline-none p-3 bg-transparent text-sm placeholder-gray-400 resize-none focus:ring-1 focus:ring-[#4960B2] focus:border-[#4960B2] transition"
                            rows={4}
                            required
                            disabled={loading}
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#4960B2] hover:bg-[#3b4f98] disabled:bg-[#4960B2]/60 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-full transition w-full md:w-auto cursor-pointer flex items-center justify-center gap-2 text-sm shadow-md"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Sending Message...</span>
                                </>
                            ) : (
                                <>
                                    <FiSend size={15} />
                                    <span>Send Message</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
