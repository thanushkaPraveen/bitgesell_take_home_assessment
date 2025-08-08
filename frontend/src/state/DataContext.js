// src/state/DataContext.js
import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, pages: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async ({ page = 1, limit = 10, q = '' } = {}, signal) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(limit));
      if (q) params.set('q', q);

      const res = await fetch(`http://localhost:3001/api/items?${params.toString()}`, { signal });
      if (!res.ok) throw new Error(`Failed to fetch items: ${res.status}`);
      const json = await res.json();

      // backend returns { results, meta }
      setItems(Array.isArray(json.results) ? json.results : []);
      setMeta(json.meta || { total: 0, page, limit, pages: 0 });
    } catch (e) {
      if (e.name !== 'AbortError') {
        setError(e.message || 'Unknown error');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, meta, loading, error, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
