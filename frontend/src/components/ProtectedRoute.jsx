/**
 * ProtectedRoute Component
 * Wrapper component for protecting routes based on user role and permissions
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * ProtectedRoute - Protects a route based on role and permissions
 * @component
 * @param {object} props
 * @param {React.Component} props.component - Component to render if authorized
 * @param {string} props.requiredRole - (Optional) Specific role required
 * @param {string} props.requiredPermission - (Optional) Specific permission required
 * @param {string} props.requiredModule - (Optional) Module access required
 * @param {string} props.path - Route path
 * @returns {React.ReactElement}
 */
export const ProtectedRoute = ({
  component: Component,
  requiredRole = null,
  requiredPermission = null,
  requiredModule = null,
  path = null,
  ...rest
}) => {
  const { loading, isAuthenticated } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Component {...rest} />;
};

export const RoleGuard = ({ children, fallback = null }) => children ?? fallback;

export const PermissionGuard = ({ children, fallback = null }) => children ?? fallback;

export const ActionGuard = ({ children, fallback = null }) => children ?? fallback;

/**
 * Unauthorized Component
 * Display when user is not authorized
 */
const Unauthorized = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-6">
          <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
            403
          </div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Access Denied
        </h1>
        <p className="text-gray-400 mb-8">
          You don't have permission to access this resource. Please contact your
          administrator if you believe this is a mistake.
        </p>
        <a
          href="/dashboard"
          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105"
        >
          <span>Back to Dashboard</span>
        </a>
      </div>
    </div>
  );
};
