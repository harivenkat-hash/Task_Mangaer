import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { errMsg, uploadNote } from '../services/api';
import { SEMESTERS } from './FilterPanel';
import ErrorMessage from './ErrorMessage';

const MAX_SIZE = 5 * 1024 * 1024;

export default function UploadForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', subject: '', description: '', semester: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const pickFile = (e) => {
    const f = e.target.files[0];
    setError('');
    if (!f) return setFile(null);
    if (f.type !== 'application/pdf' || !f.name.toLowerCase().endsWith('.pdf')) {
      e.target.value = '';
      setFile(null);
      return setError('Only PDF files are allowed');
    }
    if (f.size > MAX_SIZE) {
      e.target.value = '';
      setFile(null);
      return setError('File is too large. Maximum size is 5 MB');
    }
    setFile(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.subject.trim() || !form.semester) return setError('Title, subject and semester are required');
    if (!file) return setError('Please choose a PDF file');
    setError('');
    setBusy(true);
    try {
      const data = new FormData();
      data.append('title', form.title.trim());
      data.append('subject', form.subject.trim());
      data.append('description', form.description.trim());
      data.append('semester', form.semester);
      data.append('file', file); // field name must be "file" (matches upload.single('file'))
      await uploadNote(data);
      navigate('/my-uploads');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Upload notes</h2>
      <ErrorMessage message={error} />
      <label>Note title<input value={form.title} onChange={set('title')} maxLength={150} /></label>
      <label>Subject<input value={form.subject} onChange={set('subject')} placeholder="e.g. DBMS" maxLength={80} /></label>
      <label>Semester
        <select value={form.semester} onChange={set('semester')}>
          <option value="">Select semester</option>
          {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
        </select>
      </label>
      <label>Description (optional)
        <textarea rows={3} value={form.description} onChange={set('description')} maxLength={1000} />
      </label>
      <label>PDF file (max 5 MB)
        <input type="file" accept="application/pdf,.pdf" onChange={pickFile} />
      </label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
    </form>
  );
}
