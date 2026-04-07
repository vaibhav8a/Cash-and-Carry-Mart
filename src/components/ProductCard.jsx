```javascript
import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  return (
    <div className="card h-100">
      <div 
        className="card-img-top d-flex align-items-center justify-content-center"
        style={{ 
          height: '200px', 
          backgroundColor: '#667eea',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          fontSize: '3rem',
          fontWeight: 'bold'
        }}
      >
        📦
      </div>
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{product.product_name || product.name}</h5>
        <p className="card-text">{product.description}</p>
        <p className="card-text">
          <strong>${(product.price || product.unit_price)?.toFixed(2)}</strong>
        </p>
        <div className="mt-auto">
          <button className="btn btn-primary w-100">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
```