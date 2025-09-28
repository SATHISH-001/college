import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Carousel, 
  Button, 
  Badge,
  Spinner,
  Alert
} from "react-bootstrap";
import { 
  StarFill, 
  Clock, 
  Fire, 
  CupHot, 
  Basket, 
  ArrowRight 
} from "react-bootstrap-icons";
import "./Home.css";
import { useCart } from "../context/CartContext";

const iconMap = {
  Fire: Fire,
  CupHot: CupHot,
  Basket: Basket,
  Clock: Clock,
  StarFill: StarFill,
  EggFried: Fire, // Default icon
  CupStraw: CupHot // Default icon
};

const Home = () => {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [popularCategories, setPopularCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [bannersResponse, categoriesResponse, featuredResponse] = await Promise.all([
          fetch('/api/content/banners/active'),
          fetch('/api/content/categories/active'),
          fetch('/api/content/food-items/active?featured=true')
        ]);
        
        if (!bannersResponse.ok) throw new Error('Failed to fetch banners');
        if (!categoriesResponse.ok) throw new Error('Failed to fetch categories');
        if (!featuredResponse.ok) throw new Error('Failed to fetch featured items');
        
        const bannersData = await bannersResponse.json();
        const categoriesData = await categoriesResponse.json();
        const featuredData = await featuredResponse.json();
        
        setBanners(bannersData);
        setPopularCategories(categoriesData);
        setFeaturedItems(featuredData);
        
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load content. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleAddToCart = (item) => {
    addToCart({
      _id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      image_url: item.image_url,
      prep_time: item.prep_time
    });
  };

  if (loading) {
    return (
      <div className="loading-spinner text-center py-5">
        <Spinner animation="border" variant="warning" />
        <p className="mt-2">Loading delicious content...</p>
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
    <div className="home-page">
      {/* Hero Banner */}
      <section className="hero-banner">
        {banners.length > 0 ? (
          <Carousel fade>
            {banners.map((banner) => (
              <Carousel.Item key={banner.id}>
                <div 
                  className="carousel-image"
                  style={{ 
                    backgroundImage: `url(${banner.image_url})`,
                    height: '400px',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                />
                <Carousel.Caption>
                  <h1>{banner.title}</h1>
                  <p>{banner.subtitle}</p>
                  <Button 
                    variant="warning" 
                    as={Link} 
                    to={banner.button_link || "/menu"}
                    className="text-white"
                  >
                    {banner.button_text || "Order Now"} <ArrowRight />
                  </Button>
                </Carousel.Caption>
              </Carousel.Item>
            ))}
          </Carousel>
        ) : (
          <div className="hero-placeholder py-5 text-center bg-light">
            <h1>Welcome to Campus Canteen</h1>
            <p className="lead">Delicious food served fresh daily</p>
            <Button variant="warning" as={Link} to="/menu" className="text-white">
              Order Now <ArrowRight />
            </Button>
          </div>
        )}
      </section>

      {/* Featured Items */}
      <section className="featured-items py-5">
        <Container>
          <h2 className="section-title mb-4 text-center">
            <Fire className="me-2" /> Today's Specials
          </h2>
          {featuredItems.length > 0 ? (
            <Row>
              {featuredItems.map((item) => {
                const IconComponent = iconMap[item.icon_name] || Fire;
                return (
                  <Col key={item.id} md={4} className="mb-4">
                    <Card className="h-100 food-card shadow-sm">
                      <div className="food-img-container">
                        <Card.Img 
                          variant="top" 
                          src={item.image_url || '/images/food-placeholder.jpg'} 
                          style={{ height: '200px', objectFit: 'cover' }}
                        />
                        <Badge bg="danger" className="rating-badge">
                          <StarFill className="me-1" /> {item.rating}
                        </Badge>
                        <Badge bg="secondary" className="time-badge">
                          <Clock className="me-1" /> {item.prep_time} min
                        </Badge>
                      </div>
                      <Card.Body className="d-flex flex-column">
                        <Card.Title>{item.name}</Card.Title>
                        <Card.Text className="flex-grow-1">{item.description}</Card.Text>
                        <div className="d-flex justify-content-between align-items-center mt-auto">
                          <span className="price fw-bold text-warning">
                            ₹{parseFloat(item.price).toFixed(2)}
                          </span>
                          <Button 
                            variant="warning" 
                            size="sm"
                            onClick={() => handleAddToCart(item)}
                            className="text-white"
                          >
                            Add to Cart
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          ) : (
            <div className="text-center py-4">
              <p className="lead">No featured items available at the moment.</p>
              <Button as={Link} to="/menu" variant="outline-warning">
                Browse Full Menu
              </Button>
            </div>
          )}
        </Container>
      </section>

      {/* Categories */}
      <section className="categories py-5 bg-light">
        <Container>
          <h2 className="section-title mb-4 text-center">Popular Categories</h2>
          {popularCategories.length > 0 ? (
            <Row>
              {popularCategories.map((category) => {
                const IconComponent = iconMap[category.icon_name] || Basket;
                return (
                  <Col key={category.id} sm={6} md={3} className="mb-4">
                    <Card 
                      as={Link} 
                      to={`/menu?category=${category.name}`} 
                      className="category-card h-100 text-decoration-none text-dark shadow-sm"
                    >
                      <Card.Body className="text-center d-flex flex-column">
                        <div className="category-icon mb-3">
                          <IconComponent size={32} className="text-warning" />
                        </div>
                        <Card.Title className="h5">{category.name}</Card.Title>
                        <Card.Text className="text-muted">{category.item_count} items</Card.Text>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          ) : (
            <div className="text-center py-4">
              <p className="lead">No categories available at the moment.</p>
            </div>
          )}
        </Container>
      </section>

      {/* Call to Action */}
      <section className="cta-section py-5 text-center bg-warning text-white">
        <Container>
          <h2>Hungry? We're open now!</h2>
          <p className="lead mb-4">Place your order and enjoy delicious campus food</p>
          <Button variant="light" size="lg" as={Link} to="/menu">
            View Full Menu
          </Button>
        </Container>
      </section>
    </div>
  );
};

export default Home;