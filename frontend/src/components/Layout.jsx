/**
 * Layout Component
 * Main layout wrapper with sidebar and role-based access control
 */

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Sidebar from './Sidebar';
import { isAuthorizedForRoute } from '../lib/rbac';

export const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/register', '/forgot-password', '/'];

  useEffect(() => {
    // Check if current route requires authentication
    if (!publicRoutes.includes(location.pathname)) {
      if (!isAuthenticated) {
        navigate('/login', { replace: true });
        return;
      }

      // Check role-based route authorization
      if (user && !isAuthorizedForRoute(user.role, location.pathname)) {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, location.pathname, navigate]);

  // Don't show sidebar on public pages
  const showSidebar = !publicRoutes.includes(location.pathname) && isAuthenticated;

  return (
    <div className="flex h-screen bg-gray-900">
      {showSidebar && <Sidebar />}
      <main
        className={`flex-1 overflow-auto transition-all duration-300 ${
          showSidebar ? 'md:ml-0' : ''
        }`}
      >
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
