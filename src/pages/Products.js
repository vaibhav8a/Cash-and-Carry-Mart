import React, { useState, useEffect } from 'react';
import { productsAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      console.log('🛒 Fetching products...');
      const response = await productsAPI.getAll();
      console.log('📦 Products response:', response);

      if (response && response.data && response.data.success) {
        const productData = response.data.data || [];
        setProducts(productData);
        console.log('✅ Products loaded:', productData.length);

        // Debug: Show first product structure
        if (productData.length > 0) {
          console.log('🔍 First product:', productData[0]);
        }
      }
    } catch (err) {
      setError('Failed to fetch products');
      console.error('💥 Products error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    try {
      console.log('🛒 Adding to cart:', product.product_name);

      // Prepare product data for cart
      const productData = {
        name: product.product_name || product.name || `Product ${product.product_id}`,
        price: parseFloat(getProductPrice(product)),
        description: product.description || ''
      };

      console.log('� Product data for cart:', productData);

      // Add product with all details to cart
      await addToCart(product.product_id, 1, productData);

      console.log('✅ Added to cart successfully');
    } catch (error) {
      console.error('💥 Add to cart error:', error);
    }
  };

  const getProductPrice = (product) => {
    const price = product.unit_price ||
      product.price ||
      product.selling_price ||
      product.cost ||
      product.amount ||
      product.base_price;

    console.log(`💰 Price for ${product.product_name}:`, price);
    return price ? parseFloat(price).toFixed(2) : '9.99';
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading products...</span>
        </div>
        <p className="mt-2">Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">
            <i className="fas fa-store me-3 text-primary"></i>
            Our Products
          </h1>
          <p className="text-muted mb-4">
            <i className="fas fa-info-circle me-2"></i>
            Showing {products.length} products - All items available!
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-4">
            <i className="fas fa-box-open fa-4x text-muted"></i>
          </div>
          <h3>No products available</h3>
          <p className="text-muted">Check back later for new products!</p>
        </div>
      ) : (
        <div className="row">
          {products.map(product => (
            <div key={product.product_id} className="col-md-6 col-lg-4 col-xl-3 mb-4">
              <div className="card h-100 shadow-sm border-0">
                {/* Product Image Placeholder */}
                <div
                  className="card-img-top d-flex align-items-center justify-content-center"
                  style={{
                    height: '200px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontSize: '3rem',
                    fontWeight: 'bold',
                    borderRadius: '0.375rem 0.375rem 0 0'
                  }}
                >
                  📦
                </div>

                {/* Product Info */}
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title text-dark mb-2">
                    {product.product_name || product.name || 'Unknown Product'}
                  </h5>

                  <p className="card-text text-muted small mb-3">
                    {product.description || 'Fresh and high quality product'}
                  </p>

                  {/* Price */}
                  <div className="mt-auto">
                    <div className="mb-3">
                      <strong className="text-success fs-4">
                        ${getProductPrice(product)}
                      </strong>
                      <small className="text-muted ms-2">
                        <i className="fas fa-check-circle text-success me-1"></i>
                        In Stock
                      </small>
                    </div>

                    {/* Add to Cart Button - ALWAYS ENABLED */}
                    <button
                      className="btn btn-primary w-100 d-flex align-items-center justify-content-center"
                      onClick={() => handleAddToCart(product)}
                    >
                      <i className="fas fa-cart-plus me-2"></i>
                      Add to Cart
                    </button>
                  </div>
                </div>

                {/* Debug Info */}
                <div className="card-footer bg-light">
                  <small className="text-muted">
                    ID: {product.product_id} | Category: {product.category_id || 'N/A'}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;