import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const MyOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [allOrders, setAllOrders] = useState([]);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            console.log('🔍 Current user:', user);

            // Use axios directly since ordersAPI might not be defined
            const response = await axios.get('http://localhost:5001/api/orders');
            console.log('📡 API response:', response.data);

            if (response.data && response.data.success) {
                const dbOrders = response.data.data || [];
                setAllOrders(dbOrders); // Store all orders for debugging

                console.log('📦 All orders from DB:', dbOrders);
                console.log('👤 Looking for user_id:', user?.user_id);

                // Filter orders for current user
                const myOrders = dbOrders.filter(order => {
                    console.log(`🔍 Order ${order.order_id}: user_id=${order.user_id}, comparing with ${user?.user_id}`);
                    return Number(order.user_id) === Number(user?.user_id);
                });

                console.log('✅ My orders:', myOrders);
                setOrders(myOrders);
            } else {
                setError('API returned unsuccessful response');
            }
        } catch (err) {
            console.error('💥 Error fetching orders:', err);
            setError('Failed to load orders: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2">Loading your orders...</p>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <h1 className="mb-4">
                <i className="fas fa-shopping-bag me-3 text-primary"></i>
                My Orders
            </h1>

            {/* DEBUG SECTION - REMOVED FOR CLEAN UI */}            {error && (
                <div className="alert alert-danger">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                </div>
            )}

            {orders.length === 0 ? (
                <div className="text-center py-5">
                    <i className="fas fa-shopping-bag fa-4x text-muted mb-4"></i>
                    <h3>No orders found</h3>
                    <p className="text-muted mb-4">
                        {allOrders.length > 0
                            ? `Found ${allOrders.length} orders in database, but none match your user ID (${user?.user_id})`
                            : 'No orders in database yet. Place your first order!'
                        }
                    </p>
                    <a href="/products" className="btn btn-primary btn-lg">
                        <i className="fas fa-store me-2"></i>
                        Start Shopping
                    </a>
                </div>
            ) : (
                <div className="row">
                    {orders.map(order => (
                        <div key={order.order_id} className="col-12 mb-4">
                            <div className="card shadow-sm">
                                <div className="card-header bg-primary text-white">
                                    <div className="row align-items-center">
                                        <div className="col-md-3">
                                            <h6 className="mb-0">
                                                <i className="fas fa-receipt me-2"></i>
                                                Order #{order.order_id.toString().padStart(6, '0')}
                                            </h6>
                                        </div>
                                        <div className="col-md-3">
                                            <span className="badge bg-warning">
                                                {(order.order_status || 'pending').toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="col-md-3">
                                            <small>
                                                <i className="fas fa-calendar me-1"></i>
                                                {formatDate(order.created_at)}
                                            </small>
                                        </div>
                                        <div className="col-md-3 text-end">
                                            <strong className="fs-5">
                                                ${parseFloat(order.total_amount || 0).toFixed(2)}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-6">
                                            <h6 className="text-muted mb-2">
                                                <i className="fas fa-map-marker-alt me-2"></i>
                                                Shipping Address
                                            </h6>
                                            <p>{order.shipping_address || 'Not provided'}</p>
                                        </div>
                                        <div className="col-md-3">
                                            <h6 className="text-muted mb-2">
                                                <i className="fas fa-credit-card me-2"></i>
                                                Payment Method
                                            </h6>
                                            <p>{order.payment_method || 'Not specified'}</p>
                                        </div>
                                        <div className="col-md-3">
                                            <h6 className="text-muted mb-2">
                                                <i className="fas fa-phone me-2"></i>
                                                Phone
                                            </h6>
                                            <p>{order.phone || 'Not provided'}</p>
                                        </div>
                                    </div>

                                    {order.notes && (
                                        <div className="mt-3">
                                            <h6 className="text-muted mb-2">
                                                <i className="fas fa-sticky-note me-2"></i>
                                                Notes
                                            </h6>
                                            <p className="bg-light p-3 rounded">{order.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;