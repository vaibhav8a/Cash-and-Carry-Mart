import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [isAuthenticated, navigate]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getOrders();
      setOrders(response.data.data || []);
      setError(null);
    } catch (error) {
      console.error('Load orders error:', error);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-warning text-dark';
      case 'processing': return 'bg-info';
      case 'shipped': return 'bg-primary';
      case 'delivered': return 'bg-success';
      case 'cancelled': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'fas fa-clock';
      case 'processing': return 'fas fa-cog fa-spin';
      case 'shipped': return 'fas fa-truck';
      case 'delivered': return 'fas fa-check-circle';
      case 'cancelled': return 'fas fa-times-circle';
      default: return 'fas fa-question-circle';
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const response = await ordersAPI.getOrder(orderId);
      setSelectedOrder(response.data.data);
    } catch (error) {
      console.error('Load order details error:', error);
      alert('Failed to load order details');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        await ordersAPI.cancelOrder(orderId);
        loadOrders(); // Reload orders
        setSelectedOrder(null);
        alert('Order cancelled successfully');
      } catch (error) {
        console.error('Cancel order error:', error);
        alert('Failed to cancel order');
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-5 text-center">
        <h3>Please login to view your orders</h3>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/login')}
        >
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container py-4">
        <h2 className="fw-bold mb-4">My Orders</h2>

        {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

        {orders.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-receipt fa-3x text-muted mb-3"></i>
            <h4>No orders found</h4>
            <p className="text-muted mb-4">You haven't placed any orders yet</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/products')}
            >
              <i className="fas fa-shopping-bag me-2"></i>
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="row">
            {/* Orders List */}
            <div className="col-lg-8">
              <div className="orders-list">
                {orders.map(order => (
                  <div key={order.order_id} className="card mb-3">
                    <div className="card-body">
                      <div className="row align-items-center">
                        <div className="col-md-8">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h5 className="mb-0">Order #{order.order_id}</h5>
                            <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                              <i className={`${getStatusIcon(order.status)} me-1`}></i>
                              {order.status}
                            </span>
                          </div>

                          <p className="text-muted mb-1">
                            <i className="fas fa-calendar me-1"></i>
                            Placed on {new Date(order.created_at).toLocaleDateString()}
                          </p>

                          <p className="text-muted mb-2">
                            <i className="fas fa-box me-1"></i>
                            {order.total_items} item(s)
                          </p>

                          {order.tracking_number && (
                            <p className="text-muted mb-0">
                              <i className="fas fa-truck me-1"></i>
                              Tracking: {order.tracking_number}
                            </p>
                          )}
                        </div>

                        <div className="col-md-4 text-md-end">
                          <h4 className="text-success mb-2">
                            ₹{parseFloat(order.total_amount).toFixed(2)}
                          </h4>

                          <div className="d-grid gap-2">
                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => handleViewDetails(order.order_id)}
                            >
                              <i className="fas fa-eye me-1"></i>
                              View Details
                            </button>

                            {order.status === 'pending' && (
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleCancelOrder(order.order_id)}
                              >
                                <i className="fas fa-times me-1"></i>
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Details Sidebar */}
            <div className="col-lg-4">
              {selectedOrder ? (
                <div className="card">
                  <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Order Details</h5>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => setSelectedOrder(null)}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                  <div className="card-body">
                    {/* Order Info */}
                    <div className="mb-3">
                      <h6 className="fw-bold">Order #{selectedOrder.order_id}</h6>
                      <p className="text-muted mb-1">
                        Status: <span className={`badge ${getStatusBadgeClass(selectedOrder.status)}`}>
                          {selectedOrder.status}
                        </span>
                      </p>
                      <p className="text-muted mb-1">
                        Date: {new Date(selectedOrder.created_at).toLocaleString()}
                      </p>
                      <p className="text-muted mb-0">
                        Payment: {selectedOrder.payment_method}
                      </p>
                    </div>

                    {/* Items */}
                    <div className="mb-3">
                      <h6 className="fw-bold">Items</h6>
                      {selectedOrder.items?.map(item => (
                        <div key={item.product_id} className="d-flex justify-content-between align-items-center mb-2">
                          <div>
                            <p className="mb-0">{item.product_name}</p>
                            <small className="text-muted">Qty: {item.quantity}</small>
                          </div>
                          <span className="fw-bold">₹{parseFloat(item.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    {selectedOrder.shipping_address && (
                      <div className="mb-3">
                        <h6 className="fw-bold">Shipping Address</h6>
                        <p className="text-muted mb-0">
                          {selectedOrder.shipping_address.first_name} {selectedOrder.shipping_address.last_name}<br />
                          {selectedOrder.shipping_address.address}<br />
                          {selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} {selectedOrder.shipping_address.zip_code}<br />
                          Phone: {selectedOrder.shipping_address.phone}
                        </p>
                      </div>
                    )}

                    {/* Total */}
                    <div className="border-top pt-3">
                      <div className="d-flex justify-content-between fw-bold">
                        <span>Total:</span>
                        <span className="text-success">₹{parseFloat(selectedOrder.total_amount).toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Order Actions */}
                    <div className="mt-3 d-grid gap-2">
                      {selectedOrder.status === 'pending' && (
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleCancelOrder(selectedOrder.order_id)}
                        >
                          <i className="fas fa-times me-2"></i>
                          Cancel Order
                        </button>
                      )}

                      {selectedOrder.status === 'delivered' && (
                        <button className="btn btn-outline-primary">
                          <i className="fas fa-star me-2"></i>
                          Rate Products
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="card">
                  <div className="card-body text-center">
                    <i className="fas fa-receipt fa-3x text-muted mb-3"></i>
                    <p className="text-muted">Select an order to view details</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;