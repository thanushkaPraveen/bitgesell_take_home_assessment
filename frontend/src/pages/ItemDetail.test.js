import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ItemDetail from './ItemDetail';

beforeEach(() => {
  global.fetch = jest.fn((url) => {
    if (String(url).includes('/api/items/1')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: 1, name: 'Laptop', category: 'Electronics', price: 1000 }),
      });
    }
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  });
});
afterEach(() => jest.resetAllMocks());

test('renders item details', async () => {
  render(
    <MemoryRouter initialEntries={['/items/1']}>
      <Routes>
        <Route path="/items/:id" element={<ItemDetail />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText('Laptop')).toBeInTheDocument();
  expect(screen.getByText(/Category:/i)).toBeInTheDocument();
  expect(screen.getByText(/\$1000/)).toBeInTheDocument();
});
