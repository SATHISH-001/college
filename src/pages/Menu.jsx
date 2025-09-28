import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Badge, 
  Form, 
  InputGroup, 
  Spinner,
  Alert
} from 'react-bootstrap';
import { Search, StarFill, Clock } from 'react-bootstrap-icons';
import { useCart } from '../context/CartContext';
import './Menu.css';

const Menu = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [categoriesResponse, itemsResponse] = await Promise.all([
          fetch('/api/content/categories/active'),
          fetch('/api/content/food-items/active')
        ]);
        
        if (!categoriesResponse.ok) throw new Error('Failed to fetch categories');
        if (!itemsResponse.ok) throw new Error('Failed to fetch menu items');
        
        const categoriesData = await categoriesResponse.json();
        const itemsData = await itemsResponse.json();
        
        setCategories(categoriesData);
        setMenuItems(itemsData);
        
      } catch (err) {
        console.error("Error fetching menu data:", err);
        setError("Failed to load menu. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenuData();
  }, []);

  // Handle URL parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    const category = params.get('category');
    
    if (search) setSearchQuery(search);
    if (category) setActiveCategory(category);
  }, [location]);

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || 
                           item.category_name === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (activeCategory !== 'all') params.set('category', activeCategory);
    navigate(`?${params.toString()}`);
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (category !== 'all') params.set('category', category);
    navigate(`?${params.toString()}`);
  };

  const handleAddToCart = (item) => {
    addToCart({
      _id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      image_url: item.image_url,
      prep_time: item.prep_time,
      description: item.description
    });
  };

  if (loading) {
    return (
      <div className="loading-spinner text-center py-5">
        <Spinner animation="border" variant="warning" />
        <p className="mt-2">Loading menu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
        <div className="text-center mt-3">
          <Button variant="warning" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="menu-page px-0">
      {/* Hero Section */}
      <div className="menu-hero py-5 text-center text-white bg-warning">
        <Container>
          <h1 className="display-5 fw-bold">Campus Canteen Menu</h1>
          <p className="lead">Delicious food served fresh daily</p>
        </Container>
      </div>

      {/* Search and Filter */}
      <Container className="my-4">
        <Row className="g-3">
          <Col md={8}>
            <Form onSubmit={handleSearch}>
              <InputGroup>
                <Form.Control
                  type="search"
                  placeholder="Search for biryani, pizza, drinks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="py-2"
                />
                <Button variant="warning" type="submit" className="text-white">
                  <Search /> Search
                </Button>
              </InputGroup>
            </Form>
          </Col>
          <Col md={4}>
            <Form.Select 
              value={activeCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="py-2"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </Form.Select>
          </Col>
        </Row>

        {/* Category Chips */}
        <div className="d-flex flex-wrap gap-2 my-3">
          <Button
            variant={activeCategory === 'all' ? 'warning' : 'outline-secondary'}
            size="sm"
            onClick={() => handleCategoryChange('all')}
            className="rounded-pill"
          >
            All Items
          </Button>
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.name ? 'warning' : 'outline-secondary'}
              size="sm"
              onClick={() => handleCategoryChange(cat.name)}
              className="rounded-pill"
            >
              {cat.name}
            </Button>
          ))}
        </div>
      </Container>

      {/* Menu Items */}
      <Container className="mb-5">
        {filteredItems.length === 0 ? (
          <div className="text-center py-5">
            <h4>No items found</h4>
            <p>Try a different search or category</p>
          </div>
        ) : (
          <>
            <div className="mb-3">
              <p className="text-muted">
                Showing {filteredItems.length} of {menuItems.length} items
              </p>
            </div>
            <Row xs={1} md={2} lg={3} xl={4} className="g-4">
              {filteredItems.map(item => (
                <Col key={item.id}>
                  <Card className="h-100 menu-item-card shadow-sm">
                    <div className="position-relative">
                      <Card.Img 
                        variant="top" 
                        src={item.image_url || '/images/food-placeholder.jpg'}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                      {item.is_featured && (
                        <Badge pill bg="danger" className="position-absolute top-0 start-0 m-2">
                          Featured
                        </Badge>
                      )}
                      <Badge 
                        pill 
                        bg="secondary" 
                        className="position-absolute top-0 end-0 m-2"
                      >
                        <Clock className="me-1" /> {item.prep_time}min
                      </Badge>
                      <Badge 
                        pill 
                        bg="warning" 
                        className="position-absolute bottom-0 end-0 m-2"
                      >
                        <StarFill className="me-1" /> {item.rating}
                      </Badge>
                    </div>
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="d-flex justify-content-between align-items-start">
                        <span className="h6">{item.name}</span>
                        <span className="text-warning fw-bold">₹{item.price}</span>
                      </Card.Title>
                      <Card.Text className="text-muted small flex-grow-1">
                        {item.description}
                      </Card.Text>
                      <Card.Text className="small">
                        <Badge bg="light" text="dark">
                          {item.category_name}
                        </Badge>
                      </Card.Text>
                      <Button 
                        variant="warning" 
                        className="mt-auto text-white"
                        onClick={() => handleAddToCart(item)}
                      >
                        Add to Cart
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </>
        )}
      </Container>
    </Container>
  );
};

export default Menu;