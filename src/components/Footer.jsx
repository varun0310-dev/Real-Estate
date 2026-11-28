import React, { useState, useEffect } from "react";
import { FaFacebookF, FaTwitter, FaInstagram, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import Logo from '@assets/logo.svg';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

const Footer = () => {
    const [customLogo, setCustomLogo] = useState(null);
    const [newsletterEmail, setNewsletterEmail] = useState("");
    const [newsletterLoading, setNewsletterLoading] = useState(false);

    useEffect(() => {
        const fetchLogo = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/settings/logo`);
                if (res.data.logoUrl) {
                    setCustomLogo(`${API_URL}${res.data.logoUrl}`);
                } else {
                    setCustomLogo(null);
                }
            } catch (err) {
                // Keep default logo
            }
        };
        fetchLogo();

        const handleLogoUpdate = () => fetchLogo();
        window.addEventListener('logoUpdated', handleLogoUpdate);
        return () => window.removeEventListener('logoUpdated', handleLogoUpdate);
    }, []);

    const handleNewsletterSubmit = async (e) => {
        e.preventDefault();
        const trimmed = newsletterEmail.trim();
        if (!trimmed) {
            toast.error("Please enter your email address.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setNewsletterLoading(true);
        try {
            const res = await axios.post(`${API_URL}/api/newsletter/subscribe`, { email: trimmed });
            toast.success(res.data?.message || "Thank you for subscribing! Check your inbox.");
            setNewsletterEmail("");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to subscribe. Please try again.");
        } finally {
            setNewsletterLoading(false);
        }
    };

    return (
        <footer className="bg-[#0b1329] text-white pt-14 pb-8 border-t border-gray-800">
            <div className="container max-w-[1440px] mx-auto px-6 flex flex-col justify-between">
                {/* Top Section - 4 Columns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
                    {/* Col 1: Logo + Text + Social */}
                    <div>
                        <Link to="/" className="inline-block mb-4">
                            <img 
                                src={customLogo || Logo} 
                                alt="Logo" 
                                className="w-[140px] h-auto object-contain" 
                                onError={(e) => { e.target.src = Logo; }}
                            />
                        </Link>
                        <p className="text-sm text-gray-400 mb-5 leading-relaxed">
                            Discover your dream property with ease and confidence. Trusted listings, verified sellers, and seamless connections.
                        </p>
                        <div className="flex space-x-3">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#4960B2] text-white flex items-center justify-center transition-all duration-200"
                            >
                                <FaFacebookF size={14} />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Twitter"
                                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#4960B2] text-white flex items-center justify-center transition-all duration-200"
                            >
                                <FaTwitter size={14} />
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#4960B2] text-white flex items-center justify-center transition-all duration-200"
                            >
                                <FaInstagram size={14} />
                            </a>
                        </div>
                    </div>

                    {/* Col 2: Quick Links */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-2">Quick Links</h3>
                        <div className="h-1 w-16 bg-gradient-to-r from-[#4960B2] to-blue-400 rounded-full mb-5" />
                        <ul className="space-y-2.5 text-sm text-gray-300">
                            <li>
                                <Link 
                                    to="/" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/properties" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Properties
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/blog" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Blog
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/pricing" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Pricing Plans
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Col 3: Explore */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-2">Explore</h3>
                        <div className="h-1 w-16 bg-gradient-to-r from-[#4960B2] to-blue-400 rounded-full mb-5" />
                        <ul className="space-y-2.5 text-sm text-gray-300">
                            <li>
                                <Link 
                                    to="/about-us" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/contact-us" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Contact Us
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/terms-and-conditions" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Terms and Conditions
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/privacy-policy" 
                                    className="hover:text-white hover:underline transition flex items-center gap-2"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    Privacy Policy
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Col 4: Contact + Newsletter */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-2">Newsletter</h3>
                        <div className="h-1 w-16 bg-gradient-to-r from-[#4960B2] to-blue-400 rounded-full mb-5" />
                        <p className="text-xs text-gray-400 mb-3">
                            Subscribe to receive the latest property alerts and market updates directly in your inbox.
                        </p>
                        <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-2.5">
                            <input
                                type="email"
                                value={newsletterEmail}
                                onChange={(e) => setNewsletterEmail(e.target.value)}
                                placeholder="Enter your email"
                                disabled={newsletterLoading}
                                className="px-4 py-2.5 rounded-xl bg-gray-800/80 border border-gray-700 text-white placeholder-gray-400 text-sm focus:outline-none focus:border-[#4960B2] transition disabled:opacity-50"
                            />
                            <button
                                type="submit"
                                disabled={newsletterLoading}
                                className="w-full bg-[#4960B2] hover:bg-[#3b4f98] disabled:bg-[#4960B2]/60 disabled:cursor-not-allowed py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
                            >
                                {newsletterLoading ? (
                                    <>
                                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Subscribing...</span>
                                    </>
                                ) : (
                                    'Subscribe Now'
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar: Copyright & Quick Legal */}
                <div className="border-t border-gray-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
                    <p>
                        © {new Date().getFullYear()} Reliable Authentication. All rights reserved.
                    </p>
                    <div className="flex items-center space-x-6 text-gray-400">
                        <Link to="/terms-and-conditions" className="hover:text-white transition">
                            Terms &amp; Conditions
                        </Link>
                        <Link to="/privacy-policy" className="hover:text-white transition">
                            Privacy Policy
                        </Link>
                        <Link to="/contact-us" className="hover:text-white transition">
                            Support
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
