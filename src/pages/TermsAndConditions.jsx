import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    FiShield, 
    FiFileText, 
    FiCheckCircle, 
    FiAlertCircle, 
    FiCreditCard, 
    FiMessageSquare, 
    FiUserCheck, 
    FiLock, 
    FiHelpCircle,
    FiArrowLeft
} from 'react-icons/fi';

const TermsAndConditions = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const lastUpdated = "November 21, 2026";

    const sections = [
        {
            id: "acceptance",
            title: "1. Acceptance of Terms",
            icon: FiCheckCircle,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        By accessing, browsing, or using the <strong>Reliable Authentication</strong> real estate platform (the "Platform", "Service", "we", "us", or "our"), you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you must not access or use the Platform.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        These Terms apply to all visitors, registered buyers, sellers, property dealers, agents, and administrative users who access or use the Platform.
                    </p>
                </>
            )
        },
        {
            id: "eligibility",
            title: "2. Eligibility & Account Responsibilities",
            icon: FiUserCheck,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        To register an account on our Platform, you must be at least 18 years of age and legally capable of entering into binding contracts under applicable law.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Account Security:</strong> You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account.</li>
                        <li><strong>Accurate Information:</strong> You agree to provide true, accurate, current, and complete information during registration and profile setup, including your name, contact details, and any applicable real estate business licenses.</li>
                        <li><strong>Account Roles:</strong> You may register as a Buyer or a Seller. Sellers must ensure their business details and licensing information are accurate and verifiable.</li>
                    </ul>
                </>
            )
        },
        {
            id: "listings",
            title: "3. Property Listings & Accuracy",
            icon: FiFileText,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        Sellers and property owners are solely responsible for the authenticity, accuracy, and legality of all property information, images, pricing, amenities, and documentation uploaded to the Platform.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Genuine Listings:</strong> Only authentic, legally marketable properties with proper ownership or authorized marketing rights may be posted.</li>
                        <li><strong>Prohibited Listings:</strong> Fraudulent, duplicate, misleading, or unavailable properties are strictly prohibited and will be removed immediately.</li>
                        <li><strong>Verification:</strong> While we implement review mechanisms, we do not guarantee the title, physical condition, zoning legality, or financial encumbrance of any listed property. Buyers are strongly advised to perform independent legal and physical due diligence before entering into any transaction.</li>
                    </ul>
                </>
            )
        },
        {
            id: "payments",
            title: "4. Subscription Packages & Payment Processing",
            icon: FiCreditCard,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        Sellers can purchase subscription plans (Basic, Standard, Premium) to publish property listings and unlock enhanced platform capabilities.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Secure Payment Gateway:</strong> All financial transactions on the Platform are processed through secure, PCI-DSS compliant payment gateways (such as Razorpay). We do not store sensitive payment card credentials on our servers.</li>
                        <li><strong>Validity & Listing Quota:</strong> Each subscription package grants specific listing allowances and active durations (e.g., 30 days, annual). Unused quotas do not roll over beyond plan expiration unless renewed.</li>
                        <li><strong>Refund Policy:</strong> Subscription fees are billed upfront and are non-refundable once the package services or property listing slots have been activated, except where required by applicable consumer protection laws.</li>
                        <li><strong>Invoicing:</strong> Super Admin and Sellers can view and download official digital invoices for completed subscription transactions directly from the dashboard.</li>
                    </ul>
                </>
            )
        },
        {
            id: "communication",
            title: "5. Inquiries & User-to-User Communication",
            icon: FiMessageSquare,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        Our integrated chat messaging service allows buyers and sellers to discuss property details, arrange site visits, and coordinate transactions in real time.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li><strong>Respectful Conduct:</strong> Users must communicate professionally and respectfully. Harassment, abusive language, hate speech, or spamming is strictly forbidden.</li>
                        <li><strong>Off-Platform Safety:</strong> We advise users to exercise caution when sharing sensitive financial information or arranging in-person property viewings. Always inspect properties in safe, public, and verifiable settings.</li>
                        <li><strong>Dispute Neutrality:</strong> We provide the digital venue for communication but are not a party to any contract, lease, sale agreement, or negotiation between buyers and sellers.</li>
                    </ul>
                </>
            )
        },
        {
            id: "prohibited",
            title: "6. Prohibited Activities",
            icon: FiAlertCircle,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        When using the Platform, you agree that you will NOT:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-600 mb-3 pl-2">
                        <li>Violate any local, state, national, or international real estate, consumer protection, or property law.</li>
                        <li>Scrape, crawl, harvest, or extract listing data or user information using automated scripts, bots, or software without prior written permission.</li>
                        <li>Upload viruses, malware, trojans, or malicious code that compromises platform integrity or user security.</li>
                        <li>Post false reviews, fraudulent property claims, or manipulate listing rankings.</li>
                        <li>Attempt to bypass security features, payment mechanisms, or rate limits.</li>
                    </ul>
                </>
            )
        },
        {
            id: "ip",
            title: "7. Intellectual Property Rights",
            icon: FiLock,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        All logos, trademarks, website design, graphics, interface components, code, and content published by Reliable Authentication are the intellectual property of the Platform and are protected by applicable copyright and trademark laws.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        By uploading images, floor plans, and property descriptions, you grant the Platform a non-exclusive, worldwide, royalty-free license to display, promote, and index such content for the purpose of operating and marketing the real estate service.
                    </p>
                </>
            )
        },
        {
            id: "liability",
            title: "8. Limitation of Liability & Disclaimers",
            icon: FiShield,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        The Platform and all listings, tools, and services are provided on an <strong>"as is"</strong> and <strong>"as available"</strong> basis without warranties of any kind, either express or implied.
                    </p>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        To the fullest extent permitted by law, Reliable Authentication, its directors, employees, and affiliates shall not be liable for any direct, indirect, incidental, punitive, or consequential damages resulting from:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-gray-600 mb-3 pl-2">
                        <li>Inaccuracies, errors, or omissions in any property listing or pricing.</li>
                        <li>Agreements, transactions, or disputes between buyers, sellers, and third parties.</li>
                        <li>Temporary platform downtime, maintenance, or data transmission failures.</li>
                    </ul>
                </>
            )
        },
        {
            id: "contact",
            title: "9. Modifications & Contact Information",
            icon: FiHelpCircle,
            content: (
                <>
                    <p className="text-gray-600 leading-relaxed mb-3">
                        We reserve the right to amend or update these Terms and Conditions at any time. When modifications occur, we will update the "Last Updated" date at the top of this document. Continued use of the Platform after changes constitutes acceptance of the revised Terms.
                    </p>
                    <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 text-sm text-gray-700">
                        <p className="font-semibold text-[#4960B2] mb-1">Have questions or legal inquiries?</p>
                        <p>Email: <a href="mailto:support@reliableauthenticationspaces.com" className="text-[#4960B2] underline">support@reliableauthenticationspaces.com</a></p>
                        <p className="mt-1">Visit our <Link to="/contact-us" className="text-[#4960B2] font-semibold underline">Contact Us</Link> page for direct inquiries or grievance redressal.</p>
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
                            Legal Information
                        </span>
                        <span className="text-blue-200 text-xs">Last Updated: {lastUpdated}</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
                        Terms &amp; Conditions
                    </h1>
                    <p className="text-blue-100 text-base sm:text-lg max-w-2xl leading-relaxed">
                        Please review these terms governing your rights, account responsibilities, property listings, and platform usage.
                    </p>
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
                                    to="/privacy-policy"
                                    className="text-xs font-bold text-[#4960B2] hover:underline flex items-center gap-1"
                                >
                                    View Privacy Policy →
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Terms Sections */}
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
                                <h3 className="text-base font-bold text-[#1e2d5c]">Need assistance or clarification?</h3>
                                <p className="text-xs text-gray-600 mt-0.5">Our support team is available to assist you with any questions regarding our terms.</p>
                            </div>
                            <Link
                                to="/contact-us"
                                className="px-5 py-2.5 bg-[#4960B2] hover:bg-[#3b4f98] text-white text-xs font-bold rounded-xl transition shadow-xs whitespace-nowrap"
                            >
                                Contact Support
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsAndConditions;
