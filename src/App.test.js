import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: { request: { use: jest.fn() } },
    get: jest.fn(() => Promise.resolve({
      data: { routes: [], totalResults: 0, totalPages: 1, currentPage: 1 },
    })),
  })),
}));
jest.mock('./firebase', () => ({ auth: null, firebaseConfigured: false }));
jest.mock('firebase/auth', () => ({ onAuthStateChanged: jest.fn() }));
jest.mock('./api/api', () => ({
  fetchRoutes: jest.fn(() => Promise.resolve({
    data: { routes: [], totalResults: 0, totalPages: 1, currentPage: 1 },
  })),
  fetchRouteDetails: jest.fn(),
  fetchCurrentAccount: jest.fn(),
}));
jest.mock('./pages/SearchResultsPage', () => () => null);
jest.mock('./pages/RoutePage', () => () => null);

test('users can navigate to the account page', () => {
  window.history.pushState({}, '', '/');
  render(<App />);

  fireEvent.click(screen.getByRole('link', { name: 'Account' }));

  expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
  expect(screen.getByText(/sign-in is not configured yet/i)).toBeInTheDocument();
});

test.each(['/', '/search?query=Yosemite', '/route/123', '/contact', '/privacy', '/add-video', '/account'])(
  'shows the account link on %s',
  (path) => {
    window.history.pushState({}, '', path);
    render(<App />);

    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account');
  },
);
