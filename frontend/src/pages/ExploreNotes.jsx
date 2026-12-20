import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { errMsg, fetchNotes } from '../services/api';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import NoteCard from '../components/NoteCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function ExploreNotes() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const [subject, setSubject] = useState(params.get('subject') || '');
  const [semester, setSemester] = useState(params.get('semester') || '');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // debounce so we do not hit the API on every keystroke
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      fetchNotes({ search, subject, semester })
        .then((res) => { if (!cancelled) { setNotes(res.data.notes); setError(''); } })
        .catch((err) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [search, subject, semester]);

  const clear = () => { setSearch(''); setSubject(''); setSemester(''); };

  return (
    <>
      <h1>Explore notes</h1>
      <SearchBar value={search} onChange={setSearch} />
      <FilterPanel subject={subject} semester={semester} onSubject={setSubject} onSemester={setSemester} onClear={clear} />
      <ErrorMessage message={error} />
      {loading ? <LoadingSpinner /> : notes.length === 0 ? (
        <p className="muted">No notes match your search.</p>
      ) : (
        <div className="grid">{notes.map((n) => <NoteCard key={n._id} note={n} />)}</div>
      )}
    </>
  );
}
