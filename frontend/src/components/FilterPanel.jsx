export const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export default function FilterPanel({ subject, semester, onSubject, onSemester, onClear }) {
  return (
    <div className="filters">
      <input
        type="text"
        value={subject}
        onChange={(e) => onSubject(e.target.value)}
        placeholder="Filter by subject (e.g. DBMS)"
        aria-label="Subject filter"
      />
      <select value={semester} onChange={(e) => onSemester(e.target.value)} aria-label="Semester filter">
        <option value="">All semesters</option>
        {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
      </select>
      <button type="button" className="btn btn-outline" onClick={onClear}>Clear</button>
    </div>
  );
}
