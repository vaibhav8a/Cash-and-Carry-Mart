import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

// Admin Dashboard Components
const AdminOverview = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboard();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Load dashboard error:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const stats = dashboardData || {};

  return (
    <div>
      <h3 className="fw-bold mb-4">Dashboard Overview</h3>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card stats-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="fw-bold">{stats.total_orders || 0}</h4>
                  <p className="text-muted mb-0">Total Orders</p>
                </div>
                <i className="fas fa-shopping-bag fa-2x text-primary"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card stats-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="fw-bold">₹{(stats.total_revenue || 0).toFixed(2)}</h4>
                  <p className="text-muted mb-0">Total Revenue</p>
                </div>
                <i className="fas fa-rupee-sign fa-2x text-success"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card stats-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="fw-bold">{stats.total_customers || 0}</h4>
                  <p className="text-muted mb-0">Total Customers</p>
                </div>
                <i className="fas fa-users fa-2x text-info"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card stats-card">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="fw-bold">{stats.low_stock_count || 0}</h4>
                  <p className="text-muted mb-0">Low Stock Items</p>
                </div>
                <i className="fas fa-exclamation-triangle fa-2x text-warning"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Orders</h5>
            </div>
            <div className="card-body">
              {stats.recent_orders?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recent_orders.map(order => (
                        <tr key={order.order_id}>
                          <td>#{order.order_id}</td>
                          <td>{order.customer_name}</td>
                          <td>{new Date(order.created_at).toLocaleDateString()}</td>
                          <td>₹{parseFloat(order.total_amount).toFixed(2)}</td>
                          <td>
                            <span className={`badge status-${order.status}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted text-center py-3">No recent orders</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated || user?.user_type !== 'admin') {
      navigate('/');
      return;
    }
  }, [isAuthenticated, user, navigate]);

  if (!isAuthenticated || user?.user_type !== 'admin') {
    return (
      <div className="container py-5 text-center">
        <h3>Access Denied</h3>
        <p>You need admin privileges to access this page</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go Home
        </button>
      </div>
    );
  }

  const isActive = (path) => {
    return location.pathname === path || (path === '/admin' && location.pathname === '/admin/');
  };

  return (
    <div className="admin-dashboard">
      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div className="col-md-3 col-lg-2 admin-sidebar">
            <div className="p-3">
              <h5 className="text-white mb-4">
                <i className="fas fa-cog me-2"></i>
                Admin Panel
              </h5>

              <nav className="nav flex-column">
                <Link
                  className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
                  to="/admin"
                >
                  <i className="fas fa-chart-line me-2"></i>
                  Dashboard
                </Link>

                <Link
                  className={`nav-link ${isActive('/admin/orders') ? 'active' : ''}`}
                  to="/admin/orders"
                >
                  <i className="fas fa-shopping-bag me-2"></i>
                  Orders
                </Link>

                <Link
                  className={`nav-link ${isActive('/admin/inventory') ? 'active' : ''}`}
                  to="/admin/inventory"
                >
                  <i className="fas fa-boxes me-2"></i>
                  Inventory
                </Link>

                <Link
                  className={`nav-link ${isActive('/admin/users') ? 'active' : ''}`}
                  to="/admin/users"
                >
                  <i className="fas fa-users me-2"></i>
                  Users
                </Link>

                <Link
                  className={`nav-link ${isActive('/admin/reports') ? 'active' : ''}`}
                  to="/admin/reports"
                >
                  <i className="fas fa-chart-bar me-2"></i>
                  Reports
                </Link>

                <hr className="my-3" />

                <Link className="nav-link" to="/">
                  <i className="fas fa-home me-2"></i>
                  Back to Store
                </Link>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-md-9 col-lg-10">
            <div className="p-4">
              <Routes>
                <Route path="/" element={<AdminOverview />} />
                <Route path="/orders" element={
                  <div>
                    <h3>Order Management</h3>
                    <p>Order management features coming soon...</p>
                  </div>
                } />
                <Route path="/inventory" element={
                  <div>
                    <h3>Inventory Management</h3>
                    <p>Inventory management features coming soon...</p>
                  </div>
                } />
                <Route path="/users" element={
                  <div>
                    <h3>User Management</h3>
                    <p>User management features coming soon...</p>
                  </div>
                } />
                <Route path="/reports" element={
                  <div>
                    <h3>Reports & Analytics</h3>
                    <p>Reports and analytics features coming soon...</p>
                  </div>
                } />
              </Routes>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;