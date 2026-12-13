import React, { useState, useEffect, useRef } from "react";
import { FiChevronDown, FiUser, FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";  // <-- Import useNavigate
import axios from "axios";
import { API_URL } from '../../config';
import UserAvatar from "../common/UserAvatar";
import NotificationBell from "../common/NotificationBell";

const Navbar = ({ title, onProfileClick, profile: propProfile }) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [profile, setProfile] = useState(propProfile || null);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();  // <-- Initialize navigate

    useEffect(() => {
        if (propProfile) {
            setProfile(propProfile);
        }
    }, [propProfile]);

    // Fetch profile on mount if not provided by parent
    useEffect(() => {
        if (propProfile) return;
        const token = localStorage.getItem("token");
        if (token) {
            axios
                .get(`${API_URL}/api/profile/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })
                .then((res) => {
                    setProfile(res.data.user);
                    console.log("✅ Profile loaded:", res.data.user);
                })
                .catch((err) => {
                    console.error("❌ Failed to load profile", err);
                });
        }
    }, [propProfile]);

    // Handle outside click to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");  // <-- Redirect to home page
    };

    return (
        <div className="flex items-center justify-between px-6 py-4 bg-white relative">
            {/* Title */}
            <div className="flex items-center gap-8">
                <h1 className="text-xl font-semibold text-[#0D1C44]">{title}</h1>
            </div>

            {/* Search */}
            {/* <div className="absolute left-1/2 transform -translate-x-1/2">
                <div className="relative">
                    <FiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-[#4960B2] text-lg" />
                    <input
                        type="text"
                        placeholder="Search here..."
                        className="pl-10 pr-4 py-2 rounded-full bg-[#f7f8fa] text-sm text-gray-700 w-72 focus:outline-none"
                    />
                </div>
            </div> */}

            {/* Right */}
            <div className="flex items-center gap-6">
                {/* Notifications */}
                <NotificationBell profile={profile} />

                {/* Profile */}
                <div className="relative" ref={dropdownRef}>
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                    >
                        <UserAvatar
                            src={profile?.profileImage}
                            name={profile?.name}
                            role={profile?.userType}
                            size="w-10 h-10"
                            textSize="text-sm"
                        />
                        <div className="text-sm leading-tight">
                            <div className="text-[#0D1C44] font-medium">
                                {profile?.name || "User"}
                            </div>
                            <div className="text-gray-400 text-xs">
                                {profile?.userType?.toUpperCase() || "Role"}
                            </div>
                        </div>
                        <FiChevronDown className="text-sm text-gray-500" />
                    </div>

                    {/* Dropdown */}
                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg z-50">
                            <div
                                className="p-3 flex items-center gap-3 hover:bg-[#4960B2] hover:text-white cursor-pointer rounded-t-xl"
                                onClick={() => {
                                    setDropdownOpen(false);
                                    onProfileClick();
                                }}
                            >
                                <FiUser />
                                <span className="text-sm font-medium">My Profile</span>
                            </div>
                            <div
                                className="p-3 flex items-center gap-3 hover:bg-[#4960B2] hover:text-white cursor-pointer rounded-b-xl"
                                onClick={handleLogout}
                            >
                                <FiLogOut />
                                <span className="text-sm font-medium">Logout</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Navbar;
