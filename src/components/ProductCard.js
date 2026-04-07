import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product, onAddToCart, cartLoading }) => {
  const {
    product_id,
    product_name,
    description,
    price,
    discount_percentage,
    image_url,
    is_featured,
    quantity_in_stock,
    avg_rating,
    review_count,
    category_name
  } = product;

  // Ensure price and discount_percentage are numbers
  const productPrice = parseFloat(price) || 0;
  const discountPercent = parseFloat(discount_percentage) || 0;
  const stockQuantity = parseInt(quantity_in_stock) || 0;
  const rating = parseFloat(avg_rating) || 0;
  const reviewsCount = parseInt(review_count) || 0;

  const discountedPrice = discountPercent > 0
    ? productPrice * (1 - discountPercent / 100)
    : productPrice;

  const handleAddToCart = () => {
    if (stockQuantity > 0) {
      onAddToCart(product_id);
    }
  };

  return (
    <div className="product-card card h-100 shadow-sm border-0">
      {/* Product Image */}
      <div className="position-relative">
        <img
          src={image_url}
          className="card-img-top"
          alt={product_name}
          style={{ height: '200px', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/300x200/28a745/ffffff?text=${encodeURIComponent(product_name)}`;
          }}
        />

        {/* Badges */}
        <div className="position-absolute top-0 start-0 p-2">
          {is_featured && (
            <span className="badge bg-warning text-dark me-1">Featured</span>
          )}
          {discountPercent > 0 && (
            <span className="badge bg-danger">{discountPercent}% OFF</span>
          )}
        </div>

        {/* Stock Status */}
        <div className="position-absolute top-0 end-0 p-2">
          {stockQuantity === 0 ? (
            <span className="badge bg-secondary">Out of Stock</span>
          ) : stockQuantity <= 10 ? (
            <span className="badge bg-warning text-dark">Low Stock</span>
          ) : null}
        </div>
      </div>

      {/* Product Info */}
      <div className="card-body d-flex flex-column">
        {/* Category */}
        <small className="text-muted mb-1">{category_name}</small>

        {/* Product Name */}
        <h6 className="card-title fw-bold mb-2">
          <Link
            to={`/products/${product_id}`}
            className="text-decoration-none text-dark"
          >
            {product_name}
          </Link>
        </h6>

        {/* Description */}
        <p className="card-text text-muted small mb-2">
          {description && description.length > 80
            ? `${description.substring(0, 80)}...`
            : description}
        </p>

        {/* Rating */}
        {rating > 0 && (
          <div className="mb-2">
            <div className="d-flex align-items-center">
              <div className="text-warning me-1">
                {'★'.repeat(Math.floor(rating))}
                {'☆'.repeat(5 - Math.floor(rating))}
              </div>
              <small className="text-muted">
                ({rating.toFixed(1)}) • {reviewsCount} reviews
              </small>
            </div>
          </div>
        )}

        {/* Price Section */}
        <div className="mt-auto">
          <div className="price-section mb-3">
            <div className="d-flex align-items-center">
              <span className="h5 mb-0 text-success fw-bold">
                ₹{discountedPrice.toFixed(2)}
              </span>
              {discountPercent > 0 && (
                <span className="text-muted text-decoration-line-through ms-2">
                  ₹{productPrice.toFixed(2)}
                </span>
              )}
            </div>
            {discountPercent > 0 && (
              <small className="text-success">
                You save ₹{(productPrice - discountedPrice).toFixed(2)}
              </small>
            )}
          </div>

          {/* Action Buttons */}
          <div className="d-flex gap-2">
            <button
              className="btn btn-primary flex-fill"
              onClick={handleAddToCart}
              disabled={stockQuantity === 0 || cartLoading}
            >
              {cartLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" />
                  Adding...
                </>
              ) : stockQuantity === 0 ? (
                'Out of Stock'
              ) : (
                'Add to Cart'
              )}
            </button>

            <Link
              to={`/products/${product_id}`}
              className="btn btn-outline-primary"
            >
              View
            </Link>
          </div>

          {/* Stock Info */}
          {stockQuantity > 0 && stockQuantity <= 10 && (
            <small className="text-warning d-block mt-1">
              Only {stockQuantity} left in stock!
            </small>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;