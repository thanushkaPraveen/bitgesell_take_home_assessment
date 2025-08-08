# **SOLUTION.md**

## **Overview**

* **Backend:** Replaced blocking/unsafe I/O with async methods, added caching and validation, implemented server-side pagination & search, improved error handling, and added logging.
* **Frontend:** Fixed React memory leaks, added debounced server-driven pagination & search, virtualized the item list (`react-window`), and improved accessibility and UX.
* **Testing:** Full coverage for backend (Jest + Supertest) and frontend (React Testing Library) with scripts for watch and coverage modes.

---

## **Backend (Node.js / Express)**

### **Key Changes**

#### 1) Non-blocking File I/O

* Replaced all `fs.readFileSync` / `writeFileSync` with `fs.promises` + `async/await`.
* Helpers:

  * `loadItems()` → Reads and caches `items.json` by file `mtime`.
  * `saveItems(items)` → Writes JSON and updates cache.

#### 2) Server-side Search & Pagination

* `GET /api/items` now accepts:

  * `q` (case-insensitive substring match on `name`)
  * `page` (>=1), `limit` (1..100)
* Returns:

```json
{
  "results": [...],
  "meta": { "total": 123, "page": 2, "limit": 20, "pages": 7 }
}
```

#### 3) Cached Stats

* `GET /api/stats` parses data once, caches `{ total, averagePrice }`, and invalidates cache when `items.json` changes.
* Uses provided `utils/mean()`.

#### 4) Validation & Error Handling

* `POST /api/items` validates `{ name, category, price }` and returns 400 on invalid data.
* Centralized error handler returns consistent JSON.
* 404 handler returns `{ "error": "Route Not Found" }`.

#### 5) Security Cleanup

* Removed dynamic code execution in middleware.
* `getCookie` now safely fetches remote data without executing it.

#### 6) Logging

* Added custom request logger:

  ```
  METHOD URL STATUS DURATIONms
  ```

**Files Updated**

```
backend/
  src/
    app.js
    index.js
    routes/
      items.js
      stats.js
    middleware/
      errorHandler.js
      logger.js
  tests/
    items.test.js
    items.error.test.js
    stats.test.js
data/items.json
```

---

### **Backend Testing**

* **Stack:** Jest + Supertest (imported app, no actual listening).
* Coverage: CRUD, validation, caching, and error paths.
* `NODE_ENV=test` skips remote fetch.
* Scripts:

  ```bash
  npm test              # run tests
  npm run test:coverage # run with coverage
  ```

---

## **Frontend (React)**

### **Key Changes**

#### 1) Memory Leak Fix

* In `Items` and `ItemDetail`, fetches are wrapped with `AbortController` and aborted on unmount to prevent `"setState on unmounted"` warnings.

#### 2) Server-side Pagination & Search

* Debounced search (300ms).
* Sends `?page=&limit=&q=` to backend and consumes `{ results, meta }`.
* UI: search input, items-per-page selector, Prev/Next buttons with disabled states.

#### 3) Virtualized List

* Integrated `react-window` (`FixedSizeList`) for smooth large-list rendering.

#### 4) UX & Accessibility

* Added loading, empty, and error states.
* Added ARIA labels for inputs and buttons; `aria-live` for meta info.

**Files Updated**

```
frontend/
  src/
    pages/
      Items.js
      ItemDetail.js
      Items.test.js
      ItemDetail.test.js
      Items.search.test.js
    state/
      DataContext.js
      DataContext.test.js
    setupTests.js
  package.json
```

---

### **Frontend Testing**

* **Stack:** Jest (CRA), React Testing Library, jest-dom.
* Coverage: list rendering, detail fetch, DataContext state, and correct query params for search/pagination.
* Debounce tested with fake timers + `act()`.

---

## **How to Run**

### Backend

```bash
cd backend
npm install
npm run dev           # dev mode
npm start             # production mode
npm test              # backend tests
npm run test:coverage # coverage
```

> Ensure `data/items.json` exists.

### Frontend

```bash
cd frontend
npm install
# Add to package.json if missing:
# "proxy": "http://localhost:3001"
npm start             # runs on port 3000, proxies /api/* to backend
npm test              # frontend tests
CI=true npm test -- --coverage # coverage
```

---

## **Design Decisions & Trade-offs**

* **Async fs & caching:** Chose simple mtime-based in-memory cache. For multi-instance setups, would switch to Redis/shared cache.
* **JSON store:** Fine for demo; would migrate to a database for concurrency and scaling.
* **Search:** Simple substring match for speed and clarity; could extend to indexed search.
* **Validation:** Minimal; would add schema validation (e.g., zod/joi) in production.
* **Security:** Removed dangerous code execution. Standardized error responses; no sensitive data in prod.
* **Frontend state:** Lightweight context is sufficient; would use Redux/Zustand for larger apps.
* **Virtualization:** Used `react-window` for efficiency; would adjust for variable row heights.
* **Testing:** API and UI correctness covered; would add E2E for full integration.

---

## **API Summary**

| Method & URL             | Query/Body                  | Response                                                  |
| ------------------------ | --------------------------- | --------------------------------------------------------- |
| **GET** `/api/items`     | `q`, `page`, `limit`        | `{ results: [...], meta: { total, page, limit, pages } }` |
| **GET** `/api/items/:id` | —                           | Item object or `{ error: "Item not found" }` (404)        |
| **POST** `/api/items`    | `{ name, category, price }` | 201 Created or 400 Validation error                       |
| **GET** `/api/stats`     | —                           | `{ total, averagePrice }` (cached until file changes)     |

---

## **Package Scripts**

**Backend**

```json
"start": "node src/index.js",
"dev": "nodemon src/index.js",
"test": "cross-env NODE_ENV=test jest --runInBand",
"test:coverage": "cross-env NODE_ENV=test jest --coverage --runInBand"
```

**Frontend**

```json
"proxy": "http://localhost:3001",
"test": "react-scripts test"
```

**Dev Dependencies:**
`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `react-window`


