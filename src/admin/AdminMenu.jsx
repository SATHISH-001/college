import { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Table, 
  Button, 
  Badge, 
  Form, 
  Modal,
  Spinner,
  Alert,
  InputGroup
} from 'react-bootstrap';
import { 
  Search, 
  Plus, 
  Pencil, 
  Trash, 
  StarFill, 
  Clock,
  Eye,
  Filter
} from 'react-bootstrap-icons';
import { Link } from 'react-router-dom';
import './AdminMenu.css';

const AdminMenu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMenuData();
  }, []);

  useEffect(() => {
    filterItems();
  }, [menuItems, searchQuery, selectedCategory]);

  const fetchMenuData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [itemsResponse, categoriesResponse] = await Promise.all([
        fetch('/api/admin/menu/items'),
        fetch('/api/admin/categories')
      ]);
      
      if (!itemsResponse.ok) throw new Error('Failed to fetch menu items');
      if (!categoriesResponse.ok) throw new Error('Failed to fetch categories');
      
      const itemsData = await itemsResponse.json();
      const categoriesData = await categoriesResponse.json();
      
      setMenuItems(itemsData);
      setCategories(categoriesData);
      
    } catch (err) {
      console.error("Error fetching menu data:", err);
      setError("Failed to load menu data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let filtered = menuItems;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category_name === selectedCategory);
    }

    setFilteredItems(filtered);
  };

  const handleDeleteClick = (item) => {
    setItemToDelete(item);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(`/api/admin/menu/items/${itemToDelete.id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete item');

      // Remove item from state
      setMenuItems(menuItems.filter(item => item.id !== itemToDelete.id));
      setShowDeleteModal(false);
      setItemToDelete(null);

    } catch (err) {
      console.error("Error deleting item:", err);
      setError("Failed to delete item. Please try again.");
    }
  };

  const toggleItemStatus = async (itemId, currentStatus) => {
    try {
      const response = await fetch(`/api/admin/menu/items/${itemId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_active: !currentStatus })
      });

      if (!response.ok) throw new Error('Failed to update item status');

      // Update item status in state
      setMenuItems(menuItems.map(item =>
        item.id === itemId ? { ...item, is_active: !currentStatus } : item
      ));

    } catch (err) {
      console.error("Error updating item status:", err);
      setError("Failed to update item status. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading menu items...</p>
      </div>
    );
  }

  return (
    <div className="admin-menu">
      {/* Header */}
      <div className="admin-page-header py-4 bg-primary text-white mb-4">
        <Container>
          <Row className="align-items-center">
            <Col>
              <h1 className="h3 mb-1">Menu Management</h1>
              <p className="mb-0">Manage your canteen menu items and categories</p>
            </Col>
            <Col xs="auto">
              <Button as={Link} to="/admin/menu/new" variant="light">
                <Plus className="me-2" /> Add New Item
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col md={6}>
                <InputGroup>
                  <Form.Control
                    type="search"
                    placeholder="Search items by name or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button variant="outline-primary">
                    <Search />
                  </Button>
                </InputGroup>
              </Col>
              <Col md={3}>
                <Form.Select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={3}>
                <div className="d-flex gap-2">
                  <Button variant="outline-primary" className="d-flex align-items-center">
                    <Filter className="me-2" /> Filter
                  </Button>
                  <Button 
                    variant="outline-secondary"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                  >
                    Clear
                  </Button>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Stats */}
        <Row className="mb-4 g-3">
          <Col md={3}>
            <Card className="bg-primary text-white">
              <Card.Body className="py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h4 className="mb-0">{menuItems.length}</h4>
                    <small>Total Items</small>
                  </div>
                  <div className="fs-2">
                    <CupStraw />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="bg-success text-white">
              <Card.Body className="py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h4 className="mb-0">{menuItems.filter(item => item.is_active).length}</h4>
                    <small>Active Items</small>
                  </div>
                  <div className="fs-2">
                    <Eye />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="bg-warning text-white">
              <Card.Body className="py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h4 className="mb-0">{menuItems.filter(item => item.is_featured).length}</h4>
                    <small>Featured Items</small>
                  </div>
                  <div className="fs-2">
                    <StarFill />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="bg-info text-white">
              <Card.Body className="py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h4 className="mb-0">{categories.length}</h4>
                    <small>Categories</small>
                  </div>
                  <div className="fs-2">
                    <Filter />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Menu Items Table */}
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Menu Items ({filteredItems.length})</h5>
            <small className="text-muted">
              Showing {filteredItems.length} of {menuItems.length} items
            </small>
          </Card.Header>
          <Card.Body className="p-0">
            {filteredItems.length > 0 ? (
              <Table responsive hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th>Prep Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <img 
                            src={item.image_url || '/images/food-placeholder.jpg'} 
                            alt={item.name}
                            className="rounded me-3"
                            style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                          />
                          <div>
                            <h6 className="mb-1">{item.name}</h6>
                            <small className="text-muted text-truncate d-block" style={{maxWidth: '200px'}}>
                              {item.description}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge bg="light" text="dark">
                          {item.category_name}
                        </Badge>
                      </td>
                      <td className="fw-bold text-success">₹{parseFloat(item.price).toFixed(2)}</td>
                      <td>
                        <Badge bg="warning" className="text-dark">
                          <StarFill size={12} className="me-1" />
                          {item.rating}
                        </Badge>
                      </td>
                      <td>
                        <small className="text-muted">
                          <Clock size={12} className="me-1" />
                          {item.prep_time}min
                        </small>
                      </td>
                      <td>
                        <Form.Check
                          type="switch"
                          checked={item.is_active}
                          onChange={() => toggleItemStatus(item.id, item.is_active)}
                          label={item.is_active ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button 
                            as={Link}
                            to={`/admin/menu/edit/${item.id}`}
                            variant="outline-primary" 
                            size="sm"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteClick(item)}
                            title="Delete"
                          >
                            <Trash size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <div className="text-center py-5">
                <p className="text-muted">No menu items found.</p>
                {searchQuery || selectedCategory !== 'all' ? (
                  <Button 
                    variant="primary"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                  >
                    Clear Filters
                  </Button>
                ) : (
                  <Button as={Link} to="/admin/menu/new" variant="primary">
                    <Plus className="me-2" /> Add Your First Item
                  </Button>
                )}
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete <strong>"{itemToDelete?.name}"</strong>? 
          This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Delete Item
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminMenu;