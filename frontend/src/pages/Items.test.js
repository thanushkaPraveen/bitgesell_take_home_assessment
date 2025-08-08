import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Items from './Items';
import { DataProvider } from '../state/DataContext';

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            { id: 1, name: 'Laptop', category: 'Electronics', price: 1000 },
            { id: 2, name: 'Phone',  category: 'Electronics', price: 800  },
          ],
          meta: { total: 2, page: 1, limit: 10, pages: 1 }
        }),
    })
  );
});

afterEach(() => jest.resetAllMocks());

test('renders items after fetch', async () => {
  render(
    <BrowserRouter>
      <DataProvider>
        <Items />
      </DataProvider>
    </BrowserRouter>
  );

  // use findByText so React Testing Library waits & wraps in act
  expect(await screen.findByText('Laptop')).toBeInTheDocument();
  expect(await screen.findByText('Phone')).toBeInTheDocument();
});
