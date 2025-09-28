// AdminRegisterForm.jsx - Better approach using the custom hook
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Container from 'react-bootstrap/Container';
import { useAuth } from '../context/AuthContext'; // Use the custom hook
import './AdminRegisterForm.css';

const AdminRegisterForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    adminCode: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth(); // Use the custom hook
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match! Please check again.');
      setIsLoading(false);
      return;
    }

    // Admin code validation (you can change this code)
    if (formData.adminCode !== 'ADMIN2024') {
      setError('Invalid admin registration code.');
      setIsLoading(false);
      return;
    }

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        isAdmin: true
      });
      
      setSuccess(`Admin account created successfully for ${formData.name}!`);
      
      // Clear form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        adminCode: ''
      });

      // Redirect to admin dashboard after 3 seconds
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 3000);

    } catch (err) {
      if (err.response?.data?.message?.includes('email')) {
        setError('This email is already registered.');
      } else {
        setError('Registration failed. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="admin-register-container w-100" style={{ maxWidth: '500px' }}>
        <Form onSubmit={handleSubmit} className="border p-4 rounded-3 shadow-sm bg-white">
          <div className="text-center mb-4">
            <h2 className="text-danger">
              <i className="bi bi-shield-lock me-2"></i>
              Admin Registration
            </h2>
            <p className="text-muted">Create administrator account for Campus Munchies</p>
          </div>
          
          {error && (
            <Alert variant="danger" className="text-center">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </Alert>
          )}

          {success ? (
            <Alert variant="success" className="text-center">
              <i className="bi bi-check-circle-fill me-2"></i>
              {success}
              <div className="mt-2">
                <div className="spinner-border spinner-border-sm text-success" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <span className="ms-2">Redirecting to admin dashboard...</span>
              </div>
            </Alert>
          ) : (
            <>
              <Form.Group className="mb-3" controlId="formName">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="Admin full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="py-2"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formEmail">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  placeholder="e.g. admin@campusmunchies.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="py-2"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formAdminCode">
                <Form.Label>Admin Registration Code</Form.Label>
                <Form.Control
                  type="password"
                  name="adminCode"
                  placeholder="Enter admin registration code"
                  value={formData.adminCode}
                  onChange={handleChange}
                  required
                  className="py-2"
                />
                <Form.Text className="text-muted">
                  Required for administrator account creation
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-3" controlId="formPassword">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  placeholder="Strong admin password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="8"
                  className="py-2"
                />
                <Form.Text className="text-muted">
                  At least 8 characters with numbers and special characters
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-3" controlId="formConfirmPassword">
                <Form.Label>Confirm Password</Form.Label>
                <Form.Control
                  type="password"
                  name="confirmPassword"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="py-2"
                />
              </Form.Group>

              <div className="d-grid mb-3">
                <Button 
                  variant="danger" 
                  type="submit" 
                  size="lg"
                  disabled={isLoading}
                  className="fw-bold text-white"
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating admin account...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-shield-check me-2"></i> Create Admin Account
                    </>
                  )}
                </Button>
              </div>
            </>
          )}

          <div className="text-center mt-3">
            <p className="mb-1">
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none fw-bold text-primary">
                Login here
              </Link>
            </p>
            <p className="mb-0">
              <Link to="/register" className="text-decoration-none text-muted">
                Need a regular user account?
              </Link>
            </p>
          </div>
        </Form>
      </div>
    </Container>
  );
};

export default AdminRegisterForm;