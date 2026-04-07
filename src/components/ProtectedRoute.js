import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  console.log('🔒 ProtectedRoute check:', {
    isAuthenticated,
    user: user?.email,
    userType: user?.user_type,
    loading,
    adminOnly,
    currentPath: location.pathname
  });

  // Show loading spinner while checking authentication
  if (loading) {
    return <LoadingSpinner />;
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    console.log('🔒 Not authenticated, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If admin route is requested but user is not admin
  if (adminOnly && user?.user_type !== 'admin') {
    console.log('🔒 Admin access required, user is:', user?.user_type);
    return <Navigate to="/" replace />;
  }

  console.log('🔒 Access granted');
  return children;
};

export default ProtectedRoute;