import React from 'react';
import { useCart } from '../contexts/CartContext';
import { Link } from 'react-router-dom';

const Cart = () => {
  const cartContext = useCart();

  if (!cartContext) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">Cart system not available</div>
      </div>
    );
  }

  const { cart, loading, removeFromCart, updateQuantity, getCartTotal, getCartCount } = cartContext;

  const cartItems = Array.isArray(cart) ? cart : [];
  const cartCount = typeof getCartCount === 'function' ? getCartCount() : 0;
  const totalPrice = typeof getCartTotal === 'function' ? getCartTotal() : 0;

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading cart...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="mb-4">
        <i className="fas fa-shopping-cart me-3 text-primary"></i>
        Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <i className="fas fa-shopping-cart fa-4x text-muted mb-4"></i>
          <h3>Your cart is empty</h3>
          <p className="text-muted mb-4">Add some products to get started!</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            <i className="fas fa-store me-2"></i>
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="row">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Cart Items ({cartCount})</h5>
              </div>
              <div className="card-body">
                {cartItems.map((item, index) => {
                  const itemId = item?.cart_item_id || index;
                  const productId = item?.product_id || 'Unknown';
                  const quantity = item?.quantity || 1;
                  const price = item?.price || 9.99;

                  return (
                    <div key={itemId} className="row align-items-center border-bottom py-3">
                      <div className="col-md-2">
                        <div
                          className="d-flex align-items-center justify-content-center bg-primary text-white"
                          style={{ height: '60px', width: '60px', borderRadius: '8px' }}
                        >
                          📦
                        </div>
                      </div>
                      <div className="col-md-4">
                        <h6>{item?.product_name || `Product ${productId}`}</h6>
                        <small className="text-muted">
                          {item?.description || 'Recently added'}
                        </small>
                      </div>
                      <div className="col-md-2">
                        <div className="input-group input-group-sm">
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => updateQuantity && updateQuantity(itemId, Math.max(1, quantity - 1))}
                          >
                            -
                          </button>
                          <span className="form-control text-center">{quantity}</span>
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => updateQuantity && updateQuantity(itemId, quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="col-md-2">
                        <strong>${price.toFixed(2)}</strong>
                      </div>
                      <div className="col-md-2">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => removeFromCart && removeFromCart(itemId)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Order Summary</h5>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-2">
                  <span>Items ({cartCount}):</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping:</span>
                  <span>Free</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between">
                  <strong>Total:</strong>
                  <strong>${totalPrice.toFixed(2)}</strong>
                </div>

                <div className="mt-4">
                  <Link to="/checkout" className="btn btn-success w-100 mb-2">
                    <i className="fas fa-credit-card me-2"></i>
                    Proceed to Checkout
                  </Link>
                  <Link to="/products" className="btn btn-outline-primary w-100">
                    <i className="fas fa-store me-2"></i>
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;