import { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Badge, Spinner, Alert, Button,
  Modal, Form, InputGroup, ButtonGroup, Dropdown
} from 'react-bootstrap';
import { 
  People, CupStraw, GraphUp, CashCoin, Clock, ArrowRight, Eye,
  StarFill, Plus, Pencil, Trash, Search
} from 'react-bootstrap-icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AdminHome.css';

// Define API base URL - use environment variable or fallback
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const AdminHome = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalItems: 0,
    totalOrders: 0,
    revenue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [showItemModal, setShowItemModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Form states
  const [currentItem, setCurrentItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');

  const { user, token } = useAuth();

  // Fetch all data
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!token) {
          throw new Error('No authentication token found');
        }

        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        // Use relative paths for API calls in production, full URL in development
        const endpoints = [
          '/api/admin/dashboard/stats',
          '/api/admin/orders/recent', 
          '/api/admin/items/popular',
          '/api/admin/items',
          '/api/admin/categories',
          '/api/admin/users'
        ];

        // For development, use full URLs; for production, use relative paths
        const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const baseUrl = isDevelopment ? API_BASE_URL : '';

        const responses = await Promise.all(
          endpoints.map(endpoint => 
            fetch(`${baseUrl}${endpoint}`, { 
              headers,
              credentials: 'include'
            }).then(response => {
              if (!response.ok) {
                throw new Error(`HTTP ${response.status} for ${endpoint}`);
              }
              return response.json();
            })
          )
        );

        const [statsData, ordersData, itemsData, menuItemsData, categoriesData, usersData] = responses;
        
        setStats(statsData || {
          totalUsers: 0,
          totalItems: 0,
          totalOrders: 0,
          revenue: 0
        });
        setRecentOrders(ordersData || []);
        setPopularItems(itemsData || []);
        setMenuItems(menuItemsData || []);
        setCategories(categoriesData || []);
        setUsers(usersData || []);
        
      } catch (err) {
        console.error("Error fetching admin data:", err);
        
        // Use mock data for demonstration if API is not available
        if (err.message.includes('Failed to fetch') || err.message.includes('HTTP 500')) {
          setError('Server is not responding. Using demo data.');
          loadDemoData();
        } else {
          setError(`Failed to load dashboard data: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [token]);

  // Load demo data when API is not available
  const loadDemoData = () => {
    const demoStats = {
      totalUsers: 42,
      totalItems: 15,
      totalOrders: 28,
      revenue: 12560.00
    };

    const demoOrders = [
      {
        id: 1,
        order_number: 'ORD001',
        customer_name: 'John Sharma',
        total_amount: 145.00,
        status: 'completed',
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        order_number: 'ORD002',
        customer_name: 'Priya Patel',
        total_amount: 89.50,
        status: 'preparing',
        created_at: new Date(Date.now() - 30 * 60000).toISOString()
      },
      {
        id: 3,
        order_number: 'ORD003',
        customer_name: 'Rahul Kumar',
        total_amount: 210.75,
        status: 'pending',
        created_at: new Date(Date.now() - 60 * 60000).toISOString()
      }
    ];

    const demoPopularItems = [
      {
        id: 1,
        name: 'Masala Chai',
        image_url: '/images/masala-chai.jpg',
        order_count: 23,
        rating: 4.5
      },
      {
        id: 2,
        name: 'Butter Chicken',
        image_url: '/images/butter-chicken.jpg',
        order_count: 18,
        rating: 4.8
      },
      {
        id: 3,
        name: 'Biryani',
        image_url: '/images/biryani.jpg',
        order_count: 15,
        rating: 4.7
      }
    ];

    const demoMenuItems = [
      {
        id: 1,
        name: 'Masala Chai',
        description: 'Traditional Indian spiced tea',
        price: 25.00,
        category: 'Beverages',
        prep_time: 5,
        is_available: true,
        image_url: '/images/masala-chai.jpg'
      },
      {
        id: 2,
        name: 'Butter Chicken',
        description: 'Creamy tomato-based chicken curry',
        price: 180.00,
        category: 'Main Course',
        prep_time: 15,
        is_available: true,
        image_url: '/images/butter-chicken.jpg'
      },
      {
        id: 3,
        name: 'Vegetable Biryani',
        description: 'Fragrant rice dish with mixed vegetables',
        price: 120.00,
        category: 'Main Course',
        prep_time: 20,
        is_available: true,
        image_url: '/images/biryani.jpg'
      }
    ];

    const demoCategories = [
      { id: 1, name: 'Beverages', item_count: 5 },
      { id: 2, name: 'Main Course', item_count: 8 },
      { id: 3, name: 'Snacks', item_count: 7 }
    ];

    const demoUsers = [
      { id: 1, name: 'John Sharma', email: 'john@example.com', role: 'user', is_active: true, created_at: '2024-01-15' },
      { id: 2, name: 'Priya Patel', email: 'priya@example.com', role: 'user', is_active: true, created_at: '2024-01-20' },
      { id: 3, name: 'Admin User', email: 'admin@example.com', role: 'admin', is_active: true, created_at: '2024-01-01' }
    ];

    setStats(demoStats);
    setRecentOrders(demoOrders);
    setPopularItems(demoPopularItems);
    setMenuItems(demoMenuItems);
    setCategories(demoCategories);
    setUsers(demoUsers);
  };

  // CRUD Operations for Menu Items
  const handleCreateItem = async (itemData) => {
    try {
      const isDevelopment = window.location.hostname === 'localhost';
      const baseUrl = isDevelopment ? API_BASE_URL : '';
      
      const response = await fetch(`${baseUrl}/api/admin/items`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemData)
      });

      if (!response.ok) throw new Error('Failed to create item');
      
      const newItem = await response.json();
      setMenuItems(prev => [...prev, newItem]);
      setStats(prev => ({ ...prev, totalItems: prev.totalItems + 1 }));
      setShowItemModal(false);
      resetForms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateItem = async (itemId, itemData) => {
    try {
      const isDevelopment = window.location.hostname === 'localhost';
      const baseUrl = isDevelopment ? API_BASE_URL : '';
      
      const response = await fetch(`${baseUrl}/api/admin/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemData)
      });

      if (!response.ok) throw new Error('Failed to update item');
      
      const updatedItem = await response.json();
      setMenuItems(prev => prev.map(item => item.id === itemId ? updatedItem : item));
      setShowItemModal(false);
      resetForms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      const isDevelopment = window.location.hostname === 'localhost';
      const baseUrl = isDevelopment ? API_BASE_URL : '';
      
      const response = await fetch(`${baseUrl}/api/admin/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to delete item');
      
      setMenuItems(prev => prev.filter(item => item.id !== itemId));
      setStats(prev => ({ ...prev, totalItems: Math.max(0, prev.totalItems - 1) }));
      setShowDeleteModal(false);
      setDeleteItem(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Modal handlers
  const handleEditItem = (item) => {
    setCurrentItem(item);
    setShowItemModal(true);
  };

  const handleAddItem = () => {
    setCurrentItem(null);
    setShowItemModal(true);
  };

  const handleDeleteClick = (item) => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const resetForms = () => {
    setCurrentItem(null);
  };

  // Utility functions
  const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'preparing': return 'info';
      case 'confirmed': return 'primary';
      case 'ready': return 'success';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Filter items based on search
  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="loading-spinner text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="admin-home">
      {/* Welcome Section */}
      <div className="admin-welcome py-4 bg-primary text-white mb-4">
        <Container>
          <Row>
            <Col>
              <h1 className="h3 mb-1">Welcome back, {user?.name || 'Admin'}!</h1>
              <p className="mb-0">Manage your canteen operations efficiently.</p>
              {error && (
                <Alert variant="warning" className="mt-2 mb-0 small">
                  <strong>Note:</strong> {error}
                </Alert>
              )}
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        {/* Navigation Tabs */}
        <Card className="mb-4">
          <Card.Header className="bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <ButtonGroup>
                <Button 
                  variant={activeTab === 'dashboard' ? 'primary' : 'outline-primary'}
                  onClick={() => setActiveTab('dashboard')}
                >
                  Dashboard
                </Button>
                <Button 
                  variant={activeTab === 'items' ? 'primary' : 'outline-primary'}
                  onClick={() => setActiveTab('items')}
                >
                  Menu Items ({menuItems.length})
                </Button>
                <Button 
                  variant={activeTab === 'categories' ? 'primary' : 'outline-primary'}
                  onClick={() => setActiveTab('categories')}
                >
                  Categories ({categories.length})
                </Button>
                <Button 
                  variant={activeTab === 'users' ? 'primary' : 'outline-primary'}
                  onClick={() => setActiveTab('users')}
                >
                  Users ({users.length})
                </Button>
              </ButtonGroup>
              
              {activeTab === 'items' && (
                <Button variant="success" onClick={handleAddItem}>
                  <Plus className="me-1" /> Add Item
                </Button>
              )}
            </div>
          </Card.Header>
        </Card>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <Row className="g-4 mb-5">
              <Col md={3} sm={6}>
                <Card className="stat-card h-100">
                  <Card.Body className="text-center">
                    <div className="stat-icon bg-primary text-white rounded-circle mx-auto mb-3">
                      <People size={24} />
                    </div>
                    <h3 className="stat-number">{stats.totalUsers}</h3>
                    <p className="stat-label text-muted mb-0">Total Users</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} sm={6}>
                <Card className="stat-card h-100">
                  <Card.Body className="text-center">
                    <div className="stat-icon bg-success text-white rounded-circle mx-auto mb-3">
                      <CupStraw size={24} />
                    </div>
                    <h3 className="stat-number">{stats.totalItems}</h3>
                    <p className="stat-label text-muted mb-0">Menu Items</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} sm={6}>
                <Card className="stat-card h-100">
                  <Card.Body className="text-center">
                    <div className="stat-icon bg-info text-white rounded-circle mx-auto mb-3">
                      <GraphUp size={24} />
                    </div>
                    <h3 className="stat-number">{stats.totalOrders}</h3>
                    <p className="stat-label text-muted mb-0">Total Orders</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} sm={6}>
                <Card className="stat-card h-100">
                  <Card.Body className="text-center">
                    <div className="stat-icon bg-warning text-white rounded-circle mx-auto mb-3">
                      <CashCoin size={24} />
                    </div>
                    <h3 className="stat-number">{formatCurrency(stats.revenue)}</h3>
                    <p className="stat-label text-muted mb-0">Total Revenue</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Recent Orders and Popular Items */}
            <Row className="g-4">
              <Col lg={8}>
                <Card className="h-100">
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Recent Orders</h5>
                    <Button as={Link} to="/admin/orders" variant="outline-primary" size="sm">
                      View All <ArrowRight />
                    </Button>
                  </Card.Header>
                  <Card.Body className="p-0">
                    {recentOrders.length > 0 ? (
                      <Table responsive hover className="mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Time</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentOrders.map(order => (
                            <tr key={order.id}>
                              <td className="fw-bold">#{order.order_number}</td>
                              <td>{order.customer_name}</td>
                              <td>{formatCurrency(order.total_amount)}</td>
                              <td>
                                <Badge bg={getStatusVariant(order.status)}>
                                  {order.status}
                                </Badge>
                              </td>
                              <td>
                                <small className="text-muted">
                                  <Clock size={12} className="me-1" />
                                  {formatTime(order.created_at)}
                                </small>
                              </td>
                              <td>
                                <Button 
                                  as={Link} 
                                  to={`/admin/orders/${order.id}`}
                                  variant="outline-primary" 
                                  size="sm"
                                >
                                  <Eye size={14} />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    ) : (
                      <div className="text-center py-5">
                        <p className="text-muted">No recent orders found.</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>

              <Col lg={4}>
                <Card className="h-100">
                  <Card.Header>
                    <h5 className="mb-0">Popular Items</h5>
                  </Card.Header>
                  <Card.Body>
                    {popularItems.length > 0 ? (
                      <div className="popular-items-list">
                        {popularItems.map((item, index) => (
                          <div key={item.id} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                            <div className="popular-item-rank me-3">
                              <Badge bg={index < 3 ? "primary" : "secondary"} className="fs-6">
                                #{index + 1}
                              </Badge>
                            </div>
                            <div className="popular-item-image me-3">
                              <img 
                                src={item.image_url || '/images/food-placeholder.jpg'} 
                                alt={item.name}
                                className="rounded"
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.target.src = '/images/food-placeholder.jpg';
                                }}
                              />
                            </div>
                            <div className="popular-item-info flex-grow-1">
                              <h6 className="mb-1">{item.name}</h6>
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted">{item.order_count} orders</small>
                                <Badge bg="warning" className="text-dark">
                                  <StarFill size={12} className="me-1" />
                                  {item.rating}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-muted">No popular items data available.</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}

        {/* Menu Items Tab */}
        {activeTab === 'items' && (
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Manage Menu Items</h5>
              <InputGroup style={{ width: '300px' }}>
                <InputGroup.Text>
                  <Search />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Card.Header>
            <Card.Body className="p-0">
              {filteredItems.length > 0 ? (
                <Table responsive hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Prep Time</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map(item => (
                      <tr key={item.id}>
                        <td>
                          <img 
                            src={item.image_url || '/images/food-placeholder.jpg'} 
                            alt={item.name}
                            style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                            onError={(e) => {
                              e.target.src = '/images/food-placeholder.jpg';
                            }}
                          />
                        </td>
                        <td>
                          <div>
                            <strong>{item.name}</strong>
                            <br />
                            <small className="text-muted">
                              {item.description ? item.description.substring(0, 50) + '...' : 'No description'}
                            </small>
                          </div>
                        </td>
                        <td>{item.category || 'Uncategorized'}</td>
                        <td className="fw-bold text-success">{formatCurrency(item.price)}</td>
                        <td>
                          <Badge bg={item.is_available ? "success" : "danger"}>
                            {item.is_available ? "Available" : "Unavailable"}
                          </Badge>
                        </td>
                        <td>{item.prep_time} min</td>
                        <td>
                          <ButtonGroup size="sm">
                            <Button 
                              variant="outline-primary"
                              onClick={() => handleEditItem(item)}
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button 
                              variant="outline-danger"
                              onClick={() => handleDeleteClick(item)}
                            >
                              <Trash size={14} />
                            </Button>
                          </ButtonGroup>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">No menu items found.</p>
                  <Button variant="primary" onClick={handleAddItem}>
                    <Plus className="me-1" /> Add First Item
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Manage Categories</h5>
              <Button variant="success">
                <Plus className="me-1" /> Add Category
              </Button>
            </Card.Header>
            <Card.Body>
              <Row>
                {categories.map(category => (
                  <Col md={4} key={category.id} className="mb-3">
                    <Card>
                      <Card.Body className="text-center">
                        <h6>{category.name}</h6>
                        <p className="text-muted mb-2">{category.item_count} items</p>
                        <ButtonGroup size="sm">
                          <Button variant="outline-primary" size="sm">
                            <Pencil size={12} />
                          </Button>
                          <Button variant="outline-danger" size="sm">
                            <Trash size={12} />
                          </Button>
                        </ButtonGroup>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <Card>
            <Card.Header>
              <h5 className="mb-0">Manage Users</h5>
            </Card.Header>
            <Card.Body className="p-0">
              {users.length > 0 ? (
                <Table responsive hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>
                          <strong>{user.name}</strong>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <Badge bg={user.role === 'admin' ? 'primary' : 'secondary'}>
                            {user.role}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={user.is_active ? 'success' : 'danger'}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>{new Date(user.created_at).toLocaleDateString()}</td>
                        <td>
                          <ButtonGroup size="sm">
                            <Button variant="outline-primary" size="sm">
                              <Pencil size={12} />
                            </Button>
                            <Button variant="outline-danger" size="sm">
                              <Trash size={12} />
                            </Button>
                          </ButtonGroup>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">No users found.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        )}
      </Container>

      {/* Add/Edit Item Modal */}
      <Modal show={showItemModal} onHide={() => setShowItemModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{currentItem ? 'Edit Menu Item' : 'Add New Menu Item'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ItemForm 
            item={currentItem} 
            categories={categories}
            onSubmit={currentItem ? 
              (data) => handleUpdateItem(currentItem.id, data) : 
              handleCreateItem
            }
            onCancel={() => setShowItemModal(false)}
          />
        </Modal.Body>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete "{deleteItem?.name}"? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => handleDeleteItem(deleteItem?.id)}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

// Item Form Component
const ItemForm = ({ item, categories, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: item?.name || '',
    description: item?.description || '',
    price: item?.price || '',
    category: item?.category || '',
    prep_time: item?.prep_time || '',
    is_available: item?.is_available !== undefined ? item.is_available : true,
    image_url: item?.image_url || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Item Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Price (₹)</Form.Label>
            <Form.Control
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              required
            />
          </Form.Group>
        </Col>
      </Row>
      
      <Form.Group className="mb-3">
        <Form.Label>Description</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </Form.Group>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Category</Form.Label>
            <Form.Select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Preparation Time (minutes)</Form.Label>
            <Form.Control
              type="number"
              name="prep_time"
              value={formData.prep_time}
              onChange={handleChange}
              required
            />
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-3">
        <Form.Label>Image URL</Form.Label>
        <Form.Control
          type="url"
          name="image_url"
          value={formData.image_url}
          onChange={handleChange}
          placeholder="https://example.com/image.jpg"
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Check
          type="checkbox"
          name="is_available"
          label="Available for ordering"
          checked={formData.is_available}
          onChange={handleChange}
        />
      </Form.Group>

      <div className="d-flex gap-2 justify-content-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          {item ? 'Update Item' : 'Create Item'}
        </Button>
      </div>
    </Form>
  );
};

export default AdminHome;