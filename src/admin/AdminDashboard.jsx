import { useAuth } from '../context/AuthContext';
import Container from 'react-bootstrap/Container';

const AdminDashboard = () => {
  const { user } = useAuth(); // Use the custom hook

  return (
    <Container>
      <h1>Admin Dashboard</h1>
      <p>Welcome, Administrator {user?.name}!</p>
      <p>This is the admin dashboard where you can manage the system.</p>
    </Container>
  );
};

export default AdminDashboard;