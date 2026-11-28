import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_URL } from '../../config';
import SellingLogo from '@assets/homelogo/selling-logo.svg';
import SaleLogo from '@assets/homelogo/sale-logo.svg';
import RightDealLogo from '@assets/homelogo/right-deal-logo.svg';
import FreeProperty from '@assets/homelogo/free-property.svg';

const propertyData = [
    {
        id: 1,
        image: SellingLogo,
        title: 'Get Started with Buying & Selling',
        description:
            "Whether you're looking to find your dream home or list your property for the right buyer, our platform makes the process simple and seamless. Join today to explore the latest listings, connect with trusted buyers and sellers, and manage everything in one place — all with just a few clicks.",
    },
    {
        id: 2,
        image: SaleLogo,
        title: 'Complete Support from Search to Sale',
        description:
            "After you’ve shortlisted a property, Reliable Authentication Space steps in to ensure you have everything you need to make a confident decision. Our experienced team supports you throughout the entire journey — from scheduling property visits to handling negotiations — making the process simple and stress-free.",
    },
    {
        id: 3,
        image: RightDealLogo,
        title: 'Find the Right Deal for You',
        description:
            "We understand that every buyer has unique needs. That’s why we help you explore options that truly match your preferences and budget — ensuring you get the most value with expert support every step of the way.",
    },
];

const PostYourProperty = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handlePostPropertyClick = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error("Please log in. Only registered sellers and admins are allowed to post properties.");
            navigate('/login');
            return;
        }

        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/api/profile/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const user = res.data?.user;
            const isSeller = user?.userType === 'seller';
            const isSuperAdmin = user?.userType === 'superadmin' || user?.role === 'superadmin';

            if (isSeller || isSuperAdmin) {
                navigate('/dashboard/my-properties?addNew=true');
            } else {
                toast.error("Only registered sellers or admins are allowed to post properties. Please login with a seller account.");
                navigate('/login');
            }
        } catch (err) {
            console.error("Error verifying seller status:", err);
            toast.error("Session expired. Please log in to continue.");
            navigate('/login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-[1320px] mx-auto px-4 py-16">
            <div className="bg-gradient-to-r from-[#302C7E] to-[#4960B2] rounded-[16px] flex flex-col md:flex-row overflow-hidden shadow-lg">
                {/* Text Section */}
                <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col justify-center">
                    <h2 className="text-white text-[24px] md:text-[36px] font-extrabold mb-4 leading-tight">
                        Post Your Property for Free Today!
                    </h2>
                    <p className="text-white/90 text-[14px] md:text-[16px] leading-relaxed mb-6">
                        Get your property seen by the right buyers and tenants — fast, verified, and hassle-free.
                    </p>
                    <button
                        onClick={handlePostPropertyClick}
                        disabled={loading}
                        className="bg-white text-[#4960B2] font-bold px-7 py-3 rounded-xl w-fit shadow-md hover:bg-gray-100 hover:shadow-lg transition-all active:scale-95 cursor-pointer disabled:opacity-70 flex items-center gap-2"
                    >
                        {loading ? 'Checking account...' : 'Post Your Property Now'}
                    </button>
                </div>

                {/* Image Section */}
                <div className="w-full md:w-1/2 flex justify-center items-end p-4 md:p-0">
                    <img
                        src={FreeProperty}
                        alt="Post Property"
                        className="h-[80%] max-h-[320px] object-contain"
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                </div>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-12">
                {propertyData.map((item) => (
                    <div
                        key={item.id}
                        className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col items-center text-center border border-gray-100"
                    >
                        <img
                            src={item.image}
                            alt={item.title}
                            className="w-16 h-16 object-contain mb-4"
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <h3 className="text-lg font-bold text-[#111111] mb-2.5">
                            {item.title}
                        </h3>
                        <p className="text-[#555] text-sm leading-relaxed">
                            {item.description}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PostYourProperty;
