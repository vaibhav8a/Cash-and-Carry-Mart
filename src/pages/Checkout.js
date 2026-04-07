import React, { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Checkout = () => {
  const { cart, clearCart, getCartTotal, getCartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const [formData, setFormData] = useState({
    shipping_address: '',
    payment_method: 'card',
    phone: '',
    notes: ''
  });

  const cartItems = Array.isArray(cart) ? cart : [];
  const cartCount = typeof getCartCount === 'function' ? getCartCount() : 0;
  const totalPrice = typeof getCartTotal === 'function' ? getCartTotal() : 0;

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    setLoading(true);

    try {
      console.log('📦 Placing order for user:', user?.user_id);
      console.log('💰 Cart total before sending:', totalPrice);

      const orderData = {
        user_id: user?.user_id || 1,
        items: cartItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price || 9.99
        })),
        total_amount: parseFloat((totalPrice * 1.1).toFixed(2)), // Ensure it's a number
        shipping_address: formData.shipping_address || 'Default Address',
        payment_method: formData.payment_method,
        phone: formData.phone,
        notes: formData.notes
      };

      console.log('📋 Order data being sent:', orderData);
      console.log('💰 Total amount being sent:', orderData.total_amount); console.log('📋 Order data:', orderData);

      const response = await axios.post('http://localhost:5001/api/orders', orderData);

      console.log('✅ Order response:', response.data);

      if (response.data.success) {
        setOrderDetails(response.data.data);
        setOrderPlaced(true);

        // Clear cart after successful order
        if (clearCart) {
          clearCart();
        }

        console.log('🎉 Order placed successfully!');
      } else {
        alert('Failed to place order: ' + response.data.message);
      }

    } catch (error) {
      console.error('💥 Order error:', error);
      alert('Failed to place order: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced && orderDetails) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card">
              <div className="card-body text-center">
                <div className="mb-4">
                  <i className="fas fa-check-circle fa-4x text-success"></i>
                </div>
                <h2 className="text-success mb-3">Order Placed Successfully!</h2>
                <div className="bg-light p-4 rounded mb-4">
                  <h5>Order Details:</h5>
                  <p><strong>Order Number:</strong> {orderDetails.order_number}</p>
                  <p><strong>Total Amount:</strong> ${orderDetails.total_amount?.toFixed(2)}</p>
                  <p><strong>Status:</strong> <span className="badge bg-warning">{orderDetails.status}</span></p>
                </div>
                <div className="d-grid gap-2">
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate('/products')}
                  >
                    Continue Shopping
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => navigate('/my-orders')}
                  >
                    View My Orders
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <h2>Your cart is empty</h2>
          <p>Add some products before checking out!</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/products')}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="mb-4">
        <i className="fas fa-credit-card me-3 text-primary"></i>
        Checkout
      </h1>

      <div className="row">
        <div className="col-lg-8">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Order Summary ({cartCount} items)</h5>
            </div>
            <div className="card-body">
              {cartItems.map((item, index) => (
                <div key={item.cart_item_id || index} className="row align-items-center border-bottom py-2">
                  <div className="col-md-1">
                    <div
                      className="bg-primary text-white d-flex align-items-center justify-content-center"
                      style={{ height: '40px', width: '40px', borderRadius: '4px', fontSize: '1.2rem' }}
                    >
                      📦
                    </div>
                  </div>
                  <div className="col-md-5">
                    <span>{item?.product_name || `Product ${item.product_id}`}</span>
                    {item?.description && (
                      <small className="text-muted d-block">{item.description}</small>
                    )}
                  </div>
                  <div className="col-md-2">
                    <span>Qty: {item.quantity}</span>
                  </div>
                  <div className="col-md-2">
                    <span>${(item.price || 9.99).toFixed(2)}</span>
                  </div>
                  <div className="col-md-2">
                    <strong>${((item.price || 9.99) * item.quantity).toFixed(2)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Shipping & Payment Info</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handlePlaceOrder}>
                <div className="mb-3">
                  <label htmlFor="shipping_address" className="form-label">Shipping Address</label>
                  <textarea
                    className="form-control"
                    id="shipping_address"
                    name="shipping_address"
                    rows="3"
                    value={formData.shipping_address}
                    onChange={handleInputChange}
                    placeholder="Enter your full address..."
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Your phone number"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="payment_method" className="form-label">Payment Method</label>
                  <select
                    className="form-control"
                    id="payment_method"
                    name="payment_method"
                    value={formData.payment_method}
                    onChange={handleInputChange}
                  >
                    <option value="card">Credit/Debit Card</option>
                    <option value="cash">Cash on Delivery</option>
                    <option value="upi">UPI Payment</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="notes" className="form-label">Order Notes (Optional)</label>
                  <textarea
                    className="form-control"
                    id="notes"
                    name="notes"
                    rows="2"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Any special instructions..."
                  />
                </div>

                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate('/cart')}
                    disabled={loading}
                  >
                    <i className="fas fa-arrow-left me-2"></i>
                    Back to Cart
                  </button>

                  <button
                    type="submit"
                    className="btn btn-success btn-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check me-2"></i>
                        Place Order (₹{totalPrice.toFixed(2)})
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Order Total</h5>
            </div>
            <div className="card-body">
              <div className="d-flex justify-content-between mb-2">
                <span>Items ({cartCount}):</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span className="text-success">Free</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax (10%):</span>
                <span>${(totalPrice * 0.1).toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between">
                <strong>Total:</strong>
                <strong className="text-success">${(totalPrice * 1.1).toFixed(2)} USD</strong>
              </div>

              <div className="mt-4">
                <button
                  className="btn btn-success btn-lg w-100"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-shopping-bag me-2"></i>
                      Place Order
                    </>
                  )}
                </button>

                <button
                  className="btn btn-outline-secondary w-100 mt-2"
                  onClick={() => navigate('/cart')}
                >
                  <i className="fas fa-arrow-left me-2"></i>
                  Back to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;