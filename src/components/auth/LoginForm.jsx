import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Container from 'react-bootstrap/Container';
import { useAuth } from '../../context/AuthContext';
import './LoginForm.css';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.registrationSuccess) {
      setRegistrationSuccess(true);
      setEmail(location.state.registeredEmail || '');
      // Clear the state to avoid showing the message again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      if (user.is_admin) {
        navigate('/admin/dashboard');
      } else {
        navigate('/menu');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();

      if (!trimmedEmail || !trimmedPassword) {
        throw new Error('Email and password are required');
      }

      // Call login function from AuthContext
      await login(trimmedEmail, trimmedPassword);
      
      // The redirection will be handled by the useEffect above that watches the user state
      // No need to navigate here as the useEffect will trigger when user state updates
      
    } catch (err) {
      console.error('Login error details:', err);
      
      // Handle different error formats
      let errorMessage = 'Login failed. Please try again.';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Checking authentication...</p>
        </div>
      </Container>
    );
  }

  // Don't show login form if user is already logged in
  if (user) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="text-center">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Redirecting...</span>
          </div>
          <p className="mt-2">Redirecting to {user.is_admin ? 'admin dashboard' : 'menu'}...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="login-container w-100" style={{ maxWidth: '500px' }}>
        <Form onSubmit={handleSubmit} className="border p-4 rounded-3 shadow-sm bg-white">
          <div className="text-center mb-4">
            <h2 className="text-primary">
              <i className="bi bi-egg-fried me-2"></i>
              Welcome to Campus Munchies
            </h2>
            <p className="text-muted">Fill your plate with delicious meals</p>
          </div>
          
          {registrationSuccess && (
            <Alert variant="success" className="text-center">
              <i className="bi bi-check-circle-fill me-2"></i>
              Registration successful! Please log in to continue.
            </Alert>
          )}

          {error && (
            <Alert variant="danger" className="text-center">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </Alert>
          )}

          <Form.Group className="mb-3" controlId="formEmail">
            <Form.Label>Email address</Form.Label>
            <Form.Control
              type="email"
              placeholder="e.g. hungry@student.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="py-2"
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formPassword">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Your secret recipe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="py-2"
            />
          </Form.Group>

          <div className="d-grid mb-3">
            <Button 
              variant="warning" 
              type="submit" 
              size="lg"
              disabled={isLoading}
              className="fw-bold text-white"
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Serving your account...
                </>
              ) : (
                <>
                  <i className="bi bi-door-open me-2"></i> Login & Feast
                </>
              )}
            </Button>
          </div>

          <div className="text-center mt-3">
            <p className="mb-1">
              Don't have an account?{' '}
              <Link to="/register" className="text-decoration-none fw-bold text-primary">
                Get your meal pass
              </Link>
            </p>
            <p className="mb-1">
              <Link to="/admin/register" className="text-decoration-none fw-bold text-danger">
                Admin Registration
              </Link>
            </p>
            <p className="mb-0">
              <Link to="/forgot-password" className="text-decoration-none text-muted">
                Forgot your password?
              </Link>
            </p>
          </div>
        </Form>
      </div>
    </Container>
  );
};

export default LoginForm;