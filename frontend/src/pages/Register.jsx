import { Navigate } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return <RegisterForm />;
}
