import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="card form">
      <h2>Profile</h2>
      <dl className="details">
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Member since</dt><dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
      </dl>
      <button className="btn btn-outline" onClick={() => { logout(); navigate('/'); }}>Logout</button>
    </div>
  );
}
