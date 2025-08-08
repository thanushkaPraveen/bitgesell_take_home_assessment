// src/pages/Items.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList as List } from 'react-window';
import { Link } from 'react-router-dom';
import { useData } from '../state/DataContext';

const PAGE_LIMIT_OPTIONS = [10, 20, 50, 100];

function Items() {
  const { items, meta, loading, error, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [q, setQ] = useState('');
  const [pendingQ, setPendingQ] = useState(''); // for debounced input

  // Debounce search input (300ms)
  const debounceTimer = useRef(null);
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setQ(pendingQ);
      setPage(1); // reset to first page on new search
    }, 300);
    return () => clearTimeout(debounceTimer.current);
  }, [pendingQ]);

  // Fetch whenever page/limit/q change
  useEffect(() => {
    const ac = new AbortController();
    fetchItems({ page, limit, q }, ac.signal);
    return () => ac.abort(); // ✅ prevents memory leak
  }, [page, limit, q, fetchItems]);

  const canPrev = page > 1;
  const canNext = meta.pages ? page < meta.pages : false;

  const Row = ({ index, style }) => {
    const item = items[index];
    if (!item) return null;
    return (
      <div style={{ ...style, padding: '8px 12px', borderBottom: '1px solid #eee' }}>
        <Link to={`/items/${item.id}`} aria-label={`View details for ${item.name}`}>
          {item.name}
        </Link>
        <div style={{ fontSize: 12, color: '#666' }}>
          {item.category} • ${item.price}
        </div>
      </div>
    );
  };

  const listHeight = 480;        // viewport height for virtualization
  const rowHeight = 56;          // each row height

  const header = useMemo(() => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
      <input
        aria-label="Search items"
        value={pendingQ}
        onChange={(e) => setPendingQ(e.target.value)}
        placeholder="Search by name..."
        style={{ padding: 8, flex: 1, border: '1px solid #ccc', borderRadius: 6 }}
      />
      <select
        aria-label="Items per page"
        value={limit}
        onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
        style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6 }}
      >
        {PAGE_LIMIT_OPTIONS.map(opt => (
          <option key={opt} value={opt}>{opt}/page</option>
        ))}
      </select>
      <button
        aria-label="Previous page"
        disabled={!canPrev || loading}
        onClick={() => setPage(p => Math.max(1, p - 1))}
        style={{ padding: '8px 12px' }}
      >
        ← Prev
      </button>
      <button
        aria-label="Next page"
        disabled={!canNext || loading}
        onClick={() => setPage(p => p + 1)}
        style={{ padding: '8px 12px' }}
      >
        Next →
      </button>
      <div aria-live="polite" style={{ fontSize: 12, color: '#555' }}>
        Page {meta.page ?? page} / {meta.pages ?? 1} • Total {meta.total ?? 0}
      </div>
    </div>
  ), [pendingQ, limit, canPrev, canNext, loading, meta.page, meta.pages, meta.total, page]);

  return (
    <div style={{ padding: 16, maxWidth: 800, margin: '0 auto' }}>
      <h2 style={{ marginBottom: 12 }}>Items</h2>
      {header}

      {loading && !items.length && <p role="status">Loading…</p>}
      {error && <p role="alert" style={{ color: 'crimson' }}>Error: {error}</p>}
      {!loading && items.length === 0 && <p>No items found.</p>}

      {items.length > 0 && (
        <List
          height={listHeight}
          itemCount={items.length}
          itemSize={rowHeight}
          width="100%"
        >
          {Row}
        </List>
      )}
    </div>
  );
}

export default Items;
