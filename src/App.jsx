import React, { useEffect } from 'react';
import AppRoutes from '@routes/index';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { API_URL } from './config';

export default function App() {
  useEffect(() => {
    const syncFavicon = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/settings/logo`);
        const faviconLink = document.getElementById('dynamic-favicon');
        if (res.data?.logoUrl && faviconLink) {
          const logoFullUrl = res.data.logoUrl.startsWith('http')
            ? res.data.logoUrl
            : `${API_URL}${res.data.logoUrl}`;
          faviconLink.href = logoFullUrl;
        } else if (faviconLink) {
          faviconLink.href = '/favicon.svg';
        }
      } catch {
        // Default favicon remains in place
      }
    };

    syncFavicon();
    window.addEventListener('logoUpdated', syncFavicon);
    return () => window.removeEventListener('logoUpdated', syncFavicon);
  }, []);

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <AppRoutes />
    </>
  );
}