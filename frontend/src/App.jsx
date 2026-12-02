import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AboutUsPage from './pages/AboutUsPage';
import OurMenuPage from './pages/OurMenuPage';
import CuisineDetailPage from './pages/CuisineDetailPage';
import OrderOnlinePage from './pages/OrderOnlinePage';
import BlogPage from './pages/BlogPage';
import GalleryPage from './pages/GalleryPage';
import ContactUsPage from './pages/ContactUsPage';
import LegalPoliciesPage from './pages/LegalPoliciesPage';
import SignInPage from './pages/SignInPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/menu" element={<OurMenuPage />} />
              <Route path="/cuisines" element={<Navigate to="/cuisines/indian" replace />} />
              <Route path="/cuisines/:slug" element={<CuisineDetailPage />} />
              <Route path="/order-online" element={<OrderOnlinePage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactUsPage />} />
              <Route path="/legal" element={<LegalPoliciesPage />} />
            </Route>

            {/* Standalone Auth & Admin Layouts matching Stitch */}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
