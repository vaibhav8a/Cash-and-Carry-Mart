import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { productsAPI, categoriesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productsAPI.getAll({ limit: 4 }),
        categoriesAPI.getAll()
      ]);

      setFeaturedProducts(productsRes.data.data || []);
      setCategories(categoriesRes.data.data?.slice(0, 4) || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePlaceholder = (text, width, height) => {
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'%3E%3Crect width='${width}' height='${height}' fill='%23667eea'/%3E%3Ctext x='50%25' y='50%25' font-size='24' fill='white' text-anchor='middle' dy='.3em'%3E${text}%3C/text%3E%3C/svg%3E`;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="home-page">
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.5; }
        }
        @keyframes shine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .product-card-enhanced {
          position: relative;
          overflow: hidden;
          border-radius: 20px !important;
          border: none !important;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1) !important;
          transition: all 0.4s ease !important;
        }
        .product-card-enhanced:hover {
          transform: translateY(-15px) scale(1.03) !important;
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.3) !important;
        }
        .product-card-enhanced::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          animation: shine 3s infinite;
        }
        .category-card-enhanced {
          border-radius: 20px !important;
          overflow: hidden !important;
          transition: all 0.4s ease !important;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
          border: none !important;
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3) !important;
        }
        .category-card-enhanced:hover {
          transform: translateY(-10px) rotate(2deg) scale(1.05) !important;
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5) !important;
        }
        .feature-box {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .feature-box:hover {
          transform: translateY(-10px);
        }
        .feature-box:hover i {
          transform: scale(1.3) rotate(360deg);
          transition: all 0.6s ease;
        }
      `}</style>

      {/* Enhanced Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '0 0 50px 50px',
        boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)',
        position: 'relative',
        overflow: 'hidden',
        padding: '80px 0'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
          animation: 'pulse 4s ease-in-out infinite'
        }}></div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0 text-white">
              <h1 style={{
                fontSize: '3.5rem',
                fontWeight: 'bold',
                textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
                animation: 'fadeInUp 0.8s ease',
                marginBottom: '1.5rem'
              }}>
                Welcome to Cash & Carry Mart! 🛒
              </h1>
              <p style={{
                fontSize: '1.3rem',
                textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
                animation: 'fadeInUp 1s ease',
                marginBottom: '2rem'
              }}>
                Your one-stop shop for fresh groceries and daily essentials. Quality products at amazing prices! ✨
              </p>
              <div style={{ animation: 'fadeInUp 1.2s ease' }}>
                <Link to="/products" className="btn btn-light btn-lg me-3 mb-2" style={{
                  borderRadius: '30px',
                  padding: '15px 40px',
                  fontWeight: 'bold',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                  border: 'none'
                }}>
                  <i className="fas fa-shopping-bag me-2"></i>
                  Shop Now
                </Link>
                {!isAuthenticated && (
                  <Link to="/register" className="btn btn-outline-light btn-lg mb-2" style={{
                    borderRadius: '30px',
                    padding: '15px 40px',
                    fontWeight: 'bold',
                    border: '3px solid white'
                  }}>
                    <i className="fas fa-user-plus me-2"></i>
                    Sign Up Free
                  </Link>
                )}
              </div>
            </div>
            <div className="col-lg-6 text-center" style={{ animation: 'fadeInRight 1s ease' }}>
              <div style={{
                fontSize: '200px',
                filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.3))',
                animation: 'float 3s ease-in-out infinite'
              }}>
                🛍️
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-5 bg-light">
        <div className="container">
          <h2 className="text-center mb-5" style={{
            fontSize: '2.5rem',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Why Choose Us? 🌟
          </h2>
          <div className="row g-4">
            {[
              { icon: 'fa-truck', title: 'Fast Delivery', desc: 'Quick doorstep delivery', color: '#667eea' },
              { icon: 'fa-shield-alt', title: 'Quality Guaranteed', desc: 'Fresh & authentic products', color: '#11998e' },
              { icon: 'fa-tags', title: 'Best Prices', desc: 'Competitive pricing', color: '#f5576c' },
              { icon: 'fa-headset', title: '24/7 Support', desc: 'Always here to help', color: '#ffa751' }
            ].map((feature, index) => (
              <div key={index} className="col-lg-3 col-md-6">
                <div className="feature-box text-center p-4 bg-white rounded-4 shadow-sm h-100">
                  <i className={`fas ${feature.icon} fa-3x mb-3`} style={{ color: feature.color }}></i>
                  <h4 className="fw-bold">{feature.title}</h4>
                  <p className="text-muted mb-0">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 style={{
              fontSize: '2.5rem',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              🔥 Featured Products
            </h2>
            <Link to="/products" className="btn btn-primary" style={{ borderRadius: '25px' }}>
              View All <i className="fas fa-arrow-right ms-2"></i>
            </Link>
          </div>
          <div className="row g-4">
            {featuredProducts.map(product => (
              <div key={product.product_id} className="col-lg-3 col-md-6">
                <div className="card product-card-enhanced h-100">
                  <img
                    src={product.image_url || generatePlaceholder(product.product_name?.charAt(0) || 'P', 300, 200)}
                    className="card-img-top"
                    alt={product.product_name}
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                  <div className="card-body">
                    <h5 className="card-title fw-bold">{product.product_name}</h5>
                    <p className="text-muted small mb-2">{product.category_name}</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="h5 mb-0" style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 'bold'
                      }}>
                        ₹{product.price}
                      </span>
                      <Link to={`/products/${product.product_id}`} className="btn btn-sm btn-primary" style={{ borderRadius: '20px' }}>
                        <i className="fas fa-cart-plus"></i> Add
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Section */}
      {categories.length > 0 && (
        <div className="py-5 bg-light">
          <div className="container">
            <h2 className="text-center mb-5" style={{
              fontSize: '2.5rem',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              🏷️ Shop by Category
            </h2>
            <div className="row g-4">
              {categories.map(category => (
                <div key={category.category_id} className="col-lg-3 col-md-6">
                  <Link to={`/products?category=${category.category_id}`} className="text-decoration-none">
                    <div className="card category-card-enhanced h-100 text-white">
                      <div className="card-body text-center p-5">
                        <i className={`fas ${category.icon || 'fa-box'} fa-4x mb-3`}></i>
                        <h4 className="fw-bold">{category.category_name}</h4>
                        <p className="mb-0 opacity-75">{category.description}</p>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Call to Action */}
      {!isAuthenticated && (
        <div className="py-5" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
          <div className="container text-center text-white">
            <h2 className="display-4 fw-bold mb-4">Start Shopping Today! 🎉</h2>
            <p className="lead mb-4">Join thousands of happy customers</p>
            <Link to="/register" className="btn btn-light btn-lg" style={{
              borderRadius: '30px',
              padding: '15px 50px',
              fontWeight: 'bold'
            }}>
              Create Free Account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;