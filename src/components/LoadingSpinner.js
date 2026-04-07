import React from 'react';

const LoadingSpinner = ({ size = 'large', message = 'Loading...' }) => {
  const spinnerSize = size === 'small' ? 'spinner-border-sm' : '';

  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <div className={`spinner-border text-primary ${spinnerSize}`} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      {message && (
        <p className="text-muted mt-3 mb-0">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;