import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { getColoredPlaceholder } from '../utils/imageUtils';
import LoadingSpinner from '../components/LoadingSpinner';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate ID
      if (!id || isNaN(id)) {
        setError('Invalid product ID');
        setLoading(false);
        return;
      }

      const response = await productsAPI.getProduct(id);

      if (response.data && response.data.success) {
        setProduct(response.data.data);
      } else {
        setError(response.data?.message || 'Product not found');
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setError('Product not found');
      } else if (error.response?.status === 400) {
        setError('Invalid product ID');
      } else {
        setError('Failed to load product details');
      }
    } finally {
      setLoading(false);
    }
  }; const handleAddToCart = async () => {
    try {
      if (!user) {
        navigate('/login');
        return;
      }

      await addToCart(product.product_id, quantity);
      // Show success message or update UI
    } catch (error) {
      // Handle error silently or show user-friendly message
    }
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= (product?.quantity_in_stock || 0)) {
      setQuantity(newQuantity);
    }
  };

  const getImageUrl = (imagePath) => {
    // Always return local placeholder to avoid network issues
    return getColoredPlaceholder(500, 400, '#f8f9fa', '#6c757d', 'Product Image');
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="fas fa-star text-warning"></i>);
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="fas fa-star-half-alt text-warning"></i>);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<i key={`empty-${i}`} className="far fa-star text-warning"></i>);
    }

    return stars;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-6 text-center">
            <div className="alert alert-danger">
              <i className="fas fa-exclamation-triangle fa-3x mb-3"></i>
              <h4>Oops! Something went wrong</h4>
              <p>{error}</p>
              <div className="mt-3">
                <Link to="/products" className="btn btn-primary me-2">
                  <i className="fas fa-arrow-left me-2"></i>
                  Back to Products
                </Link>
                <button onClick={loadProduct} className="btn btn-outline-primary">
                  <i className="fas fa-redo me-2"></i>
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-6 text-center">
            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
            <h4 className="text-muted">Product Not Found</h4>
            <p className="text-muted">The product you're looking for doesn't exist.</p>
            <Link to="/products" className="btn btn-primary">
              <i className="fas fa-arrow-left me-2"></i>
              Back to Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-page">
      <div className="container py-4">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/products">Products</Link>
            </li>
            {product.category_name && (
              <li className="breadcrumb-item">
                <Link to={`/products?category=${encodeURIComponent(product.category_name)}`}>
                  {product.category_name}
                </Link>
              </li>
            )}
            <li className="breadcrumb-item active" aria-current="page">
              {product.product_name}
            </li>
          </ol>
        </nav>

        {/* Product Details */}
        <div className="row">
          {/* Product Image */}
          <div className="col-lg-6 mb-4">
            <div className="product-image-container">
              <img
                src={getImageUrl(product.image_url)}
                alt={product.product_name}
                className="img-fluid rounded shadow-sm"
                style={{ width: '100%', height: 'auto', maxHeight: '500px', objectFit: 'cover' }}
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="col-lg-6">
            <div className="product-info">
              {/* Category */}
              {product.category_name && (
                <div className="mb-2">
                  <Link
                    to={`/products?category=${encodeURIComponent(product.category_name)}`}
                    className="badge bg-secondary text-decoration-none"
                  >
                    {product.category_name}
                  </Link>
                </div>
              )}

              {/* Product Name */}
              <h1 className="h2 mb-3">{product.product_name}</h1>

              {/* Rating */}
              {product.avg_rating > 0 && (
                <div className="mb-3">
                  <div className="d-flex align-items-center">
                    <div className="me-2">
                      {renderStars(product.avg_rating)}
                    </div>
                    <span className="text-muted">
                      ({product.review_count} review{product.review_count !== 1 ? 's' : ''})
                    </span>
                  </div>
                </div>
              )}

              {/* Price */}
              <div className="price-section mb-4">
                <div className="d-flex align-items-center">
                  <span className="h3 text-primary mb-0">₹{product.price}</span>
                  {product.discount_percentage > 0 && (
                    <>
                      <span className="badge bg-danger ms-3 fs-6">
                        {product.discount_percentage}% OFF
                      </span>
                      <span className="text-muted text-decoration-line-through ms-2">
                        ₹{(product.price / (1 - product.discount_percentage / 100)).toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-4">
                  <h5>Description</h5>
                  <p className="text-muted">{product.description}</p>
                </div>
              )}

              {/* Stock Status */}
              <div className="stock-info mb-4">
                <div className="d-flex align-items-center">
                  <span className="me-2">
                    <strong>Availability:</strong>
                  </span>
                  {product.quantity_in_stock > 0 ? (
                    <span className="text-success">
                      <i className="fas fa-check-circle me-1"></i>
                      In Stock ({product.quantity_in_stock} available)
                    </span>
                  ) : (
                    <span className="text-danger">
                      <i className="fas fa-times-circle me-1"></i>
                      Out of Stock
                    </span>
                  )}
                </div>
              </div>

              {/* Supplier Info */}
              {product.supplier_name && (
                <div className="supplier-info mb-4">
                  <small className="text-muted">
                    <i className="fas fa-truck me-1"></i>
                    Supplied by: {product.supplier_name}
                  </small>
                </div>
              )}

              {/* Add to Cart Section */}
              {product.quantity_in_stock > 0 && (
                <div className="add-to-cart-section mb-4">
                  <div className="row align-items-center">
                    <div className="col-md-4 mb-3">
                      <label htmlFor="quantity" className="form-label">Quantity</label>
                      <div className="input-group">
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => handleQuantityChange(quantity - 1)}
                          disabled={quantity <= 1}
                        >
                          <i className="fas fa-minus"></i>
                        </button>
                        <input
                          type="number"
                          id="quantity"
                          className="form-control text-center"
                          value={quantity}
                          onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                          min="1"
                          max={product.quantity_in_stock}
                        />
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => handleQuantityChange(quantity + 1)}
                          disabled={quantity >= product.quantity_in_stock}
                        >
                          <i className="fas fa-plus"></i>
                        </button>
                      </div>
                    </div>
                    <div className="col-md-8">
                      <button
                        className="btn btn-primary btn-lg w-100"
                        onClick={handleAddToCart}
                      >
                        <i className="fas fa-cart-plus me-2"></i>
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="action-buttons">
                <div className="d-flex gap-2">
                  <Link to="/products" className="btn btn-outline-secondary">
                    <i className="fas fa-arrow-left me-2"></i>
                    Back to Products
                  </Link>
                  <button className="btn btn-outline-primary">
                    <i className="far fa-heart me-2"></i>
                    Add to Wishlist
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        {product.reviews && product.reviews.length > 0 && (
          <div className="reviews-section mt-5">
            <h3>Customer Reviews</h3>
            <div className="row">
              {product.reviews.map((review, index) => (
                <div key={index} className="col-lg-6 mb-3">
                  <div className="card">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <strong>{review.reviewer_name || 'Anonymous'}</strong>
                          <div>
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <small className="text-muted">
                          {new Date(review.created_at).toLocaleDateString()}
                        </small>
                      </div>
                      <p className="card-text">{review.review_text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {product.related_products && product.related_products.length > 0 && (
          <div className="related-products mt-5">
            <h3>Related Products</h3>
            <div className="row">
              {product.related_products.map((relatedProduct) => (
                <div key={relatedProduct.product_id} className="col-lg-3 col-md-6 mb-4">
                  <div className="card h-100">
                    <img
                      src={getImageUrl(relatedProduct.image_url)}
                      className="card-img-top"
                      alt={relatedProduct.product_name}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                    <div className="card-body d-flex flex-column">
                      <h6 className="card-title">{relatedProduct.product_name}</h6>
                      <div className="mt-auto">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="h6 text-primary mb-0">₹{relatedProduct.price}</span>
                          {relatedProduct.avg_rating > 0 && (
                            <div>
                              {renderStars(relatedProduct.avg_rating)}
                            </div>
                          )}
                        </div>
                        <Link
                          to={`/products/${relatedProduct.product_id}`}
                          className="btn btn-outline-primary btn-sm w-100"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;