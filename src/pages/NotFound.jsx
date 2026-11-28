import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHome, FiArrowLeft, FiSearch, FiCompass } from 'react-icons/fi';

const NotFound = ({ isDashboard = false }) => {
    const navigate = useNavigate();

    return (
        <div className={`min-h-[70vh] flex items-center justify-center px-4 py-16 ${isDashboard ? 'bg-transparent' : 'bg-[#F8FAFC]'}`}>
            <div className="max-w-2xl w-full text-center">
                {/* 404 Visual Icon Badge */}
                <div className="relative inline-flex items-center justify-center mb-6">
                    <div className="w-28 h-28 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#4960B2] shadow-sm">
                        <FiCompass className="w-14 h-14 animate-spin-slow text-[#4960B2]" style={{ animationDuration: '20s' }} />
                    </div>
                    <span className="absolute -bottom-2 -right-2 bg-gradient-to-r from-[#4960B2] to-[#1e2d5c] text-white text-xs font-black px-3 py-1 rounded-full shadow-md uppercase tracking-wider">
                        Error 404
                    </span>
                </div>

                {/* Main 404 Heading */}
                <h1 className="text-6xl sm:text-7xl font-black text-[#1e2d5c] tracking-tight mb-3">
                    4<span className="text-[#4960B2]">0</span>4
                </h1>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3">
                    {isDashboard ? 'Dashboard Page Not Found' : 'Oops! Page Not Found'}
                </h2>

                <p className="text-gray-500 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
                    {isDashboard 
                        ? 'The dashboard section you are looking for does not exist or you may not have permission to access it.'
                        : 'The page you are looking for might have been moved, renamed, or no longer exists. Let’s get you back on track.'
                    }
                </p>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 font-bold text-sm transition shadow-2xs cursor-pointer active:scale-95"
                    >
                        <FiArrowLeft size={16} />
                        Go Back
                    </button>

                    <Link
                        to={isDashboard ? "/dashboard" : "/"}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4960B2] hover:bg-[#3b4f98] text-white font-bold text-sm transition shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
                    >
                        <FiHome size={16} />
                        {isDashboard ? 'Dashboard Home' : 'Back to Home'}
                    </Link>

                    {!isDashboard && (
                        <Link
                            to="/properties"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/60 text-[#4960B2] hover:bg-blue-100/60 font-bold text-sm transition shadow-2xs active:scale-95"
                        >
                            <FiSearch size={16} />
                            Browse Properties
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotFound;
