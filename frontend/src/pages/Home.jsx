import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <section className="hero">
      <h1>Share notes. Find notes. Study smarter.</h1>
      <p className="muted">
        NoteNest is one organised place for students to upload, search, view and download
        PDF study notes, instead of digging through WhatsApp groups and old emails.
      </p>
      <div className="hero-actions">
        <Link to={user ? '/explore' : '/login'} className="btn btn-primary">Explore Notes</Link>
        {!user && (
          <>
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-outline">Register</Link>
          </>
        )}
      </div>
    </section>
  );
}
