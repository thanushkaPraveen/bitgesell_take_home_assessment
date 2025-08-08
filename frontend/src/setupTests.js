// src/setupTests.js
import '@testing-library/jest-dom';

const warn = console.warn;
beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((msg, ...args) => {
    // filter react-router future flag warnings
    if (typeof msg === 'string' && msg.includes('React Router Future Flag Warning')) return;
    warn(msg, ...args);
  });
});
afterAll(() => {
  console.warn.mockRestore();
});
