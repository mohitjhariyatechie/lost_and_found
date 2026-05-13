import { useEffect, useState } from 'react';

export const FilterBar = ({ value, onChange }) => {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onChange(local);
  };

  return (
    <form onSubmit={handleSubmit} className="panel noise-mask mb-8 grid gap-3 p-4 xl:grid-cols-[2fr,1fr,1fr,auto,auto]">
      <input
        className="field xl:col-span-1"
        placeholder="Search items"
        value={local.q || ''}
        onChange={(event) => setLocal((current) => ({ ...current, q: event.target.value }))}
      />
      <select
        className="field"
        value={local.type || ''}
        onChange={(event) => setLocal((current) => ({ ...current, type: event.target.value }))}
      >
        <option value="">All types</option>
        <option value="lost">Lost</option>
        <option value="found">Found</option>
      </select>
      <select
        className="field"
        value={local.status || ''}
        onChange={(event) => setLocal((current) => ({ ...current, status: event.target.value }))}
      >
        <option value="">All statuses</option>
        <option value="open">Open</option>
        <option value="under_review">Under review</option>
      </select>
      <button type="submit" className="btn-primary">
        Apply Filters
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={() => {
          setLocal({});
          onChange({});
        }}
      >
        Clear
      </button>
    </form>
  );
};
