import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import RestaurantDashboard from './pages/RestaurantDashboard';
import Menu from './pages/Menu';
import Checkout from './pages/Checkout';
import { CartProvider } from './context/CartContext';
import CartDrawer from './components/CartDrawer';
import './App.css';

// Protected Route Wrapper to enforce login and role checks
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('authToken');
  let userRole = 'customer';
  let isExpired = false;

  if (token) {
    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      userRole = payload.role;
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        isExpired = true;
      }
    } catch (e) {
      console.error('Failed to decode token:', e);
      isExpired = true;
    }
  }

  if (!token || isExpired) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('registeredUser');
    localStorage.removeItem('bitedash_cart');
    localStorage.removeItem('bitedash_cart_restaurant');
    return <Navigate to="/login" replace />;
  }

  if (userRole !== allowedRole) {
    // Redirect logged-in users to their correct dashboard if they try to access the other one
    return <Navigate to={userRole === 'restaurant' ? '/restaurant-dashboard' : '/customer-dashboard'} replace />;
  }

  return children;
}

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route 
              path="/customer-dashboard" 
              element={
                <ProtectedRoute allowedRole="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/restaurant/:id/menu" 
              element={
                <ProtectedRoute allowedRole="customer">
                  <Menu />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/checkout" 
              element={
                <ProtectedRoute allowedRole="customer">
                  <Checkout />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/restaurant-dashboard" 
              element={
                <ProtectedRoute allowedRole="restaurant">
                  <RestaurantDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          {/* Global sliding shopping cart drawer */}
          <CartDrawer />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}
