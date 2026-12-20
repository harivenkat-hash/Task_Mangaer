import { useState } from 'react';
import { downloadNote, errMsg, viewNote } from '../services/api';

export default function NoteCard({ note, actions }) {
  const [error, setError] = useState('');

  const run = (fn) => async () => {
    setError('');
    try {
      await fn(note);
    } catch (err) {
      // blob error bodies are not JSON, so fall back to a friendly message
      setError(err.response?.status === 404 ? 'File is no longer available' : errMsg(err));
    }
  };

  return (
    <article className="card note-card">
      <div className="tags">
        <span className="tag">{note.subject}</span>
        <span className="tag tag-alt">Sem {note.semester}</span>
      </div>
      <h3>{note.title}</h3>
      {note.description && <p className="muted">{note.description}</p>}
      <p className="small muted">
        By {note.uploadedBy?.name || 'Unknown'} · {new Date(note.createdAt).toLocaleDateString()}
      </p>
      {error && <p className="small error-text">{error}</p>}
      <div className="card-actions">
        <button className="btn btn-primary btn-sm" onClick={run(viewNote)}>View</button>
        <button className="btn btn-outline btn-sm" onClick={run(downloadNote)}>Download</button>
        {actions}
      </div>
    </article>
  );
}
