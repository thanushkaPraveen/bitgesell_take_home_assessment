import { renderHook, act } from '@testing-library/react';
import { DataProvider, useData } from './DataContext';

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [{ id: 1, name: 'Laptop', category: 'Electronics', price: 1000 }],
          meta: { total: 1, page: 1, limit: 10, pages: 1 },
        }),
    })
  );
});

afterEach(() => jest.resetAllMocks());

test('fetchItems updates items and meta', async () => {
  const wrapper = ({ children }) => <DataProvider>{children}</DataProvider>;
  const { result } = renderHook(() => useData(), { wrapper });

  await act(async () => {
    await result.current.fetchItems({ page: 1, limit: 10, q: '' });
  });

  expect(result.current.items).toEqual([
    { id: 1, name: 'Laptop', category: 'Electronics', price: 1000 },
  ]);
  expect(result.current.meta.total).toBe(1);
});
