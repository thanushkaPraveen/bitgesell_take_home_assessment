import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Items from './Items';
import { DataProvider } from '../state/DataContext';

function metaFromUrl(url) {
  const u = new URL(String(url), 'http://localhost');
  const page = Number(u.searchParams.get('page') || 1);
  const limit = Number(u.searchParams.get('limit') || 20);
  const q = u.searchParams.get('q') || '';
  return { page, limit, q };
}

beforeEach(() => {
  jest.useFakeTimers(); // debounce control

  global.fetch = jest.fn((url) => {
    const { page, limit } = metaFromUrl(url);
    // Always return multiple pages so UI can enable Next if it wants
    const meta = { total: 100, page, limit, pages: 5 };
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [{ id: 1, name: 'Laptop', category: 'Electronics', price: 1000 }],
          meta,
        }),
    });
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.resetAllMocks();
});

test('search + per-page send correct query params', async () => {
  render(
    <BrowserRouter>
      <DataProvider>
        <Items />
      </DataProvider>
    </BrowserRouter>
  );

  // Initial load completes
  await screen.findByText('Laptop');

  // Type a search (debounced 300ms)
  const search = screen.getByPlaceholderText(/search by name/i);
  fireEvent.change(search, { target: { value: 'lap' } });

  // Flush debounce timer inside act to avoid warnings
  await act(async () => {
    jest.advanceTimersByTime(350);
  });

  // Change per-page to 50 (resets to page 1)
  const perPage = screen.getByLabelText(/items per page/i);
  fireEvent.change(perPage, { target: { value: '50' } });

  // Wait for fetch triggered by limit change to complete
  await waitFor(() => {
    // assert last call had the right query params
    const lastCall = global.fetch.mock.calls.at(-1)[0];
    const s = String(lastCall);
    expect(s).toContain('/api/items?');
    expect(s).toContain('page=1');   // reset to first page on new search/limit
    expect(s).toContain('limit=50');
    expect(s).toContain('q=lap');
  });
});
