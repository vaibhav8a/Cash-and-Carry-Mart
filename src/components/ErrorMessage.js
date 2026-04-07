import React from 'react';

const ErrorMessage = ({ message, onClose, type = 'danger' }) => {
  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role="alert">
      <i className="fas fa-exclamation-triangle me-2"></i>
      {message}
      {onClose && (
        <button
          type="button"
          className="btn-close"
          onClick={onClose}
          aria-label="Close"
        ></button>
      )}
    </div>
  );
};

export default ErrorMessage;