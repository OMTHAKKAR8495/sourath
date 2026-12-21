import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import KathiyawadiHost from './components/KathiyawadiHost.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import BlogPage from './pages/BlogPage.jsx';
import MemoPage from './pages/MemoPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrderTrackingPage from './pages/OrderTrackingPage.jsx';
import KitchenDashboardPage from './pages/KitchenDashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import WaiterDashboardPage from './pages/WaiterDashboardPage.jsx';
import LoginPortalSelectPage from './pages/LoginPortalSelectPage.jsx';
import CustomerLoginPage from './pages/CustomerLoginPage.jsx';
import KitchenLoginPage from './pages/KitchenLoginPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="container py-5">
          <div className="alert alert-danger">
            <h4 className="fw-bold">Application Error</h4>
            <pre className="mb-0 small">{String(this.state.error?.stack || this.state.error)}</pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Navbar />
          <CartDrawer />
          <KathiyawadiHost />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/menu.html" element={<Navigate to="/menu" replace />} />
            <Route path="/story" element={<StoryPage />} />
            <Route path="/story.html" element={<Navigate to="/story" replace />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog.html" element={<Navigate to="/blog" replace />} />
            <Route path="/memo" element={<MemoPage />} />
            <Route path="/memo.html" element={<Navigate to="/memo" replace />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order/:orderId" element={<OrderTrackingPage />} />
            <Route path="/kitchen" element={<KitchenDashboardPage />} />
            <Route path="/kitchen.html" element={<Navigate to="/kitchen" replace />} />
            <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin-dashboard.html" element={<Navigate to="/admin-dashboard" replace />} />
            <Route path="/waiter" element={<WaiterDashboardPage />} />
            <Route path="/waiter.html" element={<Navigate to="/waiter" replace />} />
            <Route path="/customer-login" element={<CustomerLoginPage />} />
            <Route path="/customer-login.html" element={<Navigate to="/customer-login" replace />} />
            <Route path="/kitchen-login" element={<KitchenLoginPage />} />
            <Route path="/kitchen-login.html" element={<Navigate to="/kitchen-login" replace />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/admin-login.html" element={<Navigate to="/admin-login" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
    </ErrorBoundary>
  );
}
