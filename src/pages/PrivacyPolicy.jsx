import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    FiShield, 
    FiLock, 
    FiDatabase, 
    FiEye, 
    FiShare2, 
    FiUserCheck, 
    FiRefreshCw, 
    FiHelpCircle,
    FiArrowLeft,
    FiCheckCircle
} from 'react-icons/fi';

const PrivacyPolicy = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const lastUpdated = "November 21, 2026";

    const highlights = [
        { label: "Zero Data Selling", desc: "We never sell your personal information to third-party brokers or advertisers." },
        { label: "Secure Payments", desc: "All transactions are processed securely through PCI-DSS certified gateways (Razorpay)." },
        { label: "Full Transparency", desc: "You maintain control over your profile, listings, and communication preferences." },
        { label: "Encrypted Data", desc: "Industry-standard SSL/TLS encryption safeguards your sessions and inquiries." },
    ];

    const sections = [
        {
            id: "overview",
            title: "1. Overview & Commitment",
            icon: FiShield,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        At <strong>Reliable Authentication</strong> ("we", "our", or "us"), we are committed to safeguarding the privacy and confidentiality of our users. This Privacy Policy describes how we collect, use, process, and disclose your personal and property-related information when you visit our website, mobile application, or use our real estate services.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        By using our Platform, you consent to the data practices described in this policy. If you do not agree with any terms of this policy, please do not use our services.
                    </p>
                </>
            )
        },
        {
            id: "information-collected",
            title: "2. Information We Collect",
            icon: FiDatabase,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        We collect information to provide, personalize, and improve our real estate platform:
                    </p>
                    <div className="space-y-3 text-gray-600">
                        <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                            <strong className="text-gray-800 block text-xs uppercase tracking-wide mb-1">A. Account Information</strong>
                            <p className="text-xs">When you register an account, we collect your full name, email address, phone number, password, and designated role (Buyer or Seller). Sellers may additionally provide firm names, real estate license/tax numbers, and business addresses.</p>
                        </div>
                        <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                            <strong className="text-gray-800 block text-xs uppercase tracking-wide mb-1">B. Property &amp; Listing Data</strong>
                            <p className="text-xs">When posting a property, we collect listing titles, descriptions, pricing, property categories, location coordinates, address, amenities, and uploaded media (photographs, videos, and floor plans).</p>
                        </div>
                        <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                            <strong className="text-gray-800 block text-xs uppercase tracking-wide mb-1">C. Communications &amp; Messages</strong>
                            <p className="text-xs">We store messages and inquiries exchanged between buyers and sellers via our integrated real-time chat platform to facilitate smooth transactions and ensure community safety.</p>
                        </div>
                        <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                            <strong className="text-gray-800 block text-xs uppercase tracking-wide mb-1">D. Transaction &amp; Billing Data</strong>
                            <p className="text-xs">When purchasing a subscription package, transaction details (plan selected, amount paid, payment status, transaction ID) are recorded. Sensitive payment card numbers are collected directly by Razorpay and are never stored on our servers.</p>
                        </div>
                    </div>
                </>
            )
        },
        {
            id: "how-we-use",
            title: "3. How We Use Your Information",
            icon: FiEye,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        We use the information we collect for legitimate business and platform purposes:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Facilitating Connections:</strong> Enabling interested buyers to connect directly with property sellers and owners through verified inquiries and instant chat.</li>
                        <li><strong>Publishing Listings:</strong> Displaying property details, photographs, and contact information to visitors and prospective buyers.</li>
                        <li><strong>Subscription Management:</strong> Processing listing package activations, quota tracking, renewing services, and generating official digital invoices.</li>
                        <li><strong>Platform Safety &amp; Moderation:</strong> Verifying user profiles, detecting and preventing fraudulent listings, spam, and malicious behavior.</li>
                        <li><strong>Service Improvements:</strong> Analyzing search trends and visitor insights to optimize property discovery and user experience.</li>
                    </ul>
                </>
            )
        },
        {
            id: "sharing",
            title: "4. Information Sharing & Disclosure",
            icon: FiShare2,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        We respect your privacy and do not sell, rent, or trade your personal information. Information is only shared under the following limited circumstances:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Public Property Displays:</strong> Information you include in public property listings (photos, address/city, price, amenities, seller name/company) is publicly viewable.</li>
                        <li><strong>Buyer-Seller Inquiries:</strong> When a buyer initiates a chat or inquiry, their basic contact name and message are shared with the property seller to enable communication.</li>
                        <li><strong>Payment Processors:</strong> We share necessary transaction data with our verified payment partner (Razorpay) strictly to process subscription payments and generate invoices.</li>
                        <li><strong>Legal Requirements:</strong> We may disclose information if required by court order, government authority, or applicable law to protect life, property, or legal rights.</li>
                    </ul>
                </>
            )
        },
        {
            id: "security",
            title: "5. Data Security & Protection",
            icon: FiLock,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        We employ rigorous administrative, technical, and physical security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Encryption:</strong> Data in transit is protected using modern Secure Socket Layer (SSL/TLS) encryption.</li>
                        <li><strong>Password Hashing:</strong> User passwords are encrypted with industry-standard bcrypt cryptographic algorithms with salt rounds before database storage.</li>
                        <li><strong>Access Controls:</strong> Access to user database records is strictly restricted to authorized platform personnel on a need-to-know basis.</li>
                    </ul>
                </>
            )
        },
        {
            id: "rights",
            title: "6. Your Rights & Choices",
            icon: FiUserCheck,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        You have rights regarding your personal data stored on our Platform:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Access &amp; Edit Profile:</strong> You can review, update, or edit your profile information, profile photo, and contact details anytime from the <Link to="/dashboard/profile" className="text-[#4960B2] font-semibold underline">My Profile</Link> dashboard.</li>
                        <li><strong>Manage Listings:</strong> Sellers can edit, update, or remove property listings at any time through the <Link to="/dashboard/my-properties" className="text-[#4960B2] font-semibold underline">My Properties</Link> section.</li>
                        <li><strong>Account Deletion:</strong> You may request the deletion or closure of your account and associated personal data by contacting our support team.</li>
                    </ul>
                </>
            )
        },
        {
            id: "updates",
            title: "7. Updates & Contact Information",
            icon: FiRefreshCw,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        We may update this Privacy Policy from time to time to reflect changes in our legal obligations, platform features, or data practices. Any revisions will be posted on this page with an updated "Last Updated" date.
                    </p>
                    <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 text-sm text-gray-700">
                        <p className="font-semibold text-[#4960B2] mb-1">Data Protection &amp; Privacy Contact</p>
                        <p>If you have questions, concerns, or requests regarding this Privacy Policy or how your data is handled, please contact us:</p>
                        <p className="mt-2">Email: <a href="mailto:privacy@reliableauthenticationspaces.com" className="text-[#4960B2] underline">privacy@reliableauthenticationspaces.com</a></p>
                        <p className="mt-1">Or visit our <Link to="/contact-us" className="text-[#4960B2] font-semibold underline">Contact Us</Link> page.</p>
                    </div>
                </>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#1e2d5c] via-[#4960B2] to-[#3b4f98] text-white py-14 px-4 sm:px-6 lg:px-8 shadow-md">
                <div className="max-w-5xl mx-auto">
                    <Link 
                        to="/" 
                        className="inline-flex items-center text-xs font-semibold text-blue-200 hover:text-white mb-6 transition"
                    >
                        <FiArrowLeft className="mr-1.5" /> Back to Home
                    </Link>
                    <div className="flex items-center gap-2 mb-3">
                        <span className="bg-white/20 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            Data Protection
                        </span>
                        <span className="text-blue-200 text-xs">Last Updated: {lastUpdated}</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
                        Privacy Policy
                    </h1>
                    <p className="text-blue-100 text-base sm:text-lg max-w-2xl leading-relaxed">
                        Learn how Reliable Authentication collects, protects, uses, and respects your personal and property information.
                    </p>
                </div>
            </div>

            {/* Highlights Grid */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {highlights.map((h, idx) => (
                        <div key={idx} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
                            <FiCheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                            <div>
                                <p className="text-xs font-bold text-gray-900">{h.label}</p>
                                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{h.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sticky Table of Contents (Desktop) */}
                    <div className="hidden lg:block lg:col-span-1">
                        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 sticky top-28">
                            <p className="text-xs font-black uppercase text-gray-400 tracking-wider mb-4">
                                Quick Navigation
                            </p>
                            <nav className="space-y-1.5 text-xs">
                                {sections.map((sec) => (
                                    <a
                                        key={sec.id}
                                        href={`#${sec.id}`}
                                        className="block px-2.5 py-1.5 rounded-lg text-gray-600 hover:text-[#4960B2] hover:bg-blue-50/60 transition font-medium truncate"
                                    >
                                        {sec.title}
                                    </a>
                                ))}
                            </nav>
                            <div className="mt-6 pt-5 border-t border-gray-100">
                                <Link
                                    to="/terms-and-conditions"
                                    className="text-xs font-bold text-[#4960B2] hover:underline flex items-center gap-1"
                                >
                                    View Terms &amp; Conditions →
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Policy Sections */}
                    <div className="lg:col-span-3 space-y-6">
                        {sections.map((sec) => {
                            const IconComponent = sec.icon;
                            return (
                                <section
                                    key={sec.id}
                                    id={sec.id}
                                    className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-gray-100 scroll-mt-24"
                                >
                                    <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#4960B2] flex items-center justify-center shrink-0">
                                            <IconComponent size={20} />
                                        </div>
                                        <h2 className="text-lg sm:text-xl font-bold text-[#1e2d5c]">
                                            {sec.title}
                                        </h2>
                                    </div>
                                    <div className="text-sm">
                                        {sec.content}
                                    </div>
                                </section>
                            );
                        })}

                        {/* Bottom Help Banner */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <h3 className="text-base font-bold text-[#1e2d5c]">Have questions about your data privacy?</h3>
                                <p className="text-xs text-gray-600 mt-0.5">We are happy to answer any questions about our privacy policies and procedures.</p>
                            </div>
                            <Link
                                to="/contact-us"
                                className="px-5 py-2.5 bg-[#4960B2] hover:bg-[#3b4f98] text-white text-xs font-bold rounded-xl transition shadow-xs whitespace-nowrap"
                            >
                                Contact Privacy Team
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
