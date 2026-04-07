import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const AuthDebug = () => {
  const { user, isAuthenticated, loading, error } = useAuth();

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      background: '#f8f9fa',
      border: '1px solid #dee2e6',
      borderRadius: '5px',
      padding: '10px',
      fontSize: '12px',
      maxWidth: '300px',
      zIndex: 9999
    }}>
      <strong>🔐 Auth Debug:</strong>
      <br />
      <strong>Authenticated:</strong> {isAuthenticated ? '✅' : '❌'}
      <br />
      <strong>Loading:</strong> {loading ? '⏳' : '✅'}
      <br />
      <strong>User:</strong> {user ? `${user.email} (${user.user_type})` : 'None'}
      <br />
      <strong>Token:</strong> {localStorage.getItem('token') ? '✅' : '❌'}
      <br />
      {error && (
        <>
          <strong>Error:</strong> <span style={{ color: 'red' }}>{error}</span>
          <br />
        </>
      )}
      <strong>Path:</strong> {window.location.pathname}
    </div>
  );
};

export default AuthDebug;