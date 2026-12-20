export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search notes by title…' }) {
  return (
    <form
      className="searchbar"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
    >
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search notes"
      />
      {onSubmit && <button className="btn btn-primary" type="submit">Search</button>}
    </form>
  );
}
