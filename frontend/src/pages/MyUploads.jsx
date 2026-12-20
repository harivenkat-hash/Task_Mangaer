import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteNote, errMsg, fetchMyUploads, updateNote } from '../services/api';
import { SEMESTERS } from '../components/FilterPanel';
import NoteCard from '../components/NoteCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function MyUploads() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // note being edited

  useEffect(() => {
    fetchMyUploads()
      .then((res) => setNotes(res.data.notes))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (note) => {
    if (!window.confirm(`Delete "${note.title}"? This cannot be undone.`)) return;
    try {
      await deleteNote(note._id);
      setNotes((prev) => prev.filter((n) => n._id !== note._id));
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const { _id, title, subject, semester, description } = editing;
    if (!title.trim() || !subject.trim() || !semester) return setError('Title, subject and semester are required');
    try {
      const res = await updateNote(_id, { title, subject, semester, description });
      setNotes((prev) => prev.map((n) => (n._id === _id ? res.data.note : n)));
      setEditing(null);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const setField = (k) => (e) => setEditing({ ...editing, [k]: e.target.value });

  return (
    <>
      <div className="page-head">
        <h1>My uploads</h1>
        <Link to="/upload" className="btn btn-primary">Upload Notes</Link>
      </div>
      <ErrorMessage message={error} />

      {editing && (
        <form className="card form" onSubmit={save}>
          <h2>Edit note</h2>
          <label>Title<input value={editing.title} onChange={setField('title')} maxLength={150} /></label>
          <label>Subject<input value={editing.subject} onChange={setField('subject')} maxLength={80} /></label>
          <label>Semester
            <select value={editing.semester} onChange={setField('semester')}>
              {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </label>
          <label>Description<textarea rows={3} value={editing.description || ''} onChange={setField('description')} maxLength={1000} /></label>
          <div className="card-actions">
            <button className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <LoadingSpinner /> : notes.length === 0 ? (
        <p className="muted">You have not uploaded any notes yet.</p>
      ) : (
        <div className="grid">
          {notes.map((n) => (
            <NoteCard
              key={n._id}
              note={n}
              actions={
                <>
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing({ ...n })}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(n)}>Delete</button>
                </>
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
