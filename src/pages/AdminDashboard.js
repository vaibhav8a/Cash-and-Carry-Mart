import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalRevenue: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        try {
            // Fetch orders for admin dashboard
            const ordersResponse = await axios.get('http://localhost:5001/api/orders');

            if (ordersResponse.data.success) {
                const orders = ordersResponse.data.data || [];
                setRecentOrders(orders.slice(0, 10)); // Latest 10 orders

                // Calculate stats
                const totalRevenue = orders.reduce((sum, order) =>
                    sum + parseFloat(order.total_amount || 0), 0
                );

                setStats({
                    totalProducts: 50, // Placeholder - you can fetch from products API
                    totalOrders: orders.length,
                    totalUsers: 25, // Placeholder - you can fetch from users API
                    totalRevenue: totalRevenue
                });
            }
        } catch (error) {
            console.error('Failed to fetch admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            'pending': 'warning',
            'confirmed': 'info',
            'shipped': 'primary',
            'delivered': 'success',
            'cancelled': 'danger'
        };
        return `badge bg-${statusMap[status] || 'secondary'}`;
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2">Loading admin dashboard...</p>
            </div>
        );
    }

    return (
        <div className="container-fluid py-4">
            {/* Header */}
            <div className="row mb-4">
                <div className="col-12">
                    <h1 className="display-6 mb-1">
                        <i className="fas fa-tachometer-alt me-3 text-primary"></i>
                        Admin Dashboard
                    </h1>
                    <p className="text-muted">Welcome back, {user?.email || 'Admin'}!</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="row mb-4">
                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card bg-primary text-white shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-uppercase mb-1">
                                        Total Products
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold">{stats.totalProducts}</div>
                                </div>
                                <div className="col-auto">
                                    <i className="fas fa-box fa-2x"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card bg-success text-white shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-uppercase mb-1">
                                        Total Orders
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold">{stats.totalOrders}</div>
                                </div>
                                <div className="col-auto">
                                    <i className="fas fa-shopping-cart fa-2x"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card bg-info text-white shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-uppercase mb-1">
                                        Total Users
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold">{stats.totalUsers}</div>
                                </div>
                                <div className="col-auto">
                                    <i className="fas fa-users fa-2x"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card bg-warning text-white shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-uppercase mb-1">
                                        Total Revenue
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold">${stats.totalRevenue.toFixed(2)}</div>
                                </div>
                                <div className="col-auto">
                                    <i className="fas fa-dollar-sign fa-2x"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="row">
                <div className="col-lg-8 mb-4">
                    <div className="card shadow">
                        <div className="card-header py-3 d-flex align-items-center justify-content-between">
                            <h6 className="m-0 font-weight-bold text-primary">
                                <i className="fas fa-list me-2"></i>
                                Recent Orders
                            </h6>
                            <span className="badge bg-primary">{recentOrders.length} orders</span>
                        </div>
                        <div className="card-body">
                            {recentOrders.length === 0 ? (
                                <div className="text-center py-4">
                                    <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                                    <p className="text-muted">No orders yet</p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>Order ID</th>
                                                <th>Customer</th>
                                                <th>Amount</th>
                                                <th>Status</th>
                                                <th>Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentOrders.map(order => (
                                                <tr key={order.order_id}>
                                                    <td>
                                                        <strong>#{order.order_id.toString().padStart(6, '0')}</strong>
                                                    </td>
                                                    <td>User {order.user_id}</td>
                                                    <td>
                                                        <strong className="text-success">
                                                            ${parseFloat(order.total_amount || 0).toFixed(2)}
                                                        </strong>
                                                    </td>
                                                    <td>
                                                        <span className={getStatusBadge(order.order_status)}>
                                                            {order.order_status?.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td>{formatDate(order.created_at)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="col-lg-4 mb-4">
                    <div className="card shadow">
                        <div className="card-header py-3">
                            <h6 className="m-0 font-weight-bold text-primary">
                                <i className="fas fa-tools me-2"></i>
                                Quick Actions
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="d-grid gap-2">
                                <button className="btn btn-primary">
                                    <i className="fas fa-plus me-2"></i>
                                    Add New Product
                                </button>
                                <button className="btn btn-success">
                                    <i className="fas fa-eye me-2"></i>
                                    View All Orders
                                </button>
                                <button className="btn btn-info">
                                    <i className="fas fa-users me-2"></i>
                                    Manage Users
                                </button>
                                <button className="btn btn-warning">
                                    <i className="fas fa-chart-bar me-2"></i>
                                    View Reports
                                </button>
                            </div>

                            {/* Low Stock Alert */}
                            <div className="mt-4">
                                <div className="alert alert-warning">
                                    <i className="fas fa-exclamation-triangle me-2"></i>
                                    <strong>Low Stock Alert!</strong>
                                    <p className="mb-0 mt-2">3 products are running low on stock</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;