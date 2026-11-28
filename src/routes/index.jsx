import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../config";
import SellerChatWidget from "../components/chat/SellerChatWidget";
import BuyerChatWidget from "../components/chat/BuyerChatWidget";

// Public Pages
import Home from "@pages/Home";
import Properties from "../pages/Properties";
import PropertyDetail from "../pages/PropertyDetail";
import Login from "@pages/Login";
import Register from "@pages/Register";
import ForgotPassword from "@pages/ForgotPassword";
import ResetPassword from "@pages/ResetPassword";
import VerifyOTP from "@pages/ResetOTP";
import MessagesPage from "../pages/MessagesPage";
import ContactForm from "../pages/ContactForm";
import RecentActivity from "../pages/RecentActivity";

// Dashboard Layout & Pages
import DashboardLayout from "@layouts/DashboardLayout";
import DashboardHome from "../pages/dashboard/DashboardHome";
import DashboardAllComp from "../pages/dashboard/dashboardAllComp";
import MyPropertiesAllcomp from "../pages/dashboard/MyPropertiesAllcomp";
import CategoriesAllComp from "../pages/dashboard/CategoriesAllComp";
import AmenitiesAllComp from "../pages/dashboard/AmenitiesAllComp";
import Messages from "../components/dashboard/Messages";
import MyFavorites from "../components/dashboard/MyFav";
import Reviews from "../components/dashboard/Reviews";
import MyPackage from "../components/dashboard/MyPackage";
import MyProfileComp from "../pages/dashboard/MyProfileComp";
import Settings from "../pages/dashboard/Settings";
import ManageUsers from "../pages/dashboard/ManageUsers";
import ManageRoles from "../pages/dashboard/ManageRoles";
import ManageConversations from "../pages/dashboard/ManageConversations";
import ManageCoupons from "../pages/dashboard/ManageCoupons";
import MyTransactions from "../components/dashboard/MyTransactions";
import ManageSubscriptions from "../pages/dashboard/ManageSubscriptions";
import About from "../pages/About";
import PricingPage from "../pages/PricingPage";
import CheckoutConsent from "../pages/CheckoutConsent";
import TermsAndConditions from "../pages/TermsAndConditions";
import PrivacyPolicy from "../pages/PrivacyPolicy";
import Blog from "../pages/Blog";
import ManageBlogs from "../pages/dashboard/ManageBlogs";
import ManageContacts from "../pages/dashboard/ManageContacts";
import ManageSubscribers from "../pages/dashboard/ManageSubscribers";
import Unsubscribe from "../pages/Unsubscribe";
import NotFound from "../pages/NotFound";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function LayoutWrapper({ children }) {
  const location = useLocation();
  const hideLayoutPaths = ["/login", "/register", "/forgot-password"];
  const shouldHideLayout =
    hideLayoutPaths.includes(location.pathname) ||
    location.pathname.startsWith("/reset-password");

  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios.get(`${API_URL}/api/profile/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      if (res.data?.user) setCurrentUser(res.data.user);
    }).catch(() => {});
  }, [location.pathname]);

  const isSellerOrAdmin = currentUser?.userType === 'seller' || currentUser?.userType === 'superadmin';

  return (
    <>
      {!shouldHideLayout && <Header />}
      {children}
      {!shouldHideLayout && <Footer />}
      {!shouldHideLayout && isSellerOrAdmin && <SellerChatWidget currentUser={currentUser} />}
      {!shouldHideLayout && (currentUser?.userType === 'buyer') && <BuyerChatWidget currentUser={currentUser} />}
    </>
  );
}

export default function AppRoutes() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LayoutWrapper> <Home /></LayoutWrapper>} />
        <Route path="/about-us" element={<LayoutWrapper> <About /></LayoutWrapper>} />
        <Route path="/login" element={<LayoutWrapper><Login /></LayoutWrapper>} />
        <Route path="/register" element={<LayoutWrapper><Register /></LayoutWrapper>} />
        <Route path="/forgot-password" element={<LayoutWrapper><ForgotPassword /></LayoutWrapper>} />
        <Route path="/reset-password/:token" element={<LayoutWrapper><ResetPassword /></LayoutWrapper>} />
        <Route path="/contact-us" element={<LayoutWrapper><ContactForm /></LayoutWrapper>} />
        <Route path="/properties" element={<LayoutWrapper><Properties /></LayoutWrapper>} />
        <Route path="/properties/:id" element={<LayoutWrapper><PropertyDetail /></LayoutWrapper>} />
        <Route path="/recent-activity" element={<LayoutWrapper><RecentActivity /></LayoutWrapper>} />
        <Route path="/verify-otp" element={<LayoutWrapper><VerifyOTP /></LayoutWrapper>} />
        <Route path="/messages" element={<LayoutWrapper><MessagesPage /></LayoutWrapper>} />
        <Route path="/pricing" element={<LayoutWrapper><PricingPage /></LayoutWrapper>} />
        <Route path="/pricing/checkout" element={<LayoutWrapper><CheckoutConsent /></LayoutWrapper>} />
        <Route path="/terms-and-conditions" element={<LayoutWrapper><TermsAndConditions /></LayoutWrapper>} />
        <Route path="/terms" element={<LayoutWrapper><TermsAndConditions /></LayoutWrapper>} />
        <Route path="/privacy-policy" element={<LayoutWrapper><PrivacyPolicy /></LayoutWrapper>} />
        <Route path="/privacy" element={<LayoutWrapper><PrivacyPolicy /></LayoutWrapper>} />
        <Route path="/blog" element={<LayoutWrapper><Blog /></LayoutWrapper>} />
        <Route path="/blogs" element={<LayoutWrapper><Blog /></LayoutWrapper>} />
        <Route path="/unsubscribe" element={<LayoutWrapper><Unsubscribe /></LayoutWrapper>} />

        {/* Dashboard Routes with Nested Navigation */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardAllComp />} />
          <Route path="my-properties" element={<MyPropertiesAllcomp />} />
          <Route path="categories" element={<CategoriesAllComp />} />
          <Route path="amenities" element={<AmenitiesAllComp />} />
          <Route path="messages" element={<Messages />} />
          <Route path="favorites" element={<MyFavorites />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="package" element={<MyPackage />} />
          <Route path="transactions" element={<MyTransactions />} />
          <Route path="subscriptions" element={<ManageSubscriptions />} />
          <Route path="profile" element={<MyProfileComp />} />
          <Route path="settings" element={<Settings />} />
          <Route path="manage-users" element={<ManageUsers />} />
          <Route path="manage-roles" element={<ManageRoles />} />
          <Route path="conversations" element={<ManageConversations />} />
          <Route path="coupons" element={<ManageCoupons />} />
          <Route path="blogs" element={<ManageBlogs />} />
          <Route path="contacts" element={<ManageContacts />} />
          <Route path="subscribers" element={<ManageSubscribers />} />
          <Route path="*" element={<NotFound isDashboard={true} />} />
        </Route>

        {/* 404 Catch-All for unknown URLs */}
        <Route path="*" element={<LayoutWrapper><NotFound /></LayoutWrapper>} />
      </Routes>
    </Router>
  );
}
