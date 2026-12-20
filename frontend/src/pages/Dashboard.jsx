import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg, fetchNotes } from '../services/api';
import SearchBar from '../components/SearchBar';
import NoteCard from '../components/NoteCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotes()
      .then((res) => setNotes(res.data.notes))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);

  const subjects = useMemo(() => {
    const counts = {};
    notes.forEach((n) => { counts[n.subject] = (counts[n.subject] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const goSearch = (q) => navigate(`/explore${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ''}`);

  return (
    <>
      <div className="page-head">
        <h1>Welcome, {user.name.split(' ')[0]} 👋</h1>
        <Link to="/upload" className="btn btn-primary">Upload Notes</Link>
      </div>

      <SearchBar value={search} onChange={setSearch} onSubmit={goSearch} />
      <ErrorMessage message={error} />

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="stats">
            <div className="card stat"><strong>{notes.length}</strong><span className="muted">Total notes</span></div>
            <div className="card stat"><strong>{subjects.length}</strong><span className="muted">Subjects</span></div>
          </div>

          <h2>Subject categories</h2>
          {subjects.length === 0 ? <p className="muted">No notes yet. Be the first to upload!</p> : (
            <div className="tags">
              {subjects.map(([s, n]) => (
                <Link key={s} className="tag tag-link" to={`/explore?subject=${encodeURIComponent(s)}`}>{s} ({n})</Link>
              ))}
            </div>
          )}

          <h2>Recently uploaded</h2>
          <div className="grid">
            {notes.slice(0, 6).map((n) => <NoteCard key={n._id} note={n} />)}
          </div>
        </>
      )}
    </>
  );
}
