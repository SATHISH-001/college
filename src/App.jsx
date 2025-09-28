import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/common/Header';
import  AdminRegisterForm  from './admin/AdminRegisterForm';
import  AdminMenu  from './admin/AdminMenu';
import  AdminHome  from './admin/AdminHome';
import  AdminDashboard  from './admin/AdminDashboard';
import Footer from './components/common/Footer';
import Menu from './pages/Menu';
import HomePage from './pages/Home';
import Cart from './pages/Cart';
import RegisterForm from './components/auth/RegisterForm';
import LoginForm from './components/auth/LoginForm';

import AdminLogin from './admin/AdminLogin';

import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/main.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="app-container">
            <Header />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/login" element={<LoginForm />} />
                <Route path="/register" element={<RegisterForm />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/menu" element={<AdminMenu />} />
                <Route path="/admin/home" element={<AdminHome />} />
                <Route path="/admin/register" element={<AdminRegisterForm />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;